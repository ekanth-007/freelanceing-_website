import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";
import { Client } from "../models/Client.js";
import { nextSequence } from "../models/Counter.js";
import { Expense, ExpenseCategory, Invoice, Payment } from "../models/Finance.js";
import { Inquiry } from "../models/Inquiry.js";
import { Lead, LeadActivity } from "../models/Lead.js";
import { Project } from "../models/Project.js";
import { AppError, buildPage, parsePagination, sendSuccess } from "../utils/apiResponse.js";
import { recordAudit } from "../utils/audit.js";
import { createNotification } from "../utils/notifications.js";
import {
  asQueryString,
  asyncHandler,
  escapeRegex,
  isValidObjectId,
  pickAllowedFields,
} from "../utils/validators.js";

const paymentCreateSchema = z.object({
  invoiceId: z.string().refine(isValidObjectId, "Invalid invoice ID."),
  clientId: z.string().refine(isValidObjectId, "Invalid client ID.").optional().nullable(),
  amount: z.coerce.number().positive("Payment amount must be greater than zero."),
  currency: z.enum(["INR", "USD"]).optional().default("INR"),
  method: z.string().trim().max(60).optional().default("UPI"),
  reference: z.string().trim().max(160).optional().default(""),
  paidAt: z.union([z.string(), z.date()]).optional(),
  notes: z.string().trim().max(1000).optional().default(""),
});

const statusSchema = z.object({
  status: z.string().trim().min(1).max(40),
});

const stageSchema = z.object({
  stage: z.string().trim().min(1).max(40),
  lostReason: z.string().trim().max(500).optional().default(""),
});

const router = Router();
router.use(requireAuth);

function assertId(id) {
  if (!isValidObjectId(id)) {
    throw new AppError(400, "Invalid record ID.", "INVALID_ID");
  }
}

// ---------- CRM Dashboard ----------
router.get(
  "/crm/dashboard",
  asyncHandler(async (_req, res) => {
    const [totalInquiries, newInquiries, newLeads, activeClients, totalLeads, convertedLeads] =
      await Promise.all([
        Inquiry.countDocuments(),
        Inquiry.countDocuments({ status: "NEW" }),
        Lead.countDocuments({ stage: "NEW" }),
        Client.countDocuments({ active: true }),
        Lead.countDocuments(),
        Lead.countDocuments({ stage: "WON" }),
      ]);
    return sendSuccess(res, {
      totalInquiries,
      newInquiries,
      newLeads,
      activeClients,
      totalLeads,
      convertedLeads,
      conversionTrend: [],
    });
  }),
);

// ---------- Inquiries ----------
router.get(
  "/inquiries",
  asyncHandler(async (req, res) => {
    const { page, size, skip } = parsePagination(req.query, 25, 100);
    const filter = {};
    const status = asQueryString(req.query.status);
    const type = asQueryString(req.query.type);
    const search = asQueryString(req.query.search);
    if (status) filter.status = status;
    if (type) filter.type = type;
    if (search) {
      const rx = new RegExp(escapeRegex(search), "i");
      filter.$or = [{ name: rx }, { email: rx }, { company: rx }, { inquiryNumber: rx }];
    }
    const [items, total] = await Promise.all([
      Inquiry.find(filter).sort({ createdAt: -1 }).skip(skip).limit(size),
      Inquiry.countDocuments(filter),
    ]);
    return sendSuccess(
      res,
      buildPage(items.map((i) => i.toJSON()), total, page, size),
    );
  }),
);

router.get(
  "/inquiries/:id",
  asyncHandler(async (req, res) => {
    assertId(req.params.id);
    const item = await Inquiry.findById(req.params.id);
    if (!item) throw new AppError(404, "Inquiry not found.", "NOT_FOUND");
    return sendSuccess(res, item.toJSON());
  }),
);

router.patch(
  "/inquiries/:id/status",
  asyncHandler(async (req, res) => {
    assertId(req.params.id);
    const { status } = statusSchema.parse(req.body);
    const item = await Inquiry.findByIdAndUpdate(
      req.params.id,
      { $set: { status } },
      { returnDocument: "after", runValidators: true },
    );
    if (!item) throw new AppError(404, "Inquiry not found.", "NOT_FOUND");
    await recordAudit(req, "UPDATE_STATUS", "INQUIRY", item._id, item.status);
    return sendSuccess(res, item.toJSON(), "Status updated.");
  }),
);

router.post(
  "/inquiries/:id/convert-to-client",
  asyncHandler(async (req, res) => {
    assertId(req.params.id);
    const inquiry = await Inquiry.findById(req.params.id);
    if (!inquiry) throw new AppError(404, "Inquiry not found.", "NOT_FOUND");
    const client = await Client.create({
      displayName: inquiry.company || inquiry.name,
      contactPerson: inquiry.name,
      email: inquiry.email,
      phone: inquiry.phone || null,
      company: inquiry.company || null,
      notes: `Converted from inquiry ${inquiry.inquiryNumber}`,
    });
    inquiry.status = "CONVERTED";
    inquiry.convertedClientId = client._id;
    await inquiry.save();
    if (inquiry.leadId) {
      await Lead.updateOne(
        { _id: inquiry.leadId },
        { $set: { stage: "WON", convertedClientId: client._id } },
      );
    }
    await recordAudit(req, "CONVERT", "INQUIRY", inquiry._id, `Converted to client ${client._id}`);
    return sendSuccess(res, String(client._id), "Inquiry converted to client.", 201);
  }),
);

// ---------- Leads ----------
function csvCell(value) {
  const str = String(value ?? "");
  // Prevent CSV formula injection when opened in Excel / Google Sheets.
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

router.get(
  "/leads/export",
  asyncHandler(async (_req, res) => {
    const items = await Lead.find().sort({ createdAt: -1 }).limit(5000);
    const headers = ["Name", "Email", "Phone", "Company", "Source", "Stage", "Created At"];
    const rows = items.map((l) =>
      [l.fullName, l.email, l.phone, l.company, l.source, l.stage, l.createdAt?.toISOString() || ""]
        .map(csvCell)
        .join(","),
    );
    const csv = [headers.map(csvCell).join(","), ...rows].join("\r\n");
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", 'attachment; filename="leads.csv"');
    return res.status(200).send(csv);
  }),
);

router.get(
  "/leads",
  asyncHandler(async (req, res) => {
    const { page, size, skip } = parsePagination(req.query, 100, 200);
    const filter = {};
    const stage = asQueryString(req.query.stage);
    const search = asQueryString(req.query.search);
    if (stage) filter.stage = stage;
    if (search) {
      const rx = new RegExp(escapeRegex(search), "i");
      filter.$or = [{ fullName: rx }, { email: rx }, { company: rx }];
    }
    const [items, total] = await Promise.all([
      Lead.find(filter).sort({ createdAt: -1 }).skip(skip).limit(size),
      Lead.countDocuments(filter),
    ]);
    return sendSuccess(
      res,
      buildPage(items.map((i) => i.toJSON()), total, page, size),
    );
  }),
);

router.post(
  "/leads",
  asyncHandler(async (req, res) => {
    const lead = await Lead.create(pickAllowedFields(req.body, Lead, ["convertedClientId", "inquiryId"]));
    await recordAudit(req, "CREATE", "LEAD", lead._id, lead.fullName);
    await createNotification({
      type: "LEAD_CREATED",
      title: `New lead: ${lead.fullName}`,
      message: `${lead.source} · ${lead.email || "No email"}`,
      tone: "info",
      link: "/admin/leads?stage=NEW",
      entityType: "LEAD",
      entityId: lead._id,
    });
    return sendSuccess(res, lead.toJSON(), "Lead created.", 201);
  }),
);

router.patch(
  "/leads/:id/stage",
  asyncHandler(async (req, res) => {
    assertId(req.params.id);
    const { stage, lostReason } = stageSchema.parse(req.body);
    const lead = await Lead.findByIdAndUpdate(
      req.params.id,
      { $set: { stage, lostReason } },
      { returnDocument: "after", runValidators: true },
    );
    if (!lead) throw new AppError(404, "Lead not found.", "NOT_FOUND");
    await recordAudit(req, "UPDATE_STAGE", "LEAD", lead._id, lead.stage);
    return sendSuccess(res, lead.toJSON(), "Lead stage updated.");
  }),
);

router.post(
  "/leads/:id/convert-to-client",
  asyncHandler(async (req, res) => {
    assertId(req.params.id);
    const lead = await Lead.findById(req.params.id);
    if (!lead) throw new AppError(404, "Lead not found.", "NOT_FOUND");
    const client = await Client.create({
      displayName: lead.company || lead.fullName,
      contactPerson: lead.fullName,
      email: lead.email,
      phone: lead.phone || null,
      company: lead.company || null,
    });
    lead.stage = "WON";
    lead.convertedClientId = client._id;
    await lead.save();
    await recordAudit(req, "CONVERT", "LEAD", lead._id, `Converted to client ${client._id}`);
    return sendSuccess(res, String(client._id), "Lead converted to client.", 201);
  }),
);

router.get(
  "/leads/:id/activities",
  asyncHandler(async (req, res) => {
    assertId(req.params.id);
    const items = await LeadActivity.find({ leadId: req.params.id }).sort({ createdAt: -1 });
    return sendSuccess(res, items.map((i) => i.toJSON()));
  }),
);

router.post(
  "/leads/:id/activities",
  asyncHandler(async (req, res) => {
    assertId(req.params.id);
    const activity = await LeadActivity.create({
      leadId: req.params.id,
      type: req.body.type || "NOTE",
      body: req.body.body,
      dueAt: req.body.dueAt || null,
    });
    return sendSuccess(res, activity.toJSON(), "Activity added.", 201);
  }),
);

router.patch(
  "/leads/:id/activities/:activityId/complete",
  asyncHandler(async (req, res) => {
    assertId(req.params.id);
    assertId(req.params.activityId);
    const activity = await LeadActivity.findOneAndUpdate(
      { _id: req.params.activityId, leadId: req.params.id },
      { $set: { completedAt: new Date() } },
      { returnDocument: "after" },
    );
    if (!activity) throw new AppError(404, "Activity not found.", "NOT_FOUND");
    return sendSuccess(res, activity.toJSON(), "Follow-up completed.");
  }),
);

// ---------- Clients ----------
router.get(
  "/clients",
  asyncHandler(async (req, res) => {
    const { page, size, skip } = parsePagination(req.query, 25, 100);
    const filter = {};
    const search = asQueryString(req.query.search);
    if (search) {
      const rx = new RegExp(escapeRegex(search), "i");
      filter.$or = [{ displayName: rx }, { email: rx }, { company: rx }];
    }
    const [items, total] = await Promise.all([
      Client.find(filter).sort({ createdAt: -1 }).skip(skip).limit(size),
      Client.countDocuments(filter),
    ]);
    return sendSuccess(
      res,
      buildPage(items.map((i) => i.toJSON()), total, page, size),
    );
  }),
);

router.get(
  "/clients/:id",
  asyncHandler(async (req, res) => {
    assertId(req.params.id);
    const client = await Client.findById(req.params.id);
    if (!client) throw new AppError(404, "Client not found.", "NOT_FOUND");
    return sendSuccess(res, client.toJSON());
  }),
);

router.post(
  "/clients",
  asyncHandler(async (req, res) => {
    const primaryAddress = req.body?.primaryAddress;
    const rest = pickAllowedFields(req.body, Client);
    const addresses = primaryAddress ? [{ ...primaryAddress, primary: true }] : [];
    const client = await Client.create({ ...rest, addresses });
    await recordAudit(req, "CREATE", "CLIENT", client._id, client.displayName);
    return sendSuccess(res, client.toJSON(), "Client created.", 201);
  }),
);

router.put(
  "/clients/:id",
  asyncHandler(async (req, res) => {
    assertId(req.params.id);
    const primaryAddress = req.body?.primaryAddress;
    const rest = pickAllowedFields(req.body, Client);
    const client = await Client.findById(req.params.id);
    if (!client) throw new AppError(404, "Client not found.", "NOT_FOUND");
    Object.assign(client, rest);
    if (primaryAddress) {
      const existing = client.addresses.find((a) => a.primary);
      if (existing) Object.assign(existing, primaryAddress, { primary: true });
      else client.addresses.push({ ...primaryAddress, primary: true });
    }
    await client.save();
    await recordAudit(req, "UPDATE", "CLIENT", client._id, client.displayName);
    return sendSuccess(res, client.toJSON(), "Client updated.");
  }),
);

router.delete(
  "/clients/:id",
  asyncHandler(async (req, res) => {
    assertId(req.params.id);
    const client = await Client.findByIdAndDelete(req.params.id);
    if (!client) throw new AppError(404, "Client not found.", "NOT_FOUND");
    await recordAudit(req, "DELETE", "CLIENT", client._id, client.displayName);
    return sendSuccess(res, null, "Client deleted.");
  }),
);

router.post(
  "/clients/:id/addresses",
  asyncHandler(async (req, res) => {
    assertId(req.params.id);
    const client = await Client.findById(req.params.id);
    if (!client) throw new AppError(404, "Client not found.", "NOT_FOUND");
    if (req.body.primary) client.addresses.forEach((a) => { a.primary = false; });
    client.addresses.push(req.body);
    await client.save();
    return sendSuccess(res, client.toJSON(), "Address added.", 201);
  }),
);

router.put(
  "/clients/:id/addresses/:addressId",
  asyncHandler(async (req, res) => {
    assertId(req.params.id);
    assertId(req.params.addressId);
    const client = await Client.findById(req.params.id);
    if (!client) throw new AppError(404, "Client not found.", "NOT_FOUND");
    const addr = client.addresses.id(req.params.addressId);
    if (!addr) throw new AppError(404, "Address not found.", "NOT_FOUND");
    if (req.body.primary) client.addresses.forEach((a) => { a.primary = false; });
    Object.assign(addr, req.body);
    await client.save();
    return sendSuccess(res, client.toJSON(), "Address updated.");
  }),
);

router.delete(
  "/clients/:id/addresses/:addressId",
  asyncHandler(async (req, res) => {
    assertId(req.params.id);
    assertId(req.params.addressId);
    const client = await Client.findById(req.params.id);
    if (!client) throw new AppError(404, "Client not found.", "NOT_FOUND");
    client.addresses.pull({ _id: req.params.addressId });
    await client.save();
    return sendSuccess(res, client.toJSON(), "Address removed.");
  }),
);

// ---------- Projects (Internal Client Projects) ----------
router.get(
  "/projects",
  asyncHandler(async (req, res) => {
    const { page, size, skip } = parsePagination(req.query, 50, 100);
    const status = asQueryString(req.query.status);
    const filter = status ? { status } : {};
    const [items, total] = await Promise.all([
      Project.find(filter).sort({ createdAt: -1 }).skip(skip).limit(size),
      Project.countDocuments(filter),
    ]);
    return sendSuccess(
      res,
      buildPage(items.map((i) => i.toJSON()), total, page, size),
    );
  }),
);

router.get(
  "/projects/:id",
  asyncHandler(async (req, res) => {
    assertId(req.params.id);
    const project = await Project.findById(req.params.id);
    if (!project) throw new AppError(404, "Project not found.", "NOT_FOUND");
    return sendSuccess(res, project.toJSON());
  }),
);

router.post(
  "/projects",
  asyncHandler(async (req, res) => {
    const project = await Project.create(pickAllowedFields(req.body, Project));
    await recordAudit(req, "CREATE", "PROJECT", project._id, project.name);
    return sendSuccess(res, project.toJSON(), "Project created.", 201);
  }),
);

router.put(
  "/projects/:id",
  asyncHandler(async (req, res) => {
    assertId(req.params.id);
    const project = await Project.findByIdAndUpdate(
      req.params.id,
      { $set: pickAllowedFields(req.body, Project) },
      { returnDocument: "after", runValidators: true },
    );
    if (!project) throw new AppError(404, "Project not found.", "NOT_FOUND");
    await recordAudit(req, "UPDATE", "PROJECT", project._id, project.name);
    return sendSuccess(res, project.toJSON(), "Project updated.");
  }),
);

router.delete(
  "/projects/:id",
  asyncHandler(async (req, res) => {
    assertId(req.params.id);
    const project = await Project.findByIdAndDelete(req.params.id);
    if (!project) throw new AppError(404, "Project not found.", "NOT_FOUND");
    await recordAudit(req, "DELETE", "PROJECT", project._id, project.name);
    return sendSuccess(res, null, "Project deleted.");
  }),
);

// Milestones / Tasks / Documents
router.post(
  "/projects/:id/milestones",
  asyncHandler(async (req, res) => {
    assertId(req.params.id);
    const project = await Project.findById(req.params.id);
    if (!project) throw new AppError(404, "Project not found.", "NOT_FOUND");
    project.milestones.push(req.body);
    await project.save();
    return sendSuccess(res, project.toJSON(), "Milestone added.", 201);
  }),
);

router.put(
  "/projects/:id/milestones/:milestoneId",
  asyncHandler(async (req, res) => {
    assertId(req.params.id);
    assertId(req.params.milestoneId);
    const project = await Project.findById(req.params.id);
    if (!project) throw new AppError(404, "Project not found.", "NOT_FOUND");
    const milestone = project.milestones.id(req.params.milestoneId);
    if (!milestone) throw new AppError(404, "Milestone not found.", "NOT_FOUND");
    Object.assign(milestone, req.body);
    await project.save();
    return sendSuccess(res, project.toJSON(), "Milestone updated.");
  }),
);

router.delete(
  "/projects/:id/milestones/:milestoneId",
  asyncHandler(async (req, res) => {
    assertId(req.params.id);
    assertId(req.params.milestoneId);
    const project = await Project.findById(req.params.id);
    if (!project) throw new AppError(404, "Project not found.", "NOT_FOUND");
    project.milestones.pull({ _id: req.params.milestoneId });
    await project.save();
    return sendSuccess(res, project.toJSON(), "Milestone deleted.");
  }),
);

router.post(
  "/projects/:id/tasks",
  asyncHandler(async (req, res) => {
    assertId(req.params.id);
    const project = await Project.findById(req.params.id);
    if (!project) throw new AppError(404, "Project not found.", "NOT_FOUND");
    project.tasks.push(req.body);
    await project.save();
    return sendSuccess(res, project.toJSON(), "Task added.", 201);
  }),
);

router.put(
  "/projects/:id/tasks/:taskId",
  asyncHandler(async (req, res) => {
    assertId(req.params.id);
    assertId(req.params.taskId);
    const project = await Project.findById(req.params.id);
    if (!project) throw new AppError(404, "Project not found.", "NOT_FOUND");
    const task = project.tasks.id(req.params.taskId);
    if (!task) throw new AppError(404, "Task not found.", "NOT_FOUND");
    Object.assign(task, req.body);
    await project.save();
    return sendSuccess(res, project.toJSON(), "Task updated.");
  }),
);

router.patch(
  "/projects/:id/tasks/:taskId/status",
  asyncHandler(async (req, res) => {
    assertId(req.params.id);
    assertId(req.params.taskId);
    const project = await Project.findById(req.params.id);
    if (!project) throw new AppError(404, "Project not found.", "NOT_FOUND");
    const task = project.tasks.id(req.params.taskId);
    if (!task) throw new AppError(404, "Task not found.", "NOT_FOUND");
    task.status = req.body.status;
    await project.save();
    return sendSuccess(res, project.toJSON(), "Task status updated.");
  }),
);

router.delete(
  "/projects/:id/tasks/:taskId",
  asyncHandler(async (req, res) => {
    assertId(req.params.id);
    assertId(req.params.taskId);
    const project = await Project.findById(req.params.id);
    if (!project) throw new AppError(404, "Project not found.", "NOT_FOUND");
    project.tasks.pull({ _id: req.params.taskId });
    await project.save();
    return sendSuccess(res, project.toJSON(), "Task deleted.");
  }),
);

router.post(
  "/projects/:id/documents",
  asyncHandler(async (req, res) => {
    assertId(req.params.id);
    const project = await Project.findById(req.params.id);
    if (!project) throw new AppError(404, "Project not found.", "NOT_FOUND");
    project.documents.push(req.body);
    await project.save();
    return sendSuccess(res, project.toJSON(), "Document added.", 201);
  }),
);

router.delete(
  "/projects/:id/documents/:documentId",
  asyncHandler(async (req, res) => {
    assertId(req.params.id);
    assertId(req.params.documentId);
    const project = await Project.findById(req.params.id);
    if (!project) throw new AppError(404, "Project not found.", "NOT_FOUND");
    project.documents.pull({ _id: req.params.documentId });
    await project.save();
    return sendSuccess(res, project.toJSON(), "Document deleted.");
  }),
);

// ---------- Finance: Invoices, Payments, Expenses ----------
async function nextInvoiceNumber() {
  return nextSequence("invoice", "INV");
}

router.get(
  "/invoices",
  asyncHandler(async (req, res) => {
    const { page, size, skip } = parsePagination(req.query, 25, 100);
    const status = asQueryString(req.query.status);
    const filter = status ? { status } : {};
    const [items, total] = await Promise.all([
      Invoice.find(filter).sort({ createdAt: -1 }).skip(skip).limit(size),
      Invoice.countDocuments(filter),
    ]);
    return sendSuccess(
      res,
      buildPage(items.map((i) => i.toJSON()), total, page, size),
    );
  }),
);

router.post(
  "/invoices",
  asyncHandler(async (req, res) => {
    const payload = pickAllowedFields(req.body, Invoice, ["paidAmount"]);
    if (!payload.invoiceNumber) payload.invoiceNumber = await nextInvoiceNumber();
    const invoice = await Invoice.create(payload);
    await recordAudit(req, "CREATE", "INVOICE", invoice._id, invoice.invoiceNumber);
    await createNotification({
      type: "INVOICE_CREATED",
      title: `Invoice created: ${invoice.invoiceNumber}`,
      message: `${invoice.currency} ${invoice.totalAmount || 0}${invoice.dueDate ? ` · due ${invoice.dueDate}` : ""}`,
      tone: "info",
      link: "/admin/finance",
      entityType: "INVOICE",
      entityId: invoice._id,
    });
    return sendSuccess(res, invoice.toJSON(), "Invoice created.", 201);
  }),
);

router.put(
  "/invoices/:id",
  asyncHandler(async (req, res) => {
    assertId(req.params.id);
    const invoice = await Invoice.findByIdAndUpdate(
      req.params.id,
      { $set: pickAllowedFields(req.body, Invoice, ["paidAmount", "invoiceNumber"]) },
      { returnDocument: "after", runValidators: true },
    );
    if (!invoice) throw new AppError(404, "Invoice not found.", "NOT_FOUND");
    return sendSuccess(res, invoice.toJSON(), "Invoice updated.");
  }),
);

router.patch(
  "/invoices/:id/status",
  asyncHandler(async (req, res) => {
    assertId(req.params.id);
    const { status } = statusSchema.parse(req.body);
    const invoice = await Invoice.findByIdAndUpdate(
      req.params.id,
      { $set: { status } },
      { returnDocument: "after", runValidators: true },
    );
    if (!invoice) throw new AppError(404, "Invoice not found.", "NOT_FOUND");
    if (status === "OVERDUE") {
      await createNotification({
        type: "INVOICE_OVERDUE",
        title: `Invoice overdue: ${invoice.invoiceNumber}`,
        message: `${invoice.currency} ${Math.max((invoice.totalAmount || 0) - (invoice.paidAmount || 0), 0)} remaining`,
        tone: "danger",
        link: "/admin/finance",
        entityType: "INVOICE",
        entityId: invoice._id,
      });
    }
    return sendSuccess(res, invoice.toJSON(), "Invoice status updated.");
  }),
);

router.delete(
  "/invoices/:id",
  asyncHandler(async (req, res) => {
    assertId(req.params.id);
    const invoice = await Invoice.findByIdAndDelete(req.params.id);
    if (!invoice) throw new AppError(404, "Invoice not found.", "NOT_FOUND");
    return sendSuccess(res, null, "Invoice deleted.");
  }),
);

router.get(
  "/invoices/:id/pdf",
  asyncHandler(async (req, res) => {
    assertId(req.params.id);
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) throw new AppError(404, "Invoice not found.", "NOT_FOUND");
    // Return a clean text summary blob until PDF generator (e.g. pdfkit) is added
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="${invoice.invoiceNumber}.txt"`);
    return res.send(
      `Invoice: ${invoice.invoiceNumber}\nStatus: ${invoice.status}\nCurrency: ${invoice.currency}\nTotal: ${invoice.totalAmount}\nPaid: ${invoice.paidAmount}\nNotes: ${invoice.notes || "-"}\n`,
    );
  }),
);

router.get(
  "/payments",
  asyncHandler(async (_req, res) => {
    const items = await Payment.find().sort({ paidAt: -1 });
    return sendSuccess(res, items.map((i) => i.toJSON()));
  }),
);

router.post(
  "/payments",
  asyncHandler(async (req, res) => {
    const parsed = paymentCreateSchema.parse(req.body);
    const existingInvoice = await Invoice.findById(parsed.invoiceId);
    if (!existingInvoice) {
      throw new AppError(404, "Invoice not found for payment.", "NOT_FOUND");
    }
    const payment = await Payment.create({
      ...parsed,
      currency: parsed.currency || existingInvoice.currency || "INR",
      paidAt: parsed.paidAt ? new Date(parsed.paidAt) : new Date(),
    });
    // Atomic $inc avoids lost updates when two payments hit the same invoice concurrently.
    const updatedInvoice = await Invoice.findByIdAndUpdate(
      existingInvoice._id,
      { $inc: { paidAmount: Number(payment.amount) } },
      { returnDocument: "after" },
    );
    if (updatedInvoice) {
      const nextStatus =
        updatedInvoice.totalAmount > 0 && updatedInvoice.paidAmount >= updatedInvoice.totalAmount
          ? "PAID"
          : updatedInvoice.paidAmount > 0
            ? "PARTIALLY_PAID"
            : updatedInvoice.status;
      if (nextStatus !== updatedInvoice.status) {
        await Invoice.updateOne({ _id: updatedInvoice._id }, { $set: { status: nextStatus } });
      }
    }
    await recordAudit(req, "CREATE", "PAYMENT", payment._id, `Recorded ${payment.amount} ${payment.currency}`);
    await createNotification({
      type: "PAYMENT_RECEIVED",
      title: `Payment received: ${payment.currency} ${payment.amount}`,
      message: `For invoice ${existingInvoice.invoiceNumber} via ${payment.method}`,
      tone: "success",
      link: "/admin/finance",
      entityType: "PAYMENT",
      entityId: payment._id,
    });
    return sendSuccess(res, payment.toJSON(), "Payment recorded.", 201);
  }),
);

router.get(
  "/expenses/categories",
  asyncHandler(async (_req, res) => {
    const items = await ExpenseCategory.find().sort({ name: 1 });
    return sendSuccess(res, items.map((i) => i.toJSON()));
  }),
);

router.post(
  "/expenses/categories",
  asyncHandler(async (req, res) => {
    const cat = await ExpenseCategory.create(pickAllowedFields(req.body, ExpenseCategory));
    return sendSuccess(res, cat.toJSON(), "Category created.", 201);
  }),
);

router.get(
  "/expenses",
  asyncHandler(async (req, res) => {
    const { page, size, skip } = parsePagination(req.query, 25, 100);
    const [items, total] = await Promise.all([
      Expense.find().sort({ createdAt: -1 }).skip(skip).limit(size),
      Expense.countDocuments(),
    ]);
    return sendSuccess(
      res,
      buildPage(items.map((i) => i.toJSON()), total, page, size),
    );
  }),
);

router.post(
  "/expenses",
  asyncHandler(async (req, res) => {
    const expense = await Expense.create(pickAllowedFields(req.body, Expense));
    return sendSuccess(res, expense.toJSON(), "Expense created.", 201);
  }),
);

router.put(
  "/expenses/:id",
  asyncHandler(async (req, res) => {
    assertId(req.params.id);
    const expense = await Expense.findByIdAndUpdate(
      req.params.id,
      { $set: pickAllowedFields(req.body, Expense) },
      { returnDocument: "after", runValidators: true },
    );
    if (!expense) throw new AppError(404, "Expense not found.", "NOT_FOUND");
    return sendSuccess(res, expense.toJSON(), "Expense updated.");
  }),
);

router.delete(
  "/expenses/:id",
  asyncHandler(async (req, res) => {
    assertId(req.params.id);
    const expense = await Expense.findByIdAndDelete(req.params.id);
    if (!expense) throw new AppError(404, "Expense not found.", "NOT_FOUND");
    return sendSuccess(res, null, "Expense deleted.");
  }),
);

export default router;
