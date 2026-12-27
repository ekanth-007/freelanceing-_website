import mongoose from "mongoose";
import { applyJsonTransform } from "./plugins.js";

const websiteSettingsSchema = new mongoose.Schema(
  {
    singletonKey: { type: String, unique: true, default: "default" },
    siteTitle: { type: String, default: "Eknath Changade" },
    siteDescription: { type: String, default: "" },
    siteUrl: { type: String, default: "" },
    contactEmail: { type: String, default: "" },
    contactPhone: { type: String, default: "" },
    defaultSeoTitle: { type: String, default: "" },
    defaultSeoDescription: { type: String, default: "" },
    privacyPolicyHtml: { type: String, default: "" },
    timezone: { type: String, default: "Asia/Kolkata" },
    defaultCurrency: { type: String, enum: ["INR", "USD"], default: "INR" },
  },
  { timestamps: true },
);

applyJsonTransform(websiteSettingsSchema, ["singletonKey"]);

export const WebsiteSettings = mongoose.model("WebsiteSettings", websiteSettingsSchema);
