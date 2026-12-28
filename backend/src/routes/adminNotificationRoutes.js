import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { Notification } from "../models/Notification.js";
import { AppError, sendSuccess } from "../utils/apiResponse.js";
import { onNotification } from "../utils/notifications.js";
import { asyncHandler, isValidObjectId } from "../utils/validators.js";

const router = Router();
router.use(requireAuth);

function assertId(id) {
  if (!isValidObjectId(id)) {
    throw new AppError(400, "Invalid notification ID.", "INVALID_ID");
  }
}

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const rawLimit = Number(req.query.limit || 20);
    const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(Math.trunc(rawLimit), 1), 100) : 20;
    const unreadOnly = String(req.query.unreadOnly || "").toLowerCase() === "true";
    const filter = unreadOnly ? { read: false } : {};

    const [items, unreadCount] = await Promise.all([
      Notification.find(filter).sort({ createdAt: -1 }).limit(limit),
      Notification.countDocuments({ read: false }),
    ]);

    return sendSuccess(res, {
      items: items.map((item) => item.toJSON()),
      unreadCount,
    });
  }),
);

// Real-time Server-Sent Events stream (authenticated via Authorization: Bearer header)
router.get("/stream", (req, res) => {
  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  if (typeof res.flushHeaders === "function") res.flushHeaders();

  res.write(`event: connected\ndata: ${JSON.stringify({ ok: true })}\n\n`);

  const unsubscribe = onNotification((notification) => {
    try {
      res.write(`event: notification\ndata: ${JSON.stringify(notification)}\n\n`);
    } catch {
      // Connection likely closed; cleanup runs on close event.
    }
  });

  const heartbeat = setInterval(() => {
    try {
      res.write(": ping\n\n");
    } catch {
      clearInterval(heartbeat);
    }
  }, 25_000);

  req.on("close", () => {
    clearInterval(heartbeat);
    unsubscribe();
  });
});

router.patch(
  "/read-all",
  asyncHandler(async (_req, res) => {
    const result = await Notification.updateMany(
      { read: false },
      { $set: { read: true, readAt: new Date() } },
    );
    return sendSuccess(
      res,
      { modifiedCount: result.modifiedCount ?? 0, unreadCount: 0 },
      "All notifications marked as read.",
    );
  }),
);

router.delete(
  "/clear-read",
  asyncHandler(async (_req, res) => {
    const result = await Notification.deleteMany({ read: true });
    const unreadCount = await Notification.countDocuments({ read: false });
    return sendSuccess(
      res,
      { deletedCount: result.deletedCount ?? 0, unreadCount },
      "Read notifications cleared.",
    );
  }),
);

router.patch(
  "/:id/read",
  asyncHandler(async (req, res) => {
    assertId(req.params.id);
    const updated = await Notification.findByIdAndUpdate(
      req.params.id,
      { $set: { read: true, readAt: new Date() } },
      { returnDocument: "after" },
    );
    if (!updated) throw new AppError(404, "Notification not found.", "NOT_FOUND");
    const unreadCount = await Notification.countDocuments({ read: false });
    return sendSuccess(res, { item: updated.toJSON(), unreadCount }, "Notification marked as read.");
  }),
);

router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    assertId(req.params.id);
    const deleted = await Notification.findByIdAndDelete(req.params.id);
    if (!deleted) throw new AppError(404, "Notification not found.", "NOT_FOUND");
    const unreadCount = await Notification.countDocuments({ read: false });
    return sendSuccess(res, { deletedId: String(deleted._id), unreadCount }, "Notification deleted.");
  }),
);

export default router;
