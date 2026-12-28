import mongoose from "mongoose";
import { applyJsonTransform } from "./plugins.js";

const projectImageSchema = new mongoose.Schema(
  {
    mediaFileId: { type: String, required: true },
    altText: { type: String, default: "" },
    caption: { type: String, default: "" },
    displayOrder: { type: Number, default: 0 },
  },
  { _id: false },
);

const projectTechSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
  },
  { _id: false },
);

const portfolioProjectSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    title: { type: String, required: true, trim: true },
    shortDescription: { type: String, default: "" },
    problem: { type: String, default: null },
    solution: { type: String, default: null },
    challenges: { type: String, default: null },
    responsibilities: { type: [String], default: [] },
    features: { type: [String], default: [] },
    descriptionHtml: { type: String, default: "" },
    clientName: { type: String, default: "" },
    projectType: { type: String, default: "" },
    isDemo: { type: Boolean, default: false },
    projectUrl: { type: String, default: null },
    githubUrl: { type: String, default: null },
    completedAt: { type: String, default: null },
    featured: { type: Boolean, default: false },
    published: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 },
    coverMediaId: { type: String, default: null },
    images: { type: [projectImageSchema], default: [] },
    technologyIds: { type: [String], default: [] },
    technologies: { type: [projectTechSchema], default: [] },
    seoTitle: { type: String, default: "" },
    seoDescription: { type: String, default: "" },
  },
  { timestamps: true },
);

portfolioProjectSchema.index({ published: 1, displayOrder: 1, createdAt: -1 });
applyJsonTransform(portfolioProjectSchema);

export const PortfolioProject = mongoose.model("PortfolioProject", portfolioProjectSchema);
