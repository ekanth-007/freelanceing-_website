import mongoose from "mongoose";
import { applyJsonTransform } from "./plugins.js";

const faqSchema = new mongoose.Schema(
  {
    question: { type: String, required: true, trim: true },
    answerHtml: { type: String, default: "" },
    displayOrder: { type: Number, default: 0 },
    published: { type: Boolean, default: true },
  },
  { timestamps: true },
);

faqSchema.index({ published: 1, displayOrder: 1, createdAt: 1 });
applyJsonTransform(faqSchema);

export const Faq = mongoose.model("Faq", faqSchema);
