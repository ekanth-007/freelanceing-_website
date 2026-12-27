import mongoose from "mongoose";
import { applyJsonTransform } from "./plugins.js";

const adminSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 160 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
    },
    passwordHash: { type: String, required: true },
    role: { type: String, default: "ADMIN" },
    forcePasswordChange: { type: Boolean, default: false },
    active: { type: Boolean, default: true },
    lastLoginAt: { type: Date, default: null },
  },
  { timestamps: true },
);

applyJsonTransform(adminSchema, ["passwordHash"]);

export const Admin = mongoose.model("Admin", adminSchema);
