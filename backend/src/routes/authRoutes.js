import bcrypt from "bcryptjs";
import { Router } from "express";
import { z } from "zod";
import { env } from "../config/env.js";
import { requireAuth } from "../middleware/auth.js";
import { authRateLimiter } from "../middleware/rateLimit.js";
import { Admin } from "../models/Admin.js";
import { RefreshToken } from "../models/RefreshToken.js";
import { AppError, sendSuccess } from "../utils/apiResponse.js";
import { recordAudit } from "../utils/audit.js";
import { createNotification } from "../utils/notifications.js";
import {
  generateRefreshToken,
  hashToken,
  refreshCookieOptions,
  signAccessToken,
} from "../utils/jwt.js";
import { asyncHandler } from "../utils/validators.js";

const router = Router();
const REFRESH_COOKIE_NAME = "refresh_token";

const loginSchema = z.object({
  email: z.string().email().max(254),
  password: z.string().min(1).max(200),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1).max(200),
  newPassword: z
    .string()
    .min(12, "New password must be at least 12 characters.")
    .max(128, "New password must be at most 128 characters."),
});

const updateAccountSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password.").max(200),
    newEmail: z.string().trim().email("Enter a valid email address.").max(254).optional(),
    newPassword: z
      .string()
      .min(12, "New password must be at least 12 characters.")
      .max(128, "New password must be at most 128 characters.")
      .optional(),
    name: z.string().trim().min(2, "Name must be at least 2 characters.").max(120).optional(),
  })
  .refine(
    (values) => Boolean(values.newEmail || values.newPassword || values.name),
    "Provide a new email, password, or name to update.",
  );

async function issueSession(req, res, admin) {
  const accessToken = signAccessToken(admin);
  const rawRefresh = generateRefreshToken();
  const expiresAt = new Date(Date.now() + env.refreshTokenTtlDays * 24 * 60 * 60 * 1000);
  await RefreshToken.create({
    adminId: admin._id,
    tokenHash: hashToken(rawRefresh),
    expiresAt,
    userAgent: String(req.headers["user-agent"] || "").slice(0, 300),
    ipAddress: req.ip || "",
  });
  res.cookie(REFRESH_COOKIE_NAME, rawRefresh, refreshCookieOptions());
  return { accessToken, admin: admin.toJSON() };
}

router.post(
  "/login",
  authRateLimiter,
  asyncHandler(async (req, res) => {
    const { email, password } = loginSchema.parse(req.body);
    const admin = await Admin.findOne({ email: email.trim().toLowerCase() });
    if (!admin || !admin.active) {
      throw new AppError(401, "Invalid email or password.", "INVALID_CREDENTIALS");
    }
    const ok = await bcrypt.compare(password, admin.passwordHash);
    if (!ok) {
      throw new AppError(401, "Invalid email or password.", "INVALID_CREDENTIALS");
    }
    admin.lastLoginAt = new Date();
    await admin.save();
    req.admin = admin;
    await recordAudit(req, "LOGIN", "ADMIN", admin._id, "Admin signed in");
    const session = await issueSession(req, res, admin);
    return sendSuccess(res, session, "Signed in successfully.");
  }),
);

router.post(
  "/refresh",
  authRateLimiter,
  asyncHandler(async (req, res) => {
    const rawRefresh = req.cookies?.[REFRESH_COOKIE_NAME];
    if (!rawRefresh) {
      throw new AppError(401, "No refresh session found.", "NO_REFRESH_TOKEN");
    }
    const tokenHash = hashToken(rawRefresh);
    // Atomic claim prevents concurrent tab refreshes from rotating the same token twice.
    const stored = await RefreshToken.findOneAndUpdate(
      { tokenHash, revokedAt: null, expiresAt: { $gt: new Date() } },
      { $set: { revokedAt: new Date() } },
      { new: true },
    );
    if (!stored) {
      // Reuse detection: if an already-revoked token is replayed, revoke all sessions for that admin.
      const replayed = await RefreshToken.findOne({ tokenHash, revokedAt: { $ne: null } });
      if (replayed) {
        await RefreshToken.updateMany(
          { adminId: replayed.adminId, revokedAt: null },
          { $set: { revokedAt: new Date() } },
        );
      }
      res.clearCookie(REFRESH_COOKIE_NAME, refreshCookieOptions());
      throw new AppError(401, "Refresh session expired. Please sign in again.", "SESSION_EXPIRED");
    }
    const admin = await Admin.findById(stored.adminId);
    if (!admin || !admin.active) {
      throw new AppError(401, "Account inactive or not found.", "UNAUTHORIZED");
    }
    const session = await issueSession(req, res, admin);
    return sendSuccess(res, session, "Session refreshed.");
  }),
);

router.post(
  "/logout",
  asyncHandler(async (req, res) => {
    const rawRefresh = req.cookies?.[REFRESH_COOKIE_NAME];
    if (rawRefresh) {
      await RefreshToken.updateOne(
        { tokenHash: hashToken(rawRefresh) },
        { $set: { revokedAt: new Date() } },
      );
    }
    res.clearCookie(REFRESH_COOKIE_NAME, refreshCookieOptions());
    return sendSuccess(res, null, "Signed out.");
  }),
);

router.put(
  "/password",
  authRateLimiter,
  requireAuth,
  asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = changePasswordSchema.parse(req.body);
    const valid = await bcrypt.compare(currentPassword, req.admin.passwordHash);
    if (!valid) {
      throw new AppError(400, "Current password is incorrect.", "INVALID_PASSWORD");
    }
    req.admin.passwordHash = await bcrypt.hash(newPassword, 12);
    req.admin.forcePasswordChange = false;
    await req.admin.save();
    await RefreshToken.updateMany(
      { adminId: req.admin._id, revokedAt: null },
      { $set: { revokedAt: new Date() } },
    );
    await recordAudit(req, "PASSWORD_CHANGE", "ADMIN", req.admin._id, "Admin password changed");
    await createNotification({
      type: "SECURITY",
      title: "Admin password changed",
      message: `Password updated for ${req.admin.email}. All previous sessions were revoked.`,
      tone: "warning",
      link: "/admin/audit",
      entityType: "ADMIN",
      entityId: req.admin._id,
    });
    const session = await issueSession(req, res, req.admin);
    return sendSuccess(res, session, "Password updated successfully.");
  }),
);

router.put(
  "/account",
  authRateLimiter,
  requireAuth,
  asyncHandler(async (req, res) => {
    const parsed = updateAccountSchema.parse(req.body);
    const valid = await bcrypt.compare(parsed.currentPassword, req.admin.passwordHash);
    if (!valid) {
      throw new AppError(400, "Current password is incorrect.", "INVALID_PASSWORD");
    }

    const changes = [];
    let revokeSessions = false;

    if (parsed.newEmail) {
      const normalizedEmail = parsed.newEmail.toLowerCase();
      if (normalizedEmail !== req.admin.email) {
        const duplicate = await Admin.findOne({
          email: normalizedEmail,
          _id: { $ne: req.admin._id },
        });
        if (duplicate) {
          throw new AppError(409, "That email address is already in use.", "EMAIL_TAKEN");
        }
        req.admin.email = normalizedEmail;
        changes.push("email");
        revokeSessions = true;
      }
    }

    if (parsed.newPassword) {
      req.admin.passwordHash = await bcrypt.hash(parsed.newPassword, 12);
      req.admin.forcePasswordChange = false;
      changes.push("password");
      revokeSessions = true;
    }

    if (parsed.name && parsed.name !== req.admin.name) {
      req.admin.name = parsed.name;
      changes.push("name");
    }

    if (changes.length === 0) {
      const session = {
        accessToken: signAccessToken(req.admin),
        admin: req.admin.toJSON(),
      };
      return sendSuccess(res, session, "No changes detected.");
    }

    await req.admin.save();

    if (revokeSessions) {
      await RefreshToken.updateMany(
        { adminId: req.admin._id, revokedAt: null },
        { $set: { revokedAt: new Date() } },
      );
    }

    const summary = `Updated admin ${changes.join(", ")} (${req.admin.email})`;
    await recordAudit(req, "ACCOUNT_UPDATE", "ADMIN", req.admin._id, summary);
    await createNotification({
      type: "SECURITY",
      title: `Admin ${changes.join(" & ")} updated`,
      message: revokeSessions
        ? `${summary}. Previous sessions were revoked.`
        : summary,
      tone: "warning",
      link: "/admin/audit",
      entityType: "ADMIN",
      entityId: req.admin._id,
    });

    const session = revokeSessions
      ? await issueSession(req, res, req.admin)
      : { accessToken: signAccessToken(req.admin), admin: req.admin.toJSON() };

    return sendSuccess(res, session, "Admin account updated successfully.");
  }),
);

// Password reset endpoints (no email provider configured yet — return clear message without leaking accounts)
router.post(
  "/password-reset",
  authRateLimiter,
  asyncHandler(async (req, res) => {
    z.object({ email: z.string().email() }).parse(req.body);
    return sendSuccess(
      res,
      null,
      "If email delivery is configured, a password reset link will be sent. Otherwise, reset the admin password via CLI.",
    );
  }),
);

router.post(
  "/password-reset/complete",
  authRateLimiter,
  asyncHandler(async () => {
    throw new AppError(
      400,
      "Password reset links are not enabled yet. Configure SMTP or run the backend seed script.",
      "RESET_UNAVAILABLE",
    );
  }),
);

export default router;
