export const SITE_NAME = "Eknath Changade";
export const SITE_TAGLINE = "Freelance Java & React Developer · Pune";
export const SITE_DESCRIPTION =
  "Business websites, admin panels, booking/order systems, and REST APIs built with Spring Boot and React for small businesses and startups.";
export const DEFAULT_SEO_TITLE =
  "Eknath Changade — Business Websites, Admin Panels & REST APIs";
export const DEFAULT_SITE_URL = "https://websiteown-frontend.vercel.app";
export const DEFAULT_CONTACT_EMAIL = "ekanathchangade@gmail.com";
export const DEFAULT_WHATSAPP_URL = "https://wa.me/918329274587";
export const DEFAULT_LINKEDIN_URL =
  "https://linkedin.com/in/eknath-changade-full-stack-java-developer";
export const GTM_CONTAINER_ID = "GTM-TTWXJKXL";

export const BASE_NAV_ITEMS = [
  ["Home", "/"],
  ["About", "/about"],
  ["Services", "/services"],
  ["Work", "/portfolio"],
  ["Pricing", "/pricing"],
  ["Contact", "/contact"],
];

export const FOOTER_BOTTOM_NOTE =
  "Business websites, admin panels & REST APIs · Pune, India";

export const SERVICE_SLUG_REDIRECTS = {
  "website-design-with-react": "business-website",
  "business-websites-and-web-apps": "admin-panel-and-management-system",
  "backend-and-apis": "backend-api-and-existing-project-help",
};

export const SERVICE_CATALOG = [
  {
    id: "srv-business-website",
    slug: "business-website",
    title: "Business Website",
    shortDescription:
      "For shops, clinics and service providers who need to be found online.",
    includesText: "mobile-friendly pages, contact form, WhatsApp button, basic SEO.",
    includes: [
      "Mobile-friendly pages",
      "Contact form",
      "WhatsApp button",
      "Basic SEO",
    ],
    techNote: null,
    iconKey: "globe",
    descriptionHtml:
      "<p>Built for shops, clinics and service providers who need a clear, reliable presence online so customers can understand what you offer and reach you easily.</p><ul><li>Mobile-friendly pages that read cleanly on phones and computers</li><li>Contact form so inquiries reach you directly</li><li>WhatsApp button for quick customer messages</li><li>Basic SEO setup to help people find your site</li></ul>",
    featured: true,
    published: true,
    displayOrder: 1,
    coverMediaId: null,
    seoTitle: "Business Website | Eknath Changade",
    seoDescription:
      "Business websites for shops, clinics and service providers with mobile-friendly pages, contact form, WhatsApp button and basic SEO.",
    updatedAt: "2026-12-27T00:00:00Z",
  },
  {
    id: "srv-admin-panel",
    slug: "admin-panel-and-management-system",
    title: "Admin Panel & Management System",
    shortDescription:
      "For teams still managing work in Excel or notebooks.",
    includesText: "secure login, dashboard, records, search, reports.",
    includes: [
      "Secure login",
      "Dashboard",
      "Records",
      "Search",
      "Reports",
    ],
    techNote: null,
    iconKey: "layout-dashboard",
    descriptionHtml:
      "<p>Built for teams still managing daily work in Excel sheets or notebooks who want everything organized in one simple place.</p><ul><li>Secure login for you and your team</li><li>Dashboard to see key updates at a glance</li><li>Records organized clearly instead of scattered files</li><li>Search to find what you need quickly</li><li>Reports to keep track of your work</li></ul>",
    featured: true,
    published: true,
    displayOrder: 2,
    coverMediaId: null,
    seoTitle: "Admin Panel & Management System | Eknath Changade",
    seoDescription:
      "Admin panels and management systems with secure login, dashboard, records, search and reports for teams moving off Excel or notebooks.",
    updatedAt: "2026-12-27T00:00:00Z",
  },
  {
    id: "srv-booking-ordering",
    slug: "booking-and-online-ordering",
    title: "Booking & Online Ordering",
    shortDescription:
      "For businesses that take appointments or orders.",
    includesText: "booking or order form, status tracking, admin view.",
    includes: [
      "Booking or order form",
      "Status tracking",
      "Admin view",
    ],
    techNote: null,
    iconKey: "calendar-check",
    descriptionHtml:
      "<p>Built for businesses that take appointments or orders and want a smoother flow for both customers and staff.</p><ul><li>Simple booking or order form that works on mobile</li><li>Status tracking so requests are easy to follow</li><li>Admin view to review and manage incoming bookings or orders</li></ul>",
    featured: true,
    published: true,
    displayOrder: 3,
    coverMediaId: null,
    seoTitle: "Booking & Online Ordering | Eknath Changade",
    seoDescription:
      "Booking and online ordering systems with a booking or order form, status tracking and an admin view.",
    updatedAt: "2026-12-27T00:00:00Z",
  },
  {
    id: "srv-backend-api-help",
    slug: "backend-api-and-existing-project-help",
    title: "Backend API & Existing Project Help",
    shortDescription:
      "For startups and teams with an existing app.",
    includesText: "Spring Boot APIs, database work, bug fixes, new features.",
    includes: [
      "Spring Boot APIs",
      "Database work",
      "Bug fixes",
      "New features",
    ],
    techNote: null,
    iconKey: "server",
    descriptionHtml:
      "<p>Built for startups and teams who already have an app and need backend APIs, database work, bug fixes, or new features after a code review.</p><ul><li>Spring Boot APIs built cleanly for your app</li><li>Database work to keep data organized</li><li>Bug fixes for existing projects</li><li>New features added after reviewing your current code</li></ul>",
    featured: true,
    published: true,
    displayOrder: 4,
    coverMediaId: null,
    seoTitle: "Backend API & Existing Project Help | Eknath Changade",
    seoDescription:
      "Spring Boot APIs, database work, bug fixes and new features for startups and teams with an existing Java, Spring Boot, MySQL or React app.",
    updatedAt: "2026-12-27T00:00:00Z",
  },
];

export const SERVICE_PROCESS_STEPS = [
  "Talk",
  "Scope & price",
  "Build in milestones",
  "Launch & handover",
];

export const SERVICE_FAQS = [
  {
    question: "How much will it cost?",
    answer:
      "It depends on the features. You get a written quote before work starts.",
  },
  {
    question: "How long will it take?",
    answer: "I give a timeline with the quote.",
  },
  {
    question: "Do I need to know anything technical?",
    answer: "No. Just explain how your business works.",
  },
  {
    question: "Do you work with existing projects?",
    answer: "Yes, after I review the code.",
  },
];

export const JOB_SEEKING_PATTERN =
  /join within 15 days|engineering roles?|developer roles?|full[- ]time roles?|open to roles?|job details|looking for a job|notice period|immediate joiner/i;

export function cleanSocialUrl(url) {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    for (const key of Array.from(parsed.searchParams.keys())) {
      if (key.toLowerCase().startsWith("utm_")) parsed.searchParams.delete(key);
    }
    return parsed.toString();
  } catch {
    return url;
  }
}

export function resolveLinkedInUrl(profile) {
  const visibleSocials = (profile?.socialLinks || []).filter(
    (l) => l.visible && l.url,
  );
  const entry = visibleSocials.find(
    (l) =>
      l.platform?.toLowerCase() === "linkedin" ||
      l.label?.toLowerCase() === "linkedin" ||
      l.url.toLowerCase().includes("linkedin.com"),
  );
  return cleanSocialUrl(entry?.url) || DEFAULT_LINKEDIN_URL;
}

export function resolveGithubUrl(profile) {
  const visibleSocials = (profile?.socialLinks || []).filter(
    (l) => l.visible && l.url,
  );
  const entry = visibleSocials.find(
    (l) =>
      l.platform?.toLowerCase() === "github" ||
      l.label?.toLowerCase() === "github" ||
      l.url.toLowerCase().includes("github.com"),
  );
  return cleanSocialUrl(entry?.url);
}

export function resolveWhatsAppUrl(profile) {
  const visibleSocials = (profile?.socialLinks || []).filter(
    (l) => l.visible && l.url,
  );
  const whatsappSocial = visibleSocials.find(
    (link) =>
      link.platform?.toLowerCase() === "whatsapp" ||
      link.label?.toLowerCase() === "whatsapp",
  );
  return cleanSocialUrl(whatsappSocial?.url) || DEFAULT_WHATSAPP_URL;
}

export function sanitizeSiteCopy(value, fallback) {
  if (!value || typeof value !== "string") return fallback;
  const trimmed = value.trim();
  if (!trimmed || JOB_SEEKING_PATTERN.test(trimmed)) return fallback;
  return trimmed;
}

export function isDemoProject(project) {
  if (!project) return false;
  if (project.isDemo === true || project.isConcept === true) return true;
  const label = `${project.clientName || ""} ${project.projectType || ""}`.toLowerCase();
  return (
    label.includes("personal project") ||
    /\bdemo\b/.test(label) ||
    /\bconcept\b/.test(label) ||
    /\bpractice\b/.test(label)
  );
}

export function isApiPackage(pkg) {
  if (!pkg) return false;
  const haystack = `${pkg.name || ""} ${pkg.slug || ""}`.toLowerCase();
  return /\bapi\b|\bbackend\b/.test(haystack) && !haystack.includes("full stack") && !haystack.includes("professional web");
}

export function shouldHidePackageFeature(pkg, featureText) {
  if (!isApiPackage(pkg) || !featureText) return false;
  return /react\s+portal/i.test(featureText);
}

export function formatPackageTitle(pkg) {
  const name = (pkg?.name || "").trim();
  const slug = (pkg?.slug || "").toLowerCase();
  if (slug === "small-business-website" || /^small business website$/i.test(name)) {
    return "Business Website";
  }
  if (slug === "starter-website" || /^starter website$/i.test(name)) {
    return "Business Website";
  }
  if (
    slug === "professional-web-application" ||
    /professional web application/i.test(name)
  ) {
    return "Web Application";
  }
  if (
    slug === "full-stack-custom-development" ||
    /full stack custom development/i.test(name)
  ) {
    return "Custom Development";
  }
  return name;
}

export function extractPackageMeta(pkg) {
  const features = Array.isArray(pkg?.features) ? pkg.features : [];
  const findText = (regex) =>
    features.find((f) => f?.included && regex.test(f.featureText || ""))
      ?.featureText || null;

  const isConfirmed = (val) =>
    Boolean(val && typeof val === "string" && !/confirmed with quote/i.test(val));

  const rawRevisions = pkg?.revisions || findText(/\brevisions?\b/i);
  const rawTimeline =
    pkg?.timeline ||
    pkg?.deliveryTime ||
    findText(/\bdelivery\b|\btimeline\b|\bweeks?\b|\bdays?\b/i);
  const rawSupport =
    pkg?.support ||
    pkg?.supportDuration ||
    findText(/\bdeployment\b|\bsupport\b|\bmaintenance\b|\bhandover\b/i);
  // Word boundaries prevent matching "Advanced API development"
  const rawPaymentTerms =
    pkg?.paymentTerms ||
    findText(/\bpayment\b|\badvance\b|\bmilestone\b|\binstallment\b/i);

  const revisions = isConfirmed(rawRevisions) ? rawRevisions : null;
  const timeline = isConfirmed(rawTimeline) ? rawTimeline : null;
  const support = isConfirmed(rawSupport) ? rawSupport : null;
  const paymentTerms = isConfirmed(rawPaymentTerms) ? rawPaymentTerms : null;

  const rows = [
    timeline ? { label: "Timeline", value: timeline } : null,
    revisions ? { label: "Revisions", value: revisions } : null,
    support ? { label: "Support", value: support } : null,
    paymentTerms ? { label: "Payment terms", value: paymentTerms } : null,
  ].filter(Boolean);

  const usedFeatureTexts = new Set(
    rows.map((row) => row.value.trim().toLowerCase()),
  );

  return {
    timeline: timeline || "Confirmed with quote",
    revisions: revisions || "Confirmed with quote",
    support: support || "Confirmed with quote",
    paymentTerms: paymentTerms || "Confirmed with quote",
    rows,
    usedFeatureTexts,
  };
}
