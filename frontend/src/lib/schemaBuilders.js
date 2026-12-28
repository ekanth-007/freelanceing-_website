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
    name: `${profile?.fullName || SITE_NAME} — Freelance Java & React Developer`,
    description: SITE_DESCRIPTION,
    url: origin,
    image: resolveSeoImageUrl(profile?.profileImageId || "/profile.jpg", origin),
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
  };
}

export function websiteSchema(settings) {
  const origin = (siteOrigin(settings) || DEFAULT_SITE_URL).replace(/\/$/, "");
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: `${SITE_NAME} — Freelance Developer`,
    url: origin,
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
    name: profile?.fullName || SITE_NAME,
    jobTitle: SITE_TAGLINE,
    description: sanitizeSiteCopy(profile?.tagline, SITE_DESCRIPTION),
    url: origin,
    image: resolveSeoImageUrl(profile?.profileImageId || "/profile.jpg", origin),
    email: resolveContactEmail(settings, profile),
    address: {
      "@type": "PostalAddress",
      addressLocality: "Pune",
      addressRegion: "Maharashtra",
      addressCountry: "India",
    },
    knowsAbout: [
      "Business Websites",
      "Admin Panels",
      "Booking Systems",
      "Order Systems",
      "Java",
      "Spring Boot",
      "REST APIs",
      "React",
      "MySQL",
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
