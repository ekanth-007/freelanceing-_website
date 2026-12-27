import mongoose from "mongoose";
import { applyJsonTransform } from "./plugins.js";

const priceSchema = new mongoose.Schema(
  {
    currency: { type: String, enum: ["INR", "USD"], required: true },
    amount: { type: Number, default: null },
    billingType: {
      type: String,
      enum: ["ONE_TIME", "HOURLY", "DAILY", "MONTHLY", "CUSTOM"],
      default: "ONE_TIME",
    },
    billingLabel: { type: String, default: "" },
  },
  { _id: true },
);
applyJsonTransform(priceSchema);

const featureSchema = new mongoose.Schema(
  {
    featureText: { type: String, required: true, trim: true },
    included: { type: Boolean, default: true },
  },
  { _id: true },
);
applyJsonTransform(featureSchema);

const pricingPackageSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    name: { type: String, required: true, trim: true },
    summary: { type: String, default: "" },
    descriptionHtml: { type: String, default: "" },
    featured: { type: Boolean, default: false },
    active: { type: Boolean, default: true },
    customQuote: { type: Boolean, default: false },
    displayOrder: { type: Number, default: 0 },
    timeline: { type: String, default: null },
    revisions: { type: String, default: null },
    support: { type: String, default: null },
    paymentTerms: { type: String, default: null },
    seoTitle: { type: String, default: "" },
    seoDescription: { type: String, default: "" },
    prices: { type: [priceSchema], default: [] },
    features: { type: [featureSchema], default: [] },
  },
  { timestamps: true },
);

pricingPackageSchema.index({ active: 1, displayOrder: 1, createdAt: 1 });
applyJsonTransform(pricingPackageSchema);

export const PricingPackage = mongoose.model("PricingPackage", pricingPackageSchema);
