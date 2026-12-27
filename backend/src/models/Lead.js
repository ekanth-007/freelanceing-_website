import mongoose from "mongoose";
import { applyJsonTransform } from "./plugins.js";

const leadSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, default: "" },
    company: { type: String, default: "" },
    source: {
      type: String,
      enum: ["CONTACT", "QUOTE", "MANUAL", "REFERRAL", "WHATSAPP", "OTHER"],
      default: "MANUAL",
    },
    stage: {
      type: String,
      enum: ["NEW", "CONTACTED", "QUALIFIED", "PROPOSAL_SENT", "NEGOTIATION", "WON", "LOST"],
      default: "NEW",
    },
    lostReason: { type: String, default: "" },
    inquiryId: { type: mongoose.Schema.Types.ObjectId, ref: "Inquiry", default: null },
    convertedClientId: { type: mongoose.Schema.Types.ObjectId, ref: "Client", default: null },
  },
  { timestamps: true },
);
leadSchema.index({ createdAt: -1 });
leadSchema.index({ stage: 1, createdAt: -1 });
leadSchema.index({ source: 1, createdAt: -1 });
applyJsonTransform(leadSchema);

const leadActivitySchema = new mongoose.Schema(
  {
    leadId: { type: mongoose.Schema.Types.ObjectId, ref: "Lead", required: true, index: true },
    type: {
      type: String,
      enum: ["NOTE", "CALL", "EMAIL", "MEETING", "FOLLOW_UP"],
      default: "NOTE",
    },
    body: { type: String, required: true },
    dueAt: { type: Date, default: null },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true },
);
leadActivitySchema.index({ leadId: 1, createdAt: -1 });
applyJsonTransform(leadActivitySchema);

export const Lead = mongoose.model("Lead", leadSchema);
export const LeadActivity = mongoose.model("LeadActivity", leadActivitySchema);
