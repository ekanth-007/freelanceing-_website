import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import multer from "multer";
import { env } from "../config/env.js";
import { AppError } from "../utils/apiResponse.js";

fs.mkdirSync(env.uploadDir, { recursive: true });

const ALLOWED_MIME_TYPES = new Map([
  ["image/png", ".png"],
  ["image/jpeg", ".jpg"],
  ["image/gif", ".gif"],
  ["image/webp", ".webp"],
  ["application/pdf", ".pdf"],
]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    fs.mkdirSync(env.uploadDir, { recursive: true });
    cb(null, env.uploadDir);
  },
  filename: (_req, file, cb) => {
    const ext = ALLOWED_MIME_TYPES.get(file.mimetype) || "";
    cb(null, `${crypto.randomUUID()}${ext}`);
  },
});

function fileFilter(_req, file, cb) {
  if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
    return cb(
      new AppError(
        400,
        "Only PNG, JPEG, GIF, WebP images and PDF documents are allowed.",
        "UNSUPPORTED_FILE_TYPE",
      ),
    );
  }
  return cb(null, true);
}

export const uploadSingleMedia = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024, files: 1 },
}).single("file");

export const uploadInquiryAttachments = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024, files: 5 },
}).array("attachments", 5);

export function resolveSafeUploadPath(storedFilename) {
  const safeBase = path.basename(storedFilename || "");
  const full = path.resolve(env.uploadDir, safeBase);
  if (!full.startsWith(env.uploadDir + path.sep)) {
    throw new AppError(400, "Invalid file path.", "INVALID_PATH");
  }
  return full;
}

export function deleteUploadIfPresent(storedFilename) {
  try {
    const full = resolveSafeUploadPath(storedFilename);
    if (fs.existsSync(full)) fs.unlinkSync(full);
  } catch {
    // Ignore cleanup errors
  }
}

function readHeaderBytes(filePath, length = 12) {
  const fd = fs.openSync(filePath, "r");
  try {
    const buffer = Buffer.alloc(length);
    const bytesRead = fs.readSync(fd, buffer, 0, length, 0);
    return buffer.subarray(0, bytesRead);
  } finally {
    fs.closeSync(fd);
  }
}

export function hasValidMagicBytes(filePath, mimetype) {
  try {
    const buf = readHeaderBytes(filePath, 12);
    if (mimetype === "image/png") {
      return (
        buf.length >= 8 &&
        buf[0] === 0x89 &&
        buf[1] === 0x50 &&
        buf[2] === 0x4e &&
        buf[3] === 0x47 &&
        buf[4] === 0x0d &&
        buf[5] === 0x0a &&
        buf[6] === 0x1a &&
        buf[7] === 0x0a
      );
    }
    if (mimetype === "image/jpeg") {
      return buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    }
    if (mimetype === "image/gif") {
      const ascii = buf.subarray(0, 6).toString("ascii");
      return ascii === "GIF87a" || ascii === "GIF89a";
    }
    if (mimetype === "image/webp") {
      return (
        buf.length >= 12 &&
        buf.subarray(0, 4).toString("ascii") === "RIFF" &&
        buf.subarray(8, 12).toString("ascii") === "WEBP"
      );
    }
    if (mimetype === "application/pdf") {
      return buf.length >= 5 && buf.subarray(0, 5).toString("ascii") === "%PDF-";
    }
    return false;
  } catch {
    return false;
  }
}

/**
 * Verifies real file content bytes match declared MIME type so spoofed uploads
 * (e.g. HTML/JS renamed as image/png) are deleted immediately and rejected.
 */
export function verifyUploadedFileSignature(req, _res, next) {
  const files = req.file ? [req.file] : Array.isArray(req.files) ? req.files : [];
  for (const file of files) {
    if (!hasValidMagicBytes(file.path, file.mimetype)) {
      for (const f of files) deleteUploadIfPresent(f.filename);
      return next(
        new AppError(
          400,
          `File "${file.originalname}" content does not match its declared file type.`,
          "UNSUPPORTED_FILE_TYPE",
        ),
      );
    }
  }
  return next();
}
