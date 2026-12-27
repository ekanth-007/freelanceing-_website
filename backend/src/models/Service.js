import mongoose from "mongoose";
import { applyJsonTransform } from "./plugins.js";

const serviceSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    title: { type: String, required: true, trim: true },
    shortDescription: { type: String, default: "" },
    includesText: { type: String, default: "" },
    includes: { type: [String], default: [] },
    techNote: { type: String, default: null },
    iconKey: { type: String, default: "globe" },
    descriptionHtml: { type: String, default: "" },
    featured: { type: Boolean, default: false },
    published: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 },
    coverMediaId: { type: String, default: null },
    startingPrice: { type: Number, default: null },
    seoTitle: { type: String, default: "" },
    seoDescription: { type: String, default: "" },
  },
  { timestamps: true },
);

serviceSchema.index({ published: 1, displayOrder: 1, createdAt: 1 });
applyJsonTransform(serviceSchema);

export const Service = mongoose.model("Service", serviceSchema);
