import mongoose from "mongoose";
import { applyJsonTransform } from "./plugins.js";

const analyticsEventSchema = new mongoose.Schema(
  {
    path: { type: String, required: true, index: true },
    pageTitle: { type: String, default: "" },
    referrer: { type: String, default: "" },
    source: { type: String, default: "DIRECT" },
    deviceType: { type: String, enum: ["DESKTOP", "MOBILE", "TABLET"], default: "DESKTOP" },
    visitorHash: { type: String, required: true, index: true },
    country: { type: String, default: "India" },
  },
  { timestamps: true },
);
analyticsEventSchema.index({ createdAt: -1 });
analyticsEventSchema.index({ path: 1, createdAt: -1 });
analyticsEventSchema.index({ source: 1, createdAt: -1 });
analyticsEventSchema.index({ deviceType: 1, createdAt: -1 });
applyJsonTransform(analyticsEventSchema);

const auditLogSchema = new mongoose.Schema(
  {
    adminId: { type: mongoose.Schema.Types.ObjectId, ref: "Admin", default: null },
    actorEmail: { type: String, default: "system" },
    action: { type: String, required: true },
    entityType: { type: String, required: true },
    entityId: { type: String, default: "" },
    details: { type: String, default: "" },
    ipAddress: { type: String, default: "" },
  },
  { timestamps: true },
);
auditLogSchema.index({ createdAt: -1 });
auditLogSchema.index({ entityType: 1, createdAt: -1 });
applyJsonTransform(auditLogSchema);

export const AnalyticsEvent = mongoose.model("AnalyticsEvent", analyticsEventSchema);
export const AuditLog = mongoose.model("AuditLog", auditLogSchema);
