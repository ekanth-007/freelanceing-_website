import mongoose from "mongoose";

const counterSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  seq: { type: Number, default: 0 },
});

export const Counter = mongoose.model("Counter", counterSchema);

/**
 * Atomically generates sequential human-readable IDs (e.g. INQ-2026-0001)
 * without countDocuments()+1 races or duplicate-key errors after deletes.
 */
export async function nextSequence(name, prefix) {
  const year = new Date().getFullYear();
  const key = `${name}:${year}`;
  const doc = await Counter.findOneAndUpdate(
    { _id: key },
    { $inc: { seq: 1 } },
    { returnDocument: "after", upsert: true },
  );
  return `${prefix}-${year}-${String(doc.seq).padStart(4, "0")}`;
}
