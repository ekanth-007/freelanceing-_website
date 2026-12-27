import { EventEmitter } from "node:events";
import { Notification } from "../models/Notification.js";

const emitter = new EventEmitter();
emitter.setMaxListeners(50);

/**
 * Persist a notification in MongoDB and broadcast it to live SSE listeners.
 * Never throws so notification delivery cannot break inquiries, payments, or auth.
 */
export async function createNotification({
  type = "SYSTEM",
  title,
  message = "",
  tone = "info",
  link = "/admin",
  entityType = "",
  entityId = "",
}) {
  if (!title) return null;
  try {
    const doc = await Notification.create({
      type,
      title: String(title).slice(0, 160),
      message: String(message).slice(0, 500),
      tone,
      link: String(link).slice(0, 300),
      entityType: String(entityType).slice(0, 60),
      entityId: entityId ? String(entityId).slice(0, 80) : "",
    });
    const json = doc.toJSON();
    emitter.emit("notification", json);
    return json;
  } catch (err) {
    console.warn("[notifications] Failed to create notification:", err?.message || err);
    return null;
  }
}

export function onNotification(listener) {
  emitter.on("notification", listener);
  return () => {
    emitter.off("notification", listener);
  };
}

export function emitNotificationEvent(eventName, payload) {
  emitter.emit(eventName, payload);
}
