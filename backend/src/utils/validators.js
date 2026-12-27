import mongoose from "mongoose";

// shortcut: mirrored in frontend/src/pages/PublicPages.jsx because Vercel builds frontend/ standalone without backend/.
const DISPOSABLE_EMAIL_DOMAINS = new Set([
  "mailinator.com",
  "mailinater.com",
  "guerrillamail.com",
  "guerrillamail.net",
  "guerrillamail.org",
  "guerrillamail.biz",
  "sharklasers.com",
  "tempmail.com",
  "temp-mail.org",
  "tempmailo.com",
  "10minutemail.com",
  "10minutemail.net",
  "throwawaymail.com",
  "yopmail.com",
  "dispostable.com",
  "getairmail.com",
  "mohmal.com",
  "trashmail.com",
  "burnermail.io",
  "crazymailing.com",
  "dropmail.me",
  "fakemailgenerator.com",
  "inboxkitten.com",
  "generator.email",
  "nada.ltd",
  "maildrop.cc",
  "minuteinbox.com",
  "instant-mail.org",
  "clipmail.eu",
]);

const FAKE_EMAIL_DOMAINS = new Set([
  "example.com",
  "example.org",
  "example.net",
  "test.com",
  "fake.com",
  "fakemail.com",
  "asdf.com",
  "qwerty.com",
  "nomail.com",
  "sample.com",
]);

export function isValidObjectId(id) {
  return typeof id === "string" && mongoose.Types.ObjectId.isValid(id);
}

export function isAllowedEmail(email) {
  if (!email || typeof email !== "string" || !email.includes("@")) return false;
  const parts = email.trim().toLowerCase().split("@");
  if (parts.length !== 2) return false;
  const [local, domain] = parts;
  if (!local || !domain || local.length > 64) return false;
  if (DISPOSABLE_EMAIL_DOMAINS.has(domain) || FAKE_EMAIL_DOMAINS.has(domain)) return false;
  for (const d of DISPOSABLE_EMAIL_DOMAINS) {
    if (domain.endsWith(`.${d}`)) return false;
  }
  for (const f of FAKE_EMAIL_DOMAINS) {
    if (domain.endsWith(`.${f}`)) return false;
  }
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function slugify(text) {
  return String(text || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 160);
}

export function escapeRegex(text) {
  return String(text || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

export function normalizeDoc(doc) {
  if (!doc) return null;
  if (typeof doc.toJSON === "function") return doc.toJSON();
  return doc;
}

export function asQueryString(value) {
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : "";
}

const ALWAYS_BLOCKED_KEYS = new Set([
  "_id",
  "id",
  "__v",
  "createdAt",
  "updatedAt",
  "singletonKey",
  "passwordHash",
  "role",
  "forcePasswordChange",
]);

/**
 * Picks only top-level fields declared in a Mongoose schema, rejects Mongo operator
 * keys ($/.) and strips protected fields so admin routes cannot mass-assign arbitrary keys.
 */
export function pickAllowedFields(body, Model, extraBlocked = []) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return {};
  const blocked = new Set([...ALWAYS_BLOCKED_KEYS, ...extraBlocked]);
  const allowedTopLevel = new Set(
    Object.keys(Model.schema.paths).map((p) => p.split(".")[0]),
  );
  const out = {};
  for (const [key, value] of Object.entries(body)) {
    if (key.startsWith("$") || key.includes(".") || blocked.has(key)) continue;
    if (allowedTopLevel.has(key)) {
      out[key] = sanitizePlainValue(value);
    }
  }
  return out;
}

function sanitizePlainValue(value) {
  if (Array.isArray(value)) return value.map(sanitizePlainValue);
  if (value && typeof value === "object" && value.constructor === Object) {
    const clean = {};
    for (const [k, v] of Object.entries(value)) {
      if (k.startsWith("$") || k.includes(".")) continue;
      clean[k] = sanitizePlainValue(v);
    }
    return clean;
  }
  return value;
}
