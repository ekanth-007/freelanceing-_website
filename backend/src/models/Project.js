import mongoose from "mongoose";
import { applyJsonTransform } from "./plugins.js";

const milestoneSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: "" },
    dueDate: { type: String, default: null },
    status: { type: String, default: "PENDING" },
    amount: { type: Number, default: null },
  },
  { _id: true, timestamps: true },
);
applyJsonTransform(milestoneSchema);

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: "" },
    status: { type: String, default: "TODO" },
    priority: { type: String, default: "MEDIUM" },
    dueDate: { type: String, default: null },
  },
  { _id: true, timestamps: true },
);
applyJsonTransform(taskSchema);

const documentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    mediaFileId: { type: String, default: null },
    url: { type: String, default: null },
    notes: { type: String, default: "" },
  },
  { _id: true, timestamps: true },
);
applyJsonTransform(documentSchema);

const projectSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    clientId: { type: mongoose.Schema.Types.ObjectId, ref: "Client", default: null },
    description: { type: String, default: "" },
    status: {
      type: String,
      enum: ["PLANNED", "ACTIVE", "ON_HOLD", "COMPLETED", "CANCELLED"],
      default: "PLANNED",
    },
    startDate: { type: String, default: null },
    dueDate: { type: String, default: null },
    budgetAmount: { type: Number, default: null },
    currency: { type: String, enum: ["INR", "USD"], default: "INR" },
    milestones: { type: [milestoneSchema], default: [] },
    tasks: { type: [taskSchema], default: [] },
    documents: { type: [documentSchema], default: [] },
  },
  { timestamps: true },
);
projectSchema.index({ createdAt: -1 });
projectSchema.index({ status: 1, createdAt: -1 });
projectSchema.index({ clientId: 1, createdAt: -1 });
applyJsonTransform(projectSchema);

export const Project = mongoose.model("Project", projectSchema);
