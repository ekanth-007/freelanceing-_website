import crypto from "node:crypto";
import fs from "node:fs";
import { Router } from "express";
import { z } from "zod";
import { env } from "../config/env.js";
import { analyticsRateLimiter, inquiryRateLimiter } from "../middleware/rateLimit.js";
import {
  deleteUploadIfPresent,
  resolveSafeUploadPath,
  uploadInquiryAttachments,
  verifyUploadedFileSignature,
} from "../middleware/upload.js";
import { AnalyticsEvent } from "../models/AnalyticsAndAudit.js";
import { BlogCategory, BlogPost } from "../models/Blog.js";
import { nextSequence } from "../models/Counter.js";
import { Faq } from "../models/Faq.js";
import { Inquiry } from "../models/Inquiry.js";
import { Lead } from "../models/Lead.js";
import { MediaFile } from "../models/MediaFile.js";
import { PortfolioProject } from "../models/PortfolioProject.js";
import { PricingPackage } from "../models/PricingPackage.js";
import { Profile } from "../models/Profile.js";
import { Service } from "../models/Service.js";
import { Technology } from "../models/Technology.js";
import { Testimonial } from "../models/Testimonial.js";
import { WebsiteSettings } from "../models/WebsiteSettings.js";
import { WorkProcessStep } from "../models/WorkProcessStep.js";
import { AppError, sendSuccess } from "../utils/apiResponse.js";
import { createNotification } from "../utils/notifications.js";
import { getCached, publicCacheHeaders, setCached } from "../utils/responseCache.js";
import { asyncHandler, isAllowedEmail, isValidObjectId } from "../utils/validators.js";

const router = Router();

async function sendCachedPublic(res, cacheKey, loader, ttlMs = 60_000, maxAgeSeconds = 60) {
  const hit = getCached(cacheKey);
  if (hit !== undefined) {
    publicCacheHeaders(res, maxAgeSeconds, maxAgeSeconds * 5);
    res.setHeader("X-Cache", "HIT");
    return sendSuccess(res, hit);
  }
  const data = await loader();
  setCached(cacheKey, data, ttlMs);
  publicCacheHeaders(res, maxAgeSeconds, maxAgeSeconds * 5);
  res.setHeader("X-Cache", "MISS");
  return sendSuccess(res, data);
}

const SERVICE_SLUG_REDIRECTS = {
  "website-design-with-react": "business-website",
  "business-websites-and-web-apps": "admin-panel-and-management-system",
  "backend-and-apis": "backend-api-and-existing-project-help",
};

async function verifyTurnstile(token, remoteIp) {
  if (!env.turnstileEnabled) return true;
  if (!token || !env.turnstileSecretKey) return false;
  try {
    const body = new URLSearchParams({
      secret: env.turnstileSecretKey,
      response: token,
      remoteip: remoteIp || "",
    });
    const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body,
    });
    const result = await response.json();
    return Boolean(result?.success);
  } catch {
    return false;
  }
}

async function nextInquiryNumber() {
  return nextSequence("inquiry", "INQ");
}

function classifySource(referrer = "") {
  const lower = String(referrer).toLowerCase();
  if (!lower) return "DIRECT";
  if (lower.includes("google.")) return "GOOGLE";
  if (lower.includes("linkedin.")) return "LINKEDIN";
  if (lower.includes("github.")) return "GITHUB";
  if (lower.includes("whatsapp") || lower.includes("wa.me")) return "WHATSAPP";
  return "REFERRAL";
}

function classifyDevice(userAgent = "") {
  const lower = String(userAgent).toLowerCase();
  if (/ipad|tablet/.test(lower)) return "TABLET";
  if (/mobile|android|iphone/.test(lower)) return "MOBILE";
  return "DESKTOP";
}

const baseInquirySchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z
    .string()
    .trim()
    .email()
    .max(254)
    .refine(
      isAllowedEmail,
      "Temporary, disposable, or fake email addresses are not accepted.",
    ),
  phone: z.string().trim().max(40).optional().default(""),
  company: z.string().trim().max(160).optional().default(""),
  projectType: z.string().trim().max(160).optional().default(""),
  budgetRange: z.string().trim().max(120).optional().default(""),
  expectedTimeline: z.string().trim().max(120).optional().default(""),
  privacyConsent: z
    .union([z.boolean(), z.string()])
    .optional()
    .transform((v) => v === true || v === "true"),
  description: z.string().trim().min(20).max(5000),
  website: z.string().optional().default(""),
  turnstileToken: z.string().optional().default(""),
});

const quoteInquirySchema = baseInquirySchema.extend({
  projectType: z.string().trim().min(2).max(160),
  projectTitle: z.string().trim().max(200).optional().default(""),
  requiredFeatures: z.string().trim().max(2000).optional().default(""),
  budgetRange: z.string().trim().max(120).optional().default(""),
  currency: z.enum(["INR", "USD"]).optional().default("INR"),
  budgetAmount: z
    .string()
    .optional()
    .transform((v) => (v === undefined || v === "" ? null : Number(v)))
    .refine((v) => v === null || (Number.isFinite(v) && v >= 0), "Invalid budget amount."),
  expectedStartDate: z.string().trim().max(40).optional().default(""),
  expectedCompletionDate: z.string().trim().max(40).optional().default(""),
});

router.get(
  "/settings/website",
  asyncHandler(async (_req, res) =>
    sendCachedPublic(res, "public:settings", async () => {
      const settings = await WebsiteSettings.findOne({ singletonKey: "default" });
      return settings ? settings.toJSON() : null;
    }),
  ),
);

router.get(
  "/profile",
  asyncHandler(async (_req, res) =>
    sendCachedPublic(res, "public:profile", async () => {
      const profile = await Profile.findOne({ singletonKey: "default" });
      return profile ? profile.toJSON() : null;
    }),
  ),
);

router.get(
  "/services",
  asyncHandler(async (_req, res) =>
    sendCachedPublic(res, "public:services", async () => {
      const items = await Service.find({ published: true }).sort({ displayOrder: 1, createdAt: 1 });
      return items.map((item) => item.toJSON());
    }),
  ),
);

router.get(
  "/services/:slug",
  asyncHandler(async (req, res) => {
    const rawSlug = String(req.params.slug || "").toLowerCase();
    const resolvedSlug = SERVICE_SLUG_REDIRECTS[rawSlug] || rawSlug;
    return sendCachedPublic(res, `public:service:${resolvedSlug}`, async () => {
      const item = await Service.findOne({ slug: resolvedSlug, published: true });
      if (!item) {
        throw new AppError(404, "Service not found.", "SERVICE_NOT_FOUND");
      }
      return item.toJSON();
    });
  }),
);

router.get(
  "/portfolio",
  asyncHandler(async (_req, res) =>
    sendCachedPublic(res, "public:portfolio", async () => {
      const items = await PortfolioProject.find({ published: true }).sort({
        displayOrder: 1,
        createdAt: -1,
      });
      return items.map((item) => item.toJSON());
    }),
  ),
);

router.get(
  "/portfolio/:slug",
  asyncHandler(async (req, res) => {
    const slug = String(req.params.slug || "").toLowerCase();
    return sendCachedPublic(res, `public:portfolio:${slug}`, async () => {
      const item = await PortfolioProject.findOne({ slug, published: true });
      if (!item) {
        throw new AppError(404, "Project not found.", "PROJECT_NOT_FOUND");
      }
      return item.toJSON();
    });
  }),
);

router.get(
  "/pricing/packages",
  asyncHandler(async (_req, res) =>
    sendCachedPublic(res, "public:pricing", async () => {
      const items = await PricingPackage.find({ active: true }).sort({
        displayOrder: 1,
        createdAt: 1,
      });
      return items.map((item) => item.toJSON());
    }),
  ),
);

router.get(
  "/technologies",
  asyncHandler(async (_req, res) =>
    sendCachedPublic(res, "public:technologies", async () => {
      const items = await Technology.find({ active: true }).sort({
        displayOrder: 1,
        name: 1,
      });
      return items.map((item) => item.toJSON());
    }),
  ),
);

router.get(
  "/work-process",
  asyncHandler(async (_req, res) =>
    sendCachedPublic(res, "public:work-process", async () => {
      const items = await WorkProcessStep.find({ published: true }).sort({
        displayOrder: 1,
        createdAt: 1,
      });
      return items.map((item) => item.toJSON());
    }),
  ),
);

router.get(
  "/faqs",
  asyncHandler(async (_req, res) =>
    sendCachedPublic(res, "public:faqs", async () => {
      const items = await Faq.find({ published: true }).sort({
        displayOrder: 1,
        createdAt: 1,
      });
      return items.map((item) => item.toJSON());
    }),
  ),
);

router.get(
  "/testimonials",
  asyncHandler(async (_req, res) =>
    sendCachedPublic(res, "public:testimonials", async () => {
      const items = await Testimonial.find({ published: true }).sort({
        displayOrder: 1,
        createdAt: -1,
      });
      return items.map((item) => item.toJSON());
    }),
  ),
);

router.get(
  "/blog/posts",
  asyncHandler(async (_req, res) =>
    sendCachedPublic(res, "public:blog:posts", async () => {
      const items = await BlogPost.find({ published: true }).sort({
        publishedAt: -1,
        createdAt: -1,
      });
      return items.map((item) => item.toJSON());
    }),
  ),
);

router.get(
  "/blog/posts/:slug",
  asyncHandler(async (req, res) => {
    const slug = String(req.params.slug || "").toLowerCase();
    return sendCachedPublic(res, `public:blog:post:${slug}`, async () => {
      const post = await BlogPost.findOne({ slug, published: true });
      if (!post) {
        throw new AppError(404, "Article not found.", "POST_NOT_FOUND");
      }
      return post.toJSON();
    });
  }),
);

router.get(
  "/blog/categories",
  asyncHandler(async (_req, res) =>
    sendCachedPublic(res, "public:blog:categories", async () => {
      const items = await BlogCategory.find().sort({ name: 1 });
      return items.map((item) => item.toJSON());
    }),
  ),
);

router.get(
  "/config",
  asyncHandler(async (_req, res) => {
    publicCacheHeaders(res, 300, 600);
    return sendSuccess(res, {
      siteUrl: env.publicSiteUrl,
      turnstileEnabled: env.turnstileEnabled,
      turnstileSiteKey: env.turnstileEnabled ? env.turnstileSiteKey : "",
      gtmContainerId: env.gtmContainerId,
    });
  }),
);

router.get(
  "/inquiries/config",
  asyncHandler(async (_req, res) => {
    return sendSuccess(res, {
      turnstileEnabled: env.turnstileEnabled,
      turnstileSiteKey: env.turnstileEnabled ? env.turnstileSiteKey : "",
    });
  }),
);

async function handleInquirySubmission(req, res, type) {
  const files = Array.isArray(req.files) ? req.files : [];
  try {
    const schema = type === "QUOTE" ? quoteInquirySchema : baseInquirySchema;
    const parsed = schema.parse(req.body);

    // Honeypot check: pretend success without storing spam
    if (parsed.website && parsed.website.trim().length > 0) {
      for (const file of files) deleteUploadIfPresent(file.filename);
      return sendSuccess(
        res,
        { inquiryNumber: "", message: "Thank you. Your message has been received." },
        "Received.",
        201,
      );
    }

    const captchaOk = await verifyTurnstile(parsed.turnstileToken, req.ip);
    if (!captchaOk) {
      throw new AppError(400, "Spam protection check failed. Please try again.", "CAPTCHA_FAILED");
    }

    // Duplicate submission prevention (5-minute window for identical email, type, and message)
    const normalizedEmail = parsed.email.toLowerCase();
    const recentDuplicate = await Inquiry.findOne({
      email: normalizedEmail,
      type,
      description: parsed.description,
      createdAt: { $gte: new Date(Date.now() - 5 * 60 * 1000) },
    }).sort({ createdAt: -1 });
    if (recentDuplicate) {
      for (const file of files) deleteUploadIfPresent(file.filename);
      return sendSuccess(
        res,
        {
          inquiryNumber: recentDuplicate.inquiryNumber,
          duplicate: true,
          message: "Your message was already received recently. No duplicate request was created.",
        },
        "Already received.",
        200,
      );
    }

    // Validate per-file size (5 MB for images, 10 MB for PDFs)
    const attachments = [];
    for (const file of files) {
      const limit = file.mimetype === "application/pdf" ? 10 * 1024 * 1024 : 5 * 1024 * 1024;
      if (file.size > limit) {
        throw new AppError(
          400,
          `File "${file.originalname}" exceeds size limit (5 MB images, 10 MB PDFs).`,
          "FILE_TOO_LARGE",
        );
      }
      const media = await MediaFile.create({
        originalFilename: file.originalname,
        storedFilename: file.filename,
        contentType: file.mimetype,
        byteSize: file.size,
        purpose: "INQUIRY_ATTACHMENT",
        visibility: "PRIVATE",
      });
      attachments.push({
        mediaFileId: String(media._id),
        filename: media.originalFilename,
        contentType: media.contentType,
        byteSize: media.byteSize,
        downloadUrl: `/api/v1/admin/media/${media._id}/download`,
      });
    }

    const inquiryNumber = await nextInquiryNumber();
    const lead = await Lead.create({
      fullName: parsed.name,
      email: parsed.email.toLowerCase(),
      phone: parsed.phone || "",
      company: parsed.company || "",
      source: type,
      stage: "NEW",
    });

    const inquiry = await Inquiry.create({
      inquiryNumber,
      type,
      status: "NEW",
      name: parsed.name,
      email: parsed.email.toLowerCase(),
      phone: parsed.phone || "",
      company: parsed.company || "",
      projectType: parsed.projectType || "",
      projectTitle: type === "QUOTE" ? parsed.projectTitle : "",
      requiredFeatures: type === "QUOTE" ? parsed.requiredFeatures : "",
      budgetRange: parsed.budgetRange || "",
      budgetAmount: type === "QUOTE" ? parsed.budgetAmount : null,
      expectedTimeline: parsed.expectedTimeline || "",
      privacyConsent: Boolean(parsed.privacyConsent),
      currency: type === "QUOTE" ? parsed.currency : "INR",
      expectedStartDate: type === "QUOTE" ? parsed.expectedStartDate : "",
      expectedCompletionDate: type === "QUOTE" ? parsed.expectedCompletionDate : "",
      description: parsed.description,
      attachments,
      leadId: lead._id,
    });

    lead.inquiryId = inquiry._id;
    await lead.save();

    await createNotification({
      type: type === "QUOTE" ? "INQUIRY_QUOTE" : "INQUIRY_CONTACT",
      title:
        type === "QUOTE"
          ? `New quote request from ${parsed.name}`
          : `New contact message from ${parsed.name}`,
      message:
        type === "QUOTE"
          ? `${inquiry.inquiryNumber} · ${parsed.projectType}${parsed.budgetAmount ? ` · ${parsed.currency} ${parsed.budgetAmount}` : ""}`
          : `${inquiry.inquiryNumber} · ${parsed.email}`,
      tone: "info",
      link: "/admin/inquiries?status=NEW",
      entityType: "INQUIRY",
      entityId: inquiry._id,
    });

    return sendSuccess(
      res,
      {
        inquiryNumber: inquiry.inquiryNumber,
        message:
          type === "QUOTE"
            ? "Thank you! Your quote request has been received. I will review it and reply soon."
            : "Thank you. Your message has been received.",
      },
      "Inquiry submitted.",
      201,
    );
  } catch (err) {
    for (const file of files) deleteUploadIfPresent(file.filename);
    throw err;
  }
}

router.post(
  "/inquiries/contact",
  inquiryRateLimiter,
  uploadInquiryAttachments,
  verifyUploadedFileSignature,
  asyncHandler((req, res) => handleInquirySubmission(req, res, "CONTACT")),
);

router.post(
  "/inquiries/quote",
  inquiryRateLimiter,
  uploadInquiryAttachments,
  verifyUploadedFileSignature,
  asyncHandler((req, res) => handleInquirySubmission(req, res, "QUOTE")),
);

router.get(
  "/media/:id",
  asyncHandler(async (req, res) => {
    const id = String(req.params.id || "");
    if (!isValidObjectId(id)) {
      throw new AppError(404, "Media not found.", "MEDIA_NOT_FOUND");
    }
    const media = await MediaFile.findOne({ _id: id, visibility: "PUBLIC" });
    if (!media) {
      throw new AppError(404, "Media not found.", "MEDIA_NOT_FOUND");
    }
    const fullPath = resolveSafeUploadPath(media.storedFilename);
    if (!fs.existsSync(fullPath)) {
      throw new AppError(404, "Media file missing on disk.", "MEDIA_NOT_FOUND");
    }
    res.setHeader("Content-Type", media.contentType);
    res.setHeader("Cache-Control", "public, max-age=86400");
    return res.sendFile(fullPath);
  }),
);

router.post(
  "/analytics/track",
  analyticsRateLimiter,
  asyncHandler(async (req, res) => {
    const schema = z.object({
      path: z.string().trim().min(1).max(300),
      pageTitle: z.string().trim().max(300).optional().default(""),
      referrer: z.string().trim().max(1000).optional().default(""),
      eventType: z
        .enum([
          "PAGE_VIEW",
          "RESUME_DOWNLOAD",
          "WHATSAPP_CLICK",
          "EMAIL_CLICK",
          "CTA_CLICK",
          "CONTACT_SUBMIT",
          "QUOTE_SUBMIT",
        ])
        .optional()
        .default("PAGE_VIEW"),
    });
    const parsed = schema.parse(req.body);
    if (parsed.path.startsWith("/admin")) {
      return sendSuccess(res, { tracked: false });
    }
    const visitorSeed = `${req.ip || ""}|${req.headers["user-agent"] || ""}`;
    const visitorHash = crypto.createHash("sha256").update(visitorSeed).digest("hex").slice(0, 24);
    await AnalyticsEvent.create({
      eventType: parsed.eventType,
      path: parsed.path,
      pageTitle: parsed.pageTitle,
      referrer: parsed.referrer,
      source: classifySource(parsed.referrer),
      deviceType: classifyDevice(req.headers["user-agent"]),
      visitorHash,
    });
    if (parsed.eventType === "PAGE_VIEW" && parsed.path.startsWith("/blog/")) {
      const slug = parsed.path.slice("/blog/".length).split("/")[0].toLowerCase();
      if (slug && slug !== "category") {
        await BlogPost.updateOne({ slug }, { $inc: { views: 1 } });
      }
    }
    return sendSuccess(res, { tracked: true }, "Tracked.", 201);
  }),
);

export default router;
