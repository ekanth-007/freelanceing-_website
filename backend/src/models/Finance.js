import mongoose from "mongoose";
import { applyJsonTransform } from "./plugins.js";

const invoiceItemSchema = new mongoose.Schema(
  {
    description: { type: String, required: true },
    quantity: { type: Number, default: 1 },
    unitPrice: { type: Number, default: 0 },
    amount: { type: Number, default: 0 },
  },
  { _id: true },
);
applyJsonTransform(invoiceItemSchema);

const invoiceSchema = new mongoose.Schema(
  {
    invoiceNumber: { type: String, required: true, unique: true },
    clientId: { type: mongoose.Schema.Types.ObjectId, ref: "Client", default: null },
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project", default: null },
    status: {
      type: String,
      enum: ["DRAFT", "SENT", "PARTIALLY_PAID", "PAID", "OVERDUE", "CANCELLED"],
      default: "DRAFT",
    },
    currency: { type: String, enum: ["INR", "USD"], default: "INR" },
    issueDate: { type: String, default: null },
    dueDate: { type: String, default: null },
    subtotal: { type: Number, default: 0 },
    taxAmount: { type: Number, default: 0 },
    discountAmount: { type: Number, default: 0 },
    totalAmount: { type: Number, default: 0 },
    paidAmount: { type: Number, default: 0 },
    notes: { type: String, default: "" },
    items: { type: [invoiceItemSchema], default: [] },
  },
  { timestamps: true },
);
invoiceSchema.index({ createdAt: -1 });
invoiceSchema.index({ status: 1, createdAt: -1 });
invoiceSchema.index({ clientId: 1, createdAt: -1 });
invoiceSchema.index({ currency: 1, status: 1 });
applyJsonTransform(invoiceSchema);

const paymentSchema = new mongoose.Schema(
  {
    invoiceId: { type: mongoose.Schema.Types.ObjectId, ref: "Invoice", required: true },
    clientId: { type: mongoose.Schema.Types.ObjectId, ref: "Client", default: null },
    amount: { type: Number, required: true, min: 0.01 },
    currency: { type: String, enum: ["INR", "USD"], default: "INR" },
    method: { type: String, default: "UPI" },
    reference: { type: String, default: "" },
    paidAt: { type: Date, default: Date.now },
    notes: { type: String, default: "" },
  },
  { timestamps: true },
);
paymentSchema.index({ paidAt: -1 });
paymentSchema.index({ invoiceId: 1, paidAt: -1 });
applyJsonTransform(paymentSchema);

const expenseCategorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    description: { type: String, default: "" },
  },
  { timestamps: true },
);
applyJsonTransform(expenseCategorySchema);

const expenseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: "ExpenseCategory", default: null },
    categoryName: { type: String, default: "General" },
    amount: { type: Number, required: true },
    currency: { type: String, enum: ["INR", "USD"], default: "INR" },
    expenseDate: { type: String, default: null },
    notes: { type: String, default: "" },
  },
  { timestamps: true },
);
expenseSchema.index({ createdAt: -1 });
expenseSchema.index({ currency: 1, createdAt: -1 });
applyJsonTransform(expenseSchema);

export const Invoice = mongoose.model("Invoice", invoiceSchema);
export const Payment = mongoose.model("Payment", paymentSchema);
export const ExpenseCategory = mongoose.model("ExpenseCategory", expenseCategorySchema);
export const Expense = mongoose.model("Expense", expenseSchema);
