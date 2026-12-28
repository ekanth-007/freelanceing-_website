import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const BACKEND_ROOT = path.resolve(__dirname, "../..");

dotenv.config({ path: path.join(BACKEND_ROOT, ".env") });

function requireEnv(name) {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(
      `Missing required environment variable "${name}". Set it in backend/.env or your server environment.`,
    );
  }
  return value;
}

export const env = {
  port: Number(process.env.PORT || 8080),
  nodeEnv: process.env.NODE_ENV || "development",
  isProd: process.env.NODE_ENV === "production",
  mongodbUri: process.env.MONGODB_URI?.trim() || "",
  jwtAccessSecret: process.env.JWT_ACCESS_SECRET?.trim() || "",
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET?.trim() || "",
  accessTokenTtl: process.env.ACCESS_TOKEN_TTL || "15m",
  refreshTokenTtlDays: Number(process.env.REFRESH_TOKEN_TTL_DAYS || 7),
  corsOrigins: (
    process.env.CORS_ORIGINS ||
    "http://localhost:5173,https://freelanceing-website.vercel.app,https://websiteown-frontend.vercel.app"
  )
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
  publicSiteUrl:
    process.env.PUBLIC_SITE_URL?.trim() || "https://freelanceing-website.vercel.app",
  turnstileEnabled: process.env.TURNSTILE_ENABLED === "true",
  turnstileSiteKey: process.env.TURNSTILE_SITE_KEY?.trim() || "",
  turnstileSecretKey: process.env.TURNSTILE_SECRET_KEY?.trim() || "",
  gtmContainerId: process.env.GTM_CONTAINER_ID?.trim() || "",
  whatsappUrl: process.env.WHATSAPP_URL?.trim() || "",
  linkedinUrl: process.env.LINKEDIN_URL?.trim() || "",
  // On Vercel Functions the deployment filesystem is read-only; fall back to /tmp unless UPLOAD_DIR is set.
  uploadDir: process.env.UPLOAD_DIR
    ? path.resolve(BACKEND_ROOT, process.env.UPLOAD_DIR)
    : process.env.VERCEL
      ? path.join(os.tmpdir(), "uploads")
      : path.resolve(BACKEND_ROOT, "uploads"),
  adminEmail: process.env.ADMIN_EMAIL?.trim() || "",
  adminName: process.env.ADMIN_NAME?.trim() || "Site Admin",
  adminPassword: process.env.ADMIN_PASSWORD || "",
};

/**
 * Validates that all secrets needed to run the HTTP server are set via environment variables.
 * Never falls back to hardcoded secrets.
 */
export function assertServerSecrets() {
  requireEnv("MONGODB_URI");
  requireEnv("JWT_ACCESS_SECRET");
  requireEnv("JWT_REFRESH_SECRET");
  if (env.jwtAccessSecret.length < 32 || env.jwtRefreshSecret.length < 32) {
    throw new Error(
      "JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must each be at least 32 characters long.",
    );
  }
  if (env.turnstileEnabled) {
    requireEnv("TURNSTILE_SITE_KEY");
    requireEnv("TURNSTILE_SECRET_KEY");
  }
}

export function assertSeedEnv() {
  requireEnv("MONGODB_URI");
  requireEnv("ADMIN_EMAIL");
}
