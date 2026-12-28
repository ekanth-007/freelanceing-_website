import {
  DEFAULT_SITE_URL,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TAGLINE,
  cleanSocialUrl,
  resolveCanonicalSiteUrl,
  resolveContactEmail,
  resolveLinkedInUrl,
  sanitizeSiteCopy,
} from "./siteConfig.js";

export const LAST_UPDATED_DATE = "2026-12-29";

export function safeJson(value) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export function siteOrigin(settings) {
  const raw =
    settings?.siteUrl ||
    globalThis.__PUBLIC_SITE_URL__ ||
    (typeof window !== "undefined" ? window.location.origin : DEFAULT_SITE_URL);
  return resolveCanonicalSiteUrl(raw);
}

export function resolveSeoImageUrl(imageId, origin) {
  if (!imageId || !origin) return undefined;
  const cleanOrigin = origin.replace(/\/$/, "");
  if (typeof imageId === "string") {
    if (/^https?:\/\//i.test(imageId)) return imageId;
    if (imageId.startsWith("/")) return `${cleanOrigin}${imageId}`;
  }
  return `${cleanOrigin}/api/v1/public/media/${encodeURIComponent(imageId)}`;
}

export function professionalServiceSchema(settings, profile) {
  const origin = (siteOrigin(settings) || DEFAULT_SITE_URL).replace(/\/$/, "");
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": `${origin}/#service`,
    name: `${profile?.fullName || SITE_NAME} — Freelance Java & React Developer`,
    description: SITE_DESCRIPTION,
    url: origin,
    image: resolveSeoImageUrl(profile?.profileImageId || "/profile.jpg", origin),
    provider: { "@id": `${origin}/#person` },
    priceRange: "₹8,000 - ₹50,000+",
    serviceType: [
      "Website Development Services",
      "Admin Panel Development",
      "Custom Web Application Development",
      "Spring Boot REST API Development",
      "E-commerce Development",
      "Website Maintenance & Optimization",
    ],
    areaServed: ["Pune", "Maharashtra", "India", "Worldwide"],
    address: {
      "@type": "PostalAddress",
      addressLocality: "Pune",
      addressRegion: "Maharashtra",
      addressCountry: "IN",
    },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Freelance Web Development Packages",
      itemListElement: [
        {
          "@type": "Offer",
          name: "Business Website",
          description:
            "Up to 5 responsive pages with contact form, WhatsApp button, basic SEO, and 1 revision round.",
          price: "8000",
          priceCurrency: "INR",
          url: `${origin}/pricing`,
        },
        {
          "@type": "Offer",
          name: "Web Application",
          description:
            "Custom React.js frontend, Java Spring Boot backend, MySQL database, admin dashboard, auth, and 2 revision rounds.",
          price: "25000",
          priceCurrency: "INR",
          url: `${origin}/pricing`,
        },
        {
          "@type": "Offer",
          name: "Custom Development",
          description:
            "Custom full-stack architecture, advanced APIs, role-based access control, integrations, and 3 revision rounds.",
          price: "50000",
          priceCurrency: "INR",
          url: `${origin}/pricing`,
        },
      ],
    },
  };
}

export function websiteSchema(settings) {
  const origin = (siteOrigin(settings) || DEFAULT_SITE_URL).replace(/\/$/, "");
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${origin}/#website`,
    name: `${SITE_NAME} — Freelance Java & React Developer`,
    url: origin,
    description: SITE_DESCRIPTION,
    publisher: { "@id": `${origin}/#person` },
  };
}

export function breadcrumbSchema(crumbs, settings) {
  if (!crumbs || !crumbs.length) return null;
  const origin = (siteOrigin(settings) || DEFAULT_SITE_URL).replace(/\/$/, "");
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: crumb.path.startsWith("http") ? crumb.path : `${origin}${crumb.path}`,
    })),
  };
}

export function socialSchema(profile, settings) {
  const origin = (siteOrigin(settings) || DEFAULT_SITE_URL).replace(/\/$/, "");
  const sameAsLinks = [];
  const linkedin = resolveLinkedInUrl(profile);
  if (linkedin) sameAsLinks.push(linkedin);
  if (profile?.socialLinks) {
    for (const link of profile.socialLinks) {
      const clean = link.visible ? cleanSocialUrl(link.url) : null;
      if (clean && !sameAsLinks.includes(clean)) {
        sameAsLinks.push(clean);
      }
    }
  }
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${origin}/#person`,
    name: profile?.fullName || SITE_NAME,
    jobTitle: SITE_TAGLINE,
    description: sanitizeSiteCopy(profile?.tagline, SITE_DESCRIPTION),
    url: origin,
    image: resolveSeoImageUrl(profile?.profileImageId || "/profile.jpg", origin),
    email: resolveContactEmail(settings, profile),
    homeLocation: {
      "@type": "Place",
      name: "Pune, Maharashtra, India",
    },
    address: {
      "@type": "PostalAddress",
      addressLocality: "Pune",
      addressRegion: "Maharashtra",
      addressCountry: "IN",
    },
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: "Anuradha Engineering College, Chikhli",
    },
    knowsAbout: [
      "Business Websites",
      "Admin Panels",
      "Booking Systems",
      "Order Systems",
      "E-commerce Development",
      "Java",
      "Spring Boot",
      "Spring Security",
      "REST APIs",
      "React.js",
      "MySQL",
      "MongoDB",
    ],
    ...(sameAsLinks.length ? { sameAs: sameAsLinks } : {}),
  };
}

export function faqPageSchema(faqs = []) {
  const items = faqs.filter((f) => f?.question && f?.answer);
  if (!items.length) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function howToProcessSchema(steps = [], settings) {
  const valid = steps.filter((s) => (typeof s === "string" ? s : s?.title));
  if (!valid.length) return null;
  const origin = (siteOrigin(settings) || DEFAULT_SITE_URL).replace(/\/$/, "");
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "How to start a freelance web development project with Eknath Changade",
    description:
      "Four clear steps from initial business discussion to live deployment and handover.",
    step: valid.map((step, index) => ({
      "@type": "HowToStep",
      position: index + 1,
      name: typeof step === "string" ? step : step.title,
      text:
        typeof step === "string"
          ? step
          : step.description || step.title,
      url: `${origin}/services`,
    })),
  };
}
