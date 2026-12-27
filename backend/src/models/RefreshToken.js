import mongoose from "mongoose";
import { applyJsonTransform } from "./plugins.js";

const refreshTokenSchema = new mongoose.Schema(
  {
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
      index: true,
    },
    tokenHash: { type: String, required: true, unique: true },
    expiresAt: { type: Date, required: true, index: { expireAfterSeconds: 0 } },
    revokedAt: { type: Date, default: null },
    userAgent: { type: String, default: "" },
    ipAddress: { type: String, default: "" },
  },
  { timestamps: true },
);

applyJsonTransform(refreshTokenSchema, ["tokenHash"]);

export const RefreshToken = mongoose.model("RefreshToken", refreshTokenSchema);
