import fs from "node:fs";
import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import {
  deleteUploadIfPresent,
  resolveSafeUploadPath,
  uploadSingleMedia,
  verifyUploadedFileSignature,
} from "../middleware/upload.js";
import { AuditLog } from "../models/AnalyticsAndAudit.js";
import { BlogCategory, BlogPost, BlogTag } from "../models/Blog.js";
import { Faq } from "../models/Faq.js";
import { MediaFile } from "../models/MediaFile.js";
import { PortfolioProject } from "../models/PortfolioProject.js";
import { PricingPackage } from "../models/PricingPackage.js";
import { Profile } from "../models/Profile.js";
import { Service } from "../models/Service.js";
import { Technology } from "../models/Technology.js";
import { Testimonial } from "../models/Testimonial.js";
import { WebsiteSettings } from "../models/WebsiteSettings.js";
import { WorkProcessStep } from "../models/WorkProcessStep.js";
import { AppError, buildPage, parsePagination, sendSuccess } from "../utils/apiResponse.js";
import { recordAudit } from "../utils/audit.js";
import { invalidateCachePrefix } from "../utils/responseCache.js";
import { asyncHandler, isValidObjectId, pickAllowedFields, slugify } from "../utils/validators.js";

const router = Router();
router.use(requireAuth);
// Invalidate cached public API responses whenever an admin mutates CMS content.
router.use((req, res, next) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.on("finish", () => {
      if (res.statusCode >= 200 && res.statusCode < 400) {
        invalidateCachePrefix("public:");
      }
    });
  }
  next();
});

function assertId(id) {
  if (!isValidObjectId(id)) {
    throw new AppError(400, "Invalid record ID.", "INVALID_ID");
  }
}

// ---------- Website Settings ----------
router.get(
  "/settings/website",
  asyncHandler(async (_req, res) => {
    const doc =
      (await WebsiteSettings.findOne({ singletonKey: "default" })) ||
      (await WebsiteSettings.create({ singletonKey: "default" }));
    return sendSuccess(res, doc.toJSON());
  }),
);

router.put(
  "/settings/website",
  asyncHandler(async (req, res) => {
    const payload = pickAllowedFields(req.body, WebsiteSettings);
    const doc = await WebsiteSettings.findOneAndUpdate(
      { singletonKey: "default" },
      { $set: { ...payload, singletonKey: "default" } },
      { returnDocument: "after", upsert: true, runValidators: true },
    );
    await recordAudit(req, "UPDATE", "WEBSITE_SETTINGS", doc._id, "Updated website settings");
    return sendSuccess(res, doc.toJSON(), "Settings updated.");
  }),
);

// ---------- Profile ----------
router.get(
  "/profile",
  asyncHandler(async (_req, res) => {
    const doc = await Profile.findOne({ singletonKey: "default" });
    if (!doc) throw new AppError(404, "Profile not found.", "PROFILE_NOT_FOUND");
    return sendSuccess(res, doc.toJSON());
  }),
);

router.put(
  "/profile",
  asyncHandler(async (req, res) => {
    const payload = pickAllowedFields(req.body, Profile);
    const doc = await Profile.findOneAndUpdate(
      { singletonKey: "default" },
      { $set: { ...payload, singletonKey: "default" } },
      { returnDocument: "after", upsert: true, runValidators: true },
    );
    await recordAudit(req, "UPDATE", "PROFILE", doc._id, "Updated profile");
    return sendSuccess(res, doc.toJSON(), "Profile updated.");
  }),
);

// ---------- Services ----------
function registerSimpleCrud(basePath, Model, entityName, sort = { displayOrder: 1, createdAt: -1 }) {
  router.get(
    basePath,
    asyncHandler(async (_req, res) => {
      const items = await Model.find().sort(sort);
      return sendSuccess(res, items.map((item) => item.toJSON()));
    }),
  );

  router.post(
    basePath,
    asyncHandler(async (req, res) => {
      const payload = pickAllowedFields(req.body, Model);
      if ("slug" in Model.schema.paths && !payload.slug && (payload.title || payload.name)) {
        payload.slug = slugify(payload.title || payload.name);
      }
      const created = await Model.create(payload);
      await recordAudit(req, "CREATE", entityName, created._id, `Created ${entityName}`);
      return sendSuccess(res, created.toJSON(), `${entityName} created.`, 201);
    }),
  );

  router.put(
    `${basePath}/:id`,
    asyncHandler(async (req, res) => {
      assertId(req.params.id);
      const payload = pickAllowedFields(req.body, Model);
      const updated = await Model.findByIdAndUpdate(
        req.params.id,
        { $set: payload },
        { returnDocument: "after", runValidators: true },
      );
      if (!updated) throw new AppError(404, `${entityName} not found.`, "NOT_FOUND");
      await recordAudit(req, "UPDATE", entityName, updated._id, `Updated ${entityName}`);
      return sendSuccess(res, updated.toJSON(), `${entityName} updated.`);
    }),
  );

  router.delete(
    `${basePath}/:id`,
    asyncHandler(async (req, res) => {
      assertId(req.params.id);
      const deleted = await Model.findByIdAndDelete(req.params.id);
      if (!deleted) throw new AppError(404, `${entityName} not found.`, "NOT_FOUND");
      await recordAudit(req, "DELETE", entityName, deleted._id, `Deleted ${entityName}`);
      return sendSuccess(res, null, `${entityName} deleted.`);
    }),
  );
}

registerSimpleCrud("/services", Service, "SERVICE", { displayOrder: 1, createdAt: 1 });
registerSimpleCrud("/technologies", Technology, "TECHNOLOGY", { displayOrder: 1, name: 1 });
registerSimpleCrud("/pricing/packages", PricingPackage, "PRICING_PACKAGE", { displayOrder: 1, createdAt: 1 });
registerSimpleCrud("/testimonials", Testimonial, "TESTIMONIAL", { displayOrder: 1, createdAt: -1 });
registerSimpleCrud("/content/faqs", Faq, "FAQ", { displayOrder: 1, createdAt: 1 });
registerSimpleCrud("/content/work-process", WorkProcessStep, "WORK_PROCESS", { displayOrder: 1, createdAt: 1 });
registerSimpleCrud("/blog/categories", BlogCategory, "BLOG_CATEGORY", { name: 1 });
registerSimpleCrud("/blog/tags", BlogTag, "BLOG_TAG", { name: 1 });

// ---------- Portfolio Projects ----------
async function hydratePortfolioTechnologies(payload) {
  if (!Array.isArray(payload.technologyIds)) return payload;
  const validIds = payload.technologyIds.filter((id) => isValidObjectId(String(id)));
  const techs = await Technology.find({ _id: { $in: validIds } });
  payload.technologies = techs.map((t) => ({ id: String(t._id), name: t.name }));
  return payload;
}

router.get(
  "/portfolio/projects",
  asyncHandler(async (_req, res) => {
    const items = await PortfolioProject.find().sort({ displayOrder: 1, createdAt: -1 });
    return sendSuccess(res, items.map((item) => item.toJSON()));
  }),
);

router.post(
  "/portfolio/projects",
  asyncHandler(async (req, res) => {
    const payload = await hydratePortfolioTechnologies({
      ...pickAllowedFields(req.body, PortfolioProject),
      technologyIds: req.body?.technologyIds,
    });
    delete payload.technologyIds;
    if (!payload.slug && payload.title) payload.slug = slugify(payload.title);
    const created = await PortfolioProject.create(payload);
    await recordAudit(req, "CREATE", "PORTFOLIO_PROJECT", created._id, created.title);
    return sendSuccess(res, created.toJSON(), "Project created.", 201);
  }),
);

router.put(
  "/portfolio/projects/:id",
  asyncHandler(async (req, res) => {
    assertId(req.params.id);
    const payload = await hydratePortfolioTechnologies({
      ...pickAllowedFields(req.body, PortfolioProject),
      technologyIds: req.body?.technologyIds,
    });
    delete payload.technologyIds;
    const updated = await PortfolioProject.findByIdAndUpdate(
      req.params.id,
      { $set: payload },
      { returnDocument: "after", runValidators: true },
    );
    if (!updated) throw new AppError(404, "Project not found.", "NOT_FOUND");
    await recordAudit(req, "UPDATE", "PORTFOLIO_PROJECT", updated._id, updated.title);
    return sendSuccess(res, updated.toJSON(), "Project updated.");
  }),
);

router.delete(
  "/portfolio/projects/:id",
  asyncHandler(async (req, res) => {
    assertId(req.params.id);
    const deleted = await PortfolioProject.findByIdAndDelete(req.params.id);
    if (!deleted) throw new AppError(404, "Project not found.", "NOT_FOUND");
    await recordAudit(req, "DELETE", "PORTFOLIO_PROJECT", deleted._id, deleted.title);
    return sendSuccess(res, null, "Project deleted.");
  }),
);

// ---------- Blog Posts ----------
async function hydrateBlogTaxonomies(payload) {
  if (Array.isArray(payload.categoryIds)) {
    const ids = payload.categoryIds.filter((id) => isValidObjectId(String(id)));
    const cats = await BlogCategory.find({ _id: { $in: ids } });
    payload.categories = cats.map((c) => ({ id: String(c._id), name: c.name, slug: c.slug }));
  }
  if (Array.isArray(payload.tagIds)) {
    const ids = payload.tagIds.filter((id) => isValidObjectId(String(id)));
    const tags = await BlogTag.find({ _id: { $in: ids } });
    payload.tags = tags.map((t) => ({ id: String(t._id), name: t.name, slug: t.slug }));
  }
  if (payload.published && !payload.publishedAt) {
    payload.publishedAt = new Date();
  }
  return payload;
}

router.get(
  "/blog/posts",
  asyncHandler(async (_req, res) => {
    const items = await BlogPost.find().sort({ createdAt: -1 });
    return sendSuccess(res, items.map((item) => item.toJSON()));
  }),
);

router.post(
  "/blog/posts",
  asyncHandler(async (req, res) => {
    const payload = await hydrateBlogTaxonomies({
      ...pickAllowedFields(req.body, BlogPost, ["views"]),
      categoryIds: req.body?.categoryIds,
      tagIds: req.body?.tagIds,
    });
    delete payload.categoryIds;
    delete payload.tagIds;
    if (!payload.slug && payload.title) payload.slug = slugify(payload.title);
    const created = await BlogPost.create(payload);
    await recordAudit(req, "CREATE", "BLOG_POST", created._id, created.title);
    return sendSuccess(res, created.toJSON(), "Post created.", 201);
  }),
);

router.put(
  "/blog/posts/:id",
  asyncHandler(async (req, res) => {
    assertId(req.params.id);
    const payload = await hydrateBlogTaxonomies({
      ...pickAllowedFields(req.body, BlogPost, ["views"]),
      categoryIds: req.body?.categoryIds,
      tagIds: req.body?.tagIds,
    });
    delete payload.categoryIds;
    delete payload.tagIds;
    const updated = await BlogPost.findByIdAndUpdate(
      req.params.id,
      { $set: payload },
      { returnDocument: "after", runValidators: true },
    );
    if (!updated) throw new AppError(404, "Post not found.", "NOT_FOUND");
    await recordAudit(req, "UPDATE", "BLOG_POST", updated._id, updated.title);
    return sendSuccess(res, updated.toJSON(), "Post updated.");
  }),
);

router.delete(
  "/blog/posts/:id",
  asyncHandler(async (req, res) => {
    assertId(req.params.id);
    const deleted = await BlogPost.findByIdAndDelete(req.params.id);
    if (!deleted) throw new AppError(404, "Post not found.", "NOT_FOUND");
    await recordAudit(req, "DELETE", "BLOG_POST", deleted._id, deleted.title);
    return sendSuccess(res, null, "Post deleted.");
  }),
);

// ---------- Media ----------
router.get(
  "/media",
  asyncHandler(async (req, res) => {
    const { page, size, skip } = parsePagination(req.query, 25, 100);
    const [items, total] = await Promise.all([
      MediaFile.find().sort({ createdAt: -1 }).skip(skip).limit(size),
      MediaFile.countDocuments(),
    ]);
    return sendSuccess(
      res,
      buildPage(items.map((i) => i.toJSON()), total, page, size),
    );
  }),
);

router.post(
  "/media",
  uploadSingleMedia,
  verifyUploadedFileSignature,
  asyncHandler(async (req, res) => {
    if (!req.file) throw new AppError(400, "No file uploaded.", "FILE_REQUIRED");
    const purpose = req.body.purpose || "PORTFOLIO_IMAGE";
    let visibility = req.body.visibility || "PRIVATE";
    if (["PROJECT_DOCUMENT", "INQUIRY_ATTACHMENT"].includes(purpose)) {
      visibility = "PRIVATE";
    }
    const created = await MediaFile.create({
      originalFilename: req.file.originalname,
      storedFilename: req.file.filename,
      contentType: req.file.mimetype,
      byteSize: req.file.size,
      purpose,
      visibility,
      uploadedBy: req.admin._id,
    });
    await recordAudit(req, "UPLOAD", "MEDIA", created._id, created.originalFilename);
    return sendSuccess(res, created.toJSON(), "File uploaded.", 201);
  }),
);

router.patch(
  "/media/:id/visibility",
  asyncHandler(async (req, res) => {
    assertId(req.params.id);
    const visibility = req.query.visibility || req.body?.visibility;
    if (!["PUBLIC", "PRIVATE"].includes(visibility)) {
      throw new AppError(400, "Visibility must be PUBLIC or PRIVATE.", "INVALID_VISIBILITY");
    }
    const media = await MediaFile.findById(req.params.id);
    if (!media) throw new AppError(404, "Media not found.", "NOT_FOUND");
    if (visibility === "PUBLIC" && ["PROJECT_DOCUMENT", "INQUIRY_ATTACHMENT"].includes(media.purpose)) {
      throw new AppError(400, "Documents and inquiry attachments must stay private.", "FORBIDDEN_VISIBILITY");
    }
    media.visibility = visibility;
    await media.save();
    await recordAudit(req, "UPDATE", "MEDIA", media._id, `Visibility -> ${visibility}`);
    return sendSuccess(res, media.toJSON(), "Visibility updated.");
  }),
);

router.get(
  "/media/:id/download",
  asyncHandler(async (req, res) => {
    assertId(req.params.id);
    const media = await MediaFile.findById(req.params.id);
    if (!media) throw new AppError(404, "Media not found.", "NOT_FOUND");
    const fullPath = resolveSafeUploadPath(media.storedFilename);
    if (!fs.existsSync(fullPath)) throw new AppError(404, "File missing on disk.", "FILE_MISSING");
    return res.download(fullPath, media.originalFilename);
  }),
);

router.delete(
  "/media/:id",
  asyncHandler(async (req, res) => {
    assertId(req.params.id);
    const media = await MediaFile.findByIdAndDelete(req.params.id);
    if (!media) throw new AppError(404, "Media not found.", "NOT_FOUND");
    deleteUploadIfPresent(media.storedFilename);
    await recordAudit(req, "DELETE", "MEDIA", media._id, media.originalFilename);
    return sendSuccess(res, null, "Media deleted.");
  }),
);

// ---------- Audit Log ----------
router.get(
  "/audit",
  asyncHandler(async (req, res) => {
    const { page, size, skip } = parsePagination(req.query, 50, 100);
    const [items, total] = await Promise.all([
      AuditLog.find().sort({ createdAt: -1 }).skip(skip).limit(size),
      AuditLog.countDocuments(),
    ]);
    return sendSuccess(
      res,
      buildPage(items.map((i) => i.toJSON()), total, page, size),
    );
  }),
);

export default router;
