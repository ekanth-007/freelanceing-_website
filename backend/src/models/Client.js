import mongoose from "mongoose";
import { applyJsonTransform } from "./plugins.js";

const addressSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ["BILLING", "SERVICE", "OTHER"], default: "BILLING" },
    line1: { type: String, required: true },
    line2: { type: String, default: null },
    city: { type: String, required: true },
    state: { type: String, default: null },
    postalCode: { type: String, default: null },
    countryCode: { type: String, default: "IN" },
    primary: { type: Boolean, default: false },
  },
  { _id: true },
);
applyJsonTransform(addressSchema);

const clientSchema = new mongoose.Schema(
  {
    displayName: { type: String, required: true, trim: true },
    contactPerson: { type: String, default: null },
    email: { type: String, default: null, lowercase: true, trim: true },
    phone: { type: String, default: null },
    company: { type: String, default: null },
    website: { type: String, default: null },
    notes: { type: String, default: null },
    addresses: { type: [addressSchema], default: [] },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);
applyJsonTransform(clientSchema);

export const Client = mongoose.model("Client", clientSchema);
