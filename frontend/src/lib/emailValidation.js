// Mirrored from backend/src/utils/validators.js because Vercel builds frontend/ standalone.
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

export function isOriginalEmail(email) {
  if (!email || !email.includes("@")) return false;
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
  return true;
}
