import mongoose from "mongoose";
import { applyJsonTransform } from "./plugins.js";

const technologySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, unique: true },
    category: { type: String, default: "Backend" },
    active: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true },
);

technologySchema.index({ active: 1, displayOrder: 1, name: 1 });
applyJsonTransform(technologySchema);

export const Technology = mongoose.model("Technology", technologySchema);
