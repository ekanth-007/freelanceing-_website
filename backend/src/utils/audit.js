import { AuditLog } from "../models/AnalyticsAndAudit.js";

export async function recordAudit(req, action, entityType, entityId = "", details = "") {
  try {
    await AuditLog.create({
      adminId: req.admin?._id || null,
      actorEmail: req.admin?.email || "system",
      action,
      entityType,
      entityId: String(entityId || ""),
      details: String(details || "").slice(0, 1000),
      ipAddress: req.ip || "",
    });
  } catch {
    // Audit logging should never crash a primary request
  }
}
