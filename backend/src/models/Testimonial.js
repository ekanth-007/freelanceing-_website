import mongoose from "mongoose";
import { applyJsonTransform } from "./plugins.js";

const testimonialSchema = new mongoose.Schema(
  {
    clientName: { type: String, required: true, trim: true },
    company: { type: String, default: "" },
    roleTitle: { type: String, default: "" },
    quoteHtml: { type: String, required: true },
    rating: { type: Number, min: 1, max: 5, default: null },
    avatarMediaId: { type: String, default: null },
    featured: { type: Boolean, default: false },
    published: { type: Boolean, default: false },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true },
);

testimonialSchema.index({ published: 1, displayOrder: 1, createdAt: -1 });
applyJsonTransform(testimonialSchema);

export const Testimonial = mongoose.model("Testimonial", testimonialSchema);
