import mongoose from "mongoose";
import { applyJsonTransform } from "./plugins.js";

const notificationSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: [
        "INQUIRY_CONTACT",
        "INQUIRY_QUOTE",
        "LEAD_CREATED",
        "INVOICE_CREATED",
        "INVOICE_OVERDUE",
        "PAYMENT_RECEIVED",
        "SECURITY",
        "SYSTEM",
      ],
      default: "SYSTEM",
    },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    message: { type: String, default: "", trim: true, maxlength: 500 },
    tone: {
      type: String,
      enum: ["info", "success", "warning", "danger"],
      default: "info",
    },
    link: { type: String, default: "/admin", trim: true, maxlength: 300 },
    entityType: { type: String, default: "", trim: true, maxlength: 60 },
    entityId: { type: String, default: "", trim: true, maxlength: 80 },
    read: { type: Boolean, default: false },
    readAt: { type: Date, default: null },
  },
  { timestamps: true },
);

notificationSchema.index({ createdAt: -1 });
notificationSchema.index({ read: 1, createdAt: -1 });
notificationSchema.index({ entityType: 1, entityId: 1, type: 1 });

applyJsonTransform(notificationSchema);

export const Notification = mongoose.model("Notification", notificationSchema);
