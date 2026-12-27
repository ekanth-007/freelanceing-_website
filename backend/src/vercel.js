import express from "express";
import mongoose from "mongoose";
import { createApp } from "./app.js";
import { connectDB } from "./config/db.js";
import { assertServerSecrets } from "./config/env.js";

let connectPromise = null;

async function ensureDatabase() {
  if (mongoose.connection.readyState === 1) return;
  if (!connectPromise) {
    assertServerSecrets();
    connectPromise = connectDB().catch((err) => {
      connectPromise = null;
      throw err;
    });
  }
  await connectPromise;
}

/**
 * Serverless Express entrypoint for Vercel Functions.
 * Local development continues to use src/server.js.
 */
const app = express();

app.use(async (_req, res, next) => {
  try {
    await ensureDatabase();
    return next();
  } catch (err) {
    console.error("[vercel] Backend initialization failed:", err?.message || err);
    return res.status(500).json({
      success: false,
      errorCode: "SERVER_MISCONFIGURED",
      message: "Backend service failed to initialize.",
    });
  }
});

app.use(createApp());

export default app;
