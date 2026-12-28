import mongoose from "mongoose";
import { applyJsonTransform } from "./plugins.js";

const attachmentSchema = new mongoose.Schema(
  {
    mediaFileId: { type: String, required: true },
    filename: { type: String, required: true },
    contentType: { type: String, required: true },
    byteSize: { type: Number, required: true },
    downloadUrl: { type: String, required: true },
  },
  { _id: false },
);

const inquirySchema = new mongoose.Schema(
  {
    inquiryNumber: { type: String, required: true, unique: true },
    type: { type: String, enum: ["CONTACT", "QUOTE"], required: true },
    status: {
      type: String,
      enum: ["NEW", "REVIEWED", "RESPONDED", "CONVERTED", "ARCHIVED"],
      default: "NEW",
    },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, default: "" },
    company: { type: String, default: "" },
    projectType: { type: String, default: "" },
    projectTitle: { type: String, default: "" },
    requiredFeatures: { type: String, default: "" },
    budgetRange: { type: String, default: "" },
    budgetAmount: { type: Number, default: null },
    expectedTimeline: { type: String, default: "" },
    privacyConsent: { type: Boolean, default: false },
    currency: { type: String, enum: ["INR", "USD"], default: "INR" },
    expectedStartDate: { type: String, default: "" },
    expectedCompletionDate: { type: String, default: "" },
    description: { type: String, required: true },
    attachments: { type: [attachmentSchema], default: [] },
    leadId: { type: mongoose.Schema.Types.ObjectId, ref: "Lead", default: null },
    convertedClientId: { type: mongoose.Schema.Types.ObjectId, ref: "Client", default: null },
  },
  { timestamps: true },
);

inquirySchema.index({ createdAt: -1 });
inquirySchema.index({ status: 1, createdAt: -1 });
inquirySchema.index({ type: 1, createdAt: -1 });
inquirySchema.index({ email: 1, type: 1, createdAt: -1 });
applyJsonTransform(inquirySchema);

export const Inquiry = mongoose.model("Inquiry", inquirySchema);
