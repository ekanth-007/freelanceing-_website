import mongoose from "mongoose";
import { applyJsonTransform } from "./plugins.js";

const blogCategorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    description: { type: String, default: "" },
  },
  { timestamps: true },
);
applyJsonTransform(blogCategorySchema);

const blogTagSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
  },
  { timestamps: true },
);
applyJsonTransform(blogTagSchema);

const blogTaxonomyRefSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    slug: { type: String, required: true },
  },
  { _id: false },
);

const blogPostSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    excerpt: { type: String, default: "" },
    contentHtml: { type: String, default: "" },
    coverMediaId: { type: String, default: null },
    categories: { type: [blogTaxonomyRefSchema], default: [] },
    tags: { type: [blogTaxonomyRefSchema], default: [] },
    categoryIds: { type: [String], default: [] },
    tagIds: { type: [String], default: [] },
    published: { type: Boolean, default: false },
    featured: { type: Boolean, default: false },
    publishedAt: { type: Date, default: null },
    seoTitle: { type: String, default: "" },
    seoDescription: { type: String, default: "" },
    views: { type: Number, default: 0 },
  },
  { timestamps: true },
);
blogPostSchema.index({ published: 1, publishedAt: -1, createdAt: -1 });
blogPostSchema.index({ views: -1 });
blogPostSchema.index({ categoryIds: 1, published: 1 });
applyJsonTransform(blogPostSchema);

export const BlogCategory = mongoose.model("BlogCategory", blogCategorySchema);
export const BlogTag = mongoose.model("BlogTag", blogTagSchema);
export const BlogPost = mongoose.model("BlogPost", blogPostSchema);
