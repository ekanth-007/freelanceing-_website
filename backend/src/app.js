import fs from "node:fs";
import path from "node:path";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { BACKEND_ROOT, env } from "./config/env.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import adminAnalyticsRoutes from "./routes/adminAnalyticsRoutes.js";
import adminContentRoutes from "./routes/adminContentRoutes.js";
import adminCrmRoutes from "./routes/adminCrmRoutes.js";
import adminNotificationRoutes from "./routes/adminNotificationRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import publicRoutes from "./routes/publicRoutes.js";
import { AppError, sendSuccess } from "./utils/apiResponse.js";

export function createApp() {
  const app = express();
  app.set("trust proxy", 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: "cross-origin" },
    }),
  );

  app.use((req, res, next) =>
    cors({
      origin(origin, callback) {
        if (!origin) return callback(null, true);
        if (env.corsOrigins.includes(origin)) return callback(null, true);
        // Allow exact same-origin requests (e.g. multi-service Vercel domain & preview deployments).
        try {
          const originHost = new URL(origin).host;
          const reqHost = String(req.headers["x-forwarded-host"] || req.headers.host || "").split(",")[0].trim();
          if (reqHost && originHost === reqHost) return callback(null, true);
        } catch {
          // Malformed Origin header falls through to CORS rejection.
        }
        if (!env.isProd && /^http:\/\/localhost:\d+$/.test(origin)) {
          return callback(null, true);
        }
        return callback(new AppError(403, "Origin not allowed by CORS.", "CORS_FORBIDDEN"));
      },
      credentials: true,
    })(req, res, next),
  );

  app.use(cookieParser());
  app.use(express.json({ limit: "2mb" }));
  app.use(express.urlencoded({ extended: true, limit: "2mb" }));

  // Health check
  app.get("/api/v1/health", (_req, res) => {
    return sendSuccess(res, {
      status: "ok",
      service: "eknath-freelance-backend",
      env: env.nodeEnv,
      timestamp: new Date().toISOString(),
    });
  });

  // API v1 routers
  app.use("/api/v1/auth", authRoutes);
  app.use("/api/v1/public", publicRoutes);
  app.use("/api/v1/admin/analytics", adminAnalyticsRoutes);
  app.use("/api/v1/admin/notifications", adminNotificationRoutes);
  app.use("/api/v1/admin", adminContentRoutes);
  app.use("/api/v1/admin", adminCrmRoutes);

  // Unknown API routes -> JSON 404
  app.use("/api", notFoundHandler);

  // Optional: serve built frontend when frontend/dist exists
  const frontendDist = path.resolve(BACKEND_ROOT, "../frontend/dist");
  if (fs.existsSync(frontendDist)) {
    app.use(express.static(frontendDist));
    app.get(/^(?!\/api).*/, (req, res) => {
      const requested = req.path === "/" ? "index.html" : req.path.replace(/^\/+/, "");
      const candidate = path.resolve(frontendDist, requested, "index.html");
      if (candidate.startsWith(frontendDist) && fs.existsSync(candidate)) {
        return res.sendFile(candidate);
      }
      const appShell = path.resolve(frontendDist, "app-shell.html");
      if (fs.existsSync(appShell)) return res.sendFile(appShell);
      return res.sendFile(path.resolve(frontendDist, "index.html"));
    });
  }

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
