export function applyJsonTransform(schema, hiddenFields = []) {
  const transform = (_doc, ret) => {
    if (ret._id !== undefined) {
      ret.id = String(ret._id);
      delete ret._id;
    }
    delete ret.__v;
    for (const field of hiddenFields) {
      delete ret[field];
    }
    return ret;
  };
  schema.set("toJSON", { virtuals: true, transform });
  schema.set("toObject", { virtuals: true, transform });
}
