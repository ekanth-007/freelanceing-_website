import mongoose from "mongoose";
import { applyJsonTransform } from "./plugins.js";

const workProcessStepSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    descriptionHtml: { type: String, default: "" },
    displayOrder: { type: Number, default: 0 },
    published: { type: Boolean, default: true },
  },
  { timestamps: true },
);

workProcessStepSchema.index({ published: 1, displayOrder: 1, createdAt: 1 });
applyJsonTransform(workProcessStepSchema);

export const WorkProcessStep = mongoose.model("WorkProcessStep", workProcessStepSchema);
