import mongoose from "mongoose";
import { applyJsonTransform } from "./plugins.js";

const mediaFileSchema = new mongoose.Schema(
  {
    originalFilename: { type: String, required: true },
    storedFilename: { type: String, required: true, unique: true },
    contentType: { type: String, required: true },
    byteSize: { type: Number, required: true },
    purpose: {
      type: String,
      enum: [
        "PROFILE_IMAGE",
        "RESUME",
        "PORTFOLIO_IMAGE",
        "BLOG_IMAGE",
        "PROJECT_DOCUMENT",
        "INQUIRY_ATTACHMENT",
      ],
      default: "INQUIRY_ATTACHMENT",
    },
    visibility: {
      type: String,
      enum: ["PRIVATE", "PUBLIC"],
      default: "PRIVATE",
    },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "Admin", default: null },
  },
  { timestamps: true },
);

mediaFileSchema.index({ createdAt: -1 });
mediaFileSchema.index({ visibility: 1, _id: 1 });
applyJsonTransform(mediaFileSchema, ["storedFilename"]);

export const MediaFile = mongoose.model("MediaFile", mediaFileSchema);
