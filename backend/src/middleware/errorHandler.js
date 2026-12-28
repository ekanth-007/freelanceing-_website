import multer from "multer";
import { ZodError } from "zod";
import { env } from "../config/env.js";
import { AppError, sendError } from "../utils/apiResponse.js";

export function notFoundHandler(req, res) {
  return sendError(res, 404, `Route not found: ${req.method} ${req.originalUrl}`, "NOT_FOUND");
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof AppError) {
    return sendError(res, err.status, err.message, err.errorCode);
  }
  if (err instanceof ZodError) {
    const first = err.issues[0];
    const message = first ? `${first.path.join(".") || "input"}: ${first.message}` : "Validation failed.";
    return sendError(res, 400, message, "VALIDATION_ERROR");
  }
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return sendError(res, 400, "Uploaded file exceeds the size limit (10 MB max).", "FILE_TOO_LARGE");
    }
    if (err.code === "LIMIT_FILE_COUNT") {
      return sendError(res, 400, "Too many files uploaded (max 5).", "TOO_MANY_FILES");
    }
    return sendError(res, 400, err.message, "UPLOAD_ERROR");
  }
  if (err?.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || "field";
    return sendError(res, 409, `A record with this ${field} already exists.`, "DUPLICATE_KEY");
  }
  if (err?.name === "CastError") {
    return sendError(res, 400, "Invalid identifier format.", "INVALID_ID");
  }

  console.error("Unhandled API error:", err);
  const message = env.isProd ? "Internal server error." : err?.message || "Internal server error.";
  return sendError(res, 500, message, "INTERNAL_ERROR");
}
