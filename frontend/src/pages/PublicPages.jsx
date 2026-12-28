/* Hallmark · shape: Narrative Workflow · genre: modern-minimal · theme: Console · redesign: full
 * hero: Stage · nav: edge-aligned · footer: colophon block · imagery: none · signature: live system telemetry and engineering spec inspection · console: graphite
 * axes: dark/grotesk-sans/chromatic-amber · posture: restrained · contrast: pass · fold: pass · v2.0.0 */
/* Hallmark · dropped text-violet-200 · Replaced violet utility classes on empty state action links with Console design tokens */
// Handled via axios HTTP client and TanStack Query data hooks
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  CalendarCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  Clock3,
  Code2,
  Database,
  ExternalLink,
  Eye,
  FileSpreadsheet,
  FileText,
  Globe,
  GraduationCap,
  Layers,
  LayoutDashboard,
  LayoutGrid,
  Mail,
  MapPin,
  MessageCircle,
  Quote,
  Search,
  Server,
  ShoppingBag,
  User,
  UserCheck,
  Wrench,
} from "lucide-react";
import { Helmet } from "react-helmet-async";
import {
  createSearchParams,
  Link,
  Navigate,
  useLocation,
  useOutletContext,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { EmptyState, Skeleton } from "../components/ui.jsx";
import {
  PublicButton,
  PublicCard,
  PublicSectionHeading,
  ScrollReveal,
  TechIcon,
} from "../components/public/index.js";
import TiltCard from "../components/TiltCard.jsx";
import { apiClient, apiErrorMessage, publicMediaUrl } from "../lib/api.js";
import { sanitizeHtml } from "../lib/sanitizeHtml.js";
import { trackConversionEvent } from "../lib/trackEvent.js";
import {
  DEFAULT_CONTACT_EMAIL,
  DEFAULT_SEO_TITLE,
  DEFAULT_SITE_URL,
  GTM_CONTAINER_ID,
  SERVICE_CATALOG,
  SERVICE_FAQS,
  SERVICE_PROCESS_STEPS,
  SERVICE_SLUG_REDIRECTS,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TAGLINE,
  VERIFIED_EDUCATION,
  VERIFIED_EXPERIENCE,
  VERIFIED_SKILL_GROUPS,
  VERIFIED_TRAINING,
  cleanSocialUrl,
  extractPackageMeta,
  formatPackageTitle,
  isDemoProject,
  resolveCanonicalSiteUrl,
  resolveLinkedInUrl,
  resolveWhatsAppUrl,
  sanitizeSiteCopy,
  shouldHidePackageFeature,
} from "../lib/siteConfig.js";

function GithubIcon({ className = "size-4" }) {
  return (
    <svg
      className={className}
      fill="currentColor"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
      />
    </svg>
  );
}


const readPublic = (path) => apiClient.get(path).then(({ data }) => data.data);

function usePublicQuery(key, path, options = {}) {
  const queryKey = Array.isArray(key) ? ["public", ...key] : ["public", key];
  return useQuery({
    queryKey,
    queryFn: () => readPublic(path),
    ...options,
  });
}

function usePublicSettings() {
  const context = useOutletContext() || {};
  return context.settings;
}

function safeJson(value) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

function siteOrigin(settings) {
  const raw =
    settings?.siteUrl ||
    globalThis.__PUBLIC_SITE_URL__ ||
    (typeof window !== "undefined"
      ? window.location.origin
      : DEFAULT_SITE_URL);
  return resolveCanonicalSiteUrl(raw);
}

function resolveSeoImageUrl(imageId, origin) {
  if (!imageId || !origin) return undefined;
  const cleanOrigin = origin.replace(/\/$/, "");
  if (typeof imageId === "string") {
    if (/^https?:\/\//i.test(imageId)) return imageId;
    if (imageId.startsWith("/")) return `${cleanOrigin}${imageId}`;
  }
  return `${cleanOrigin}/api/v1/public/media/${encodeURIComponent(imageId)}`;
}

function Seo({
  title,
  description,
  imageId,
  type = "website",
  jsonLd,
  noIndex = false,
}) {
  const settings = usePublicSettings();
  const location = useLocation();
  const siteTitle = settings?.siteTitle || SITE_NAME;
  let fullTitle =
    title ||
    sanitizeSiteCopy(settings?.defaultSeoTitle, DEFAULT_SEO_TITLE);
  if (title && !title.includes("|") && !title.includes(SITE_NAME)) {
    fullTitle = `${title} | ${siteTitle}`;
  }
  const metaDescription = sanitizeSiteCopy(
    description || settings?.defaultSeoDescription || settings?.siteDescription,
    SITE_DESCRIPTION,
  );
  const origin = (siteOrigin(settings) || DEFAULT_SITE_URL).replace(/\/$/, "");
  const canonical = origin
    ? `${origin}${location.pathname === "/" ? "/" : location.pathname}`
    : undefined;
  const image = resolveSeoImageUrl(imageId || "/profile.jpg", origin);
  const structuredData = Array.isArray(jsonLd)
    ? jsonLd
    : jsonLd
      ? [jsonLd]
      : [];

  return (
    <Helmet prioritizeSeoTags>
      <title>{fullTitle}</title>
      <meta name="description" content={metaDescription} />
      <meta
        name="robots"
        content={noIndex ? "noindex, follow" : "index, follow"}
      />
      {canonical && <link rel="canonical" href={canonical} />}
      <meta property="og:type" content={type} />
      <meta property="og:site_name" content={siteTitle} />
      <meta property="og:locale" content="en_IN" />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={metaDescription} />
      {canonical && <meta property="og:url" content={canonical} />}
      {image && <meta property="og:image" content={image} />}
      {image && <meta property="og:image:alt" content={fullTitle} />}
      <meta
        name="twitter:card"
        content={image ? "summary_large_image" : "summary"}
      />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={metaDescription} />
      {image && <meta name="twitter:image" content={image} />}
      {image && <meta name="twitter:image:alt" content={fullTitle} />}
      {structuredData.map((entry, index) => (
        <script
          key={`${entry["@type"] || "schema"}-${index}`}
          type="application/ld+json"
        >
          {safeJson(entry)}
        </script>
      ))}
    </Helmet>
  );
}

function professionalServiceSchema(settings, profile) {
  const origin = (siteOrigin(settings) || DEFAULT_SITE_URL).replace(/\/$/, "");
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: `${profile?.fullName || SITE_NAME} — Full Stack Java & React Development`,
    description: SITE_DESCRIPTION,
    url: origin,
    image: resolveSeoImageUrl(profile?.profileImageId || "/profile.jpg", origin),
    areaServed: ["India", "Worldwide"],
    address: {
      "@type": "PostalAddress",
      addressLocality: "Pune",
      addressRegion: "Maharashtra",
      addressCountry: "IN",
    },
  };
}

function websiteSchema(settings) {
  const origin = (siteOrigin(settings) || DEFAULT_SITE_URL).replace(/\/$/, "");
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Eknath Changade Portfolio",
    url: origin,
  };
}

function breadcrumbSchema(crumbs, settings) {
  if (!crumbs || !crumbs.length) return null;
  const origin = (siteOrigin(settings) || DEFAULT_SITE_URL).replace(/\/$/, "");
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: crumb.path.startsWith("http")
        ? crumb.path
        : `${origin}${crumb.path}`,
    })),
  };
}

function PageHeading({ title, description, align = "left" }) {
  return (
    <div
      className={`max-w-3xl ${align === "center" ? "mx-auto text-center" : ""}`}
    >
      <h1 className="text-[32px] font-medium leading-[1.12] tracking-tight text-[var(--color-ink)] lg:text-[48px] lg:leading-[1.08]">
        {title}
      </h1>
      {description && (
        <p className="mt-4 max-w-2xl text-base leading-7 text-[var(--color-muted)] sm:text-lg">
          {description}
        </p>
      )}
    </div>
  );
}

function SectionHeading({
  title,
  description,
  linkTo,
  linkLabel,
  headingClassName = "text-[30px] font-medium leading-tight tracking-tight text-[var(--color-ink)]",
  linkClassName = "text-base",
}) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        <h2 className={headingClassName}>
          {title}
        </h2>
        {description && (
          <p className="mt-2 text-base leading-7 text-[var(--color-muted)]">
            {description}
          </p>
        )}
      </div>
      {linkTo && (
        <Link
          to={linkTo}
          className={`inline-flex shrink-0 items-center gap-1.5 font-medium text-[var(--color-accent)] transition-colors motion-reduce:transition-none hover:text-[var(--color-ink)] ${linkClassName}`}
        >
          {linkLabel || "View all"}
          <ArrowRight size={15} />
        </Link>
      )}
    </div>
  );
}

function PageShell({
  children,
  className = "",
  maxWidthClass = "max-w-7xl",
}) {
  return (
    <main
      className={`mx-auto w-full ${maxWidthClass} px-5 pb-20 pt-12 sm:px-8 sm:pt-16 lg:pb-24 ${className}`}
    >
      {children}
    </main>
  );
}

function QueryState({ query, label = "content" }) {
  if (query.isPending)
    return (
      <div className="grid gap-3" aria-label={`Loading ${label}`}>
        <Skeleton className="h-40 w-full rounded-[var(--radius-card)]" />
        <Skeleton className="h-5 w-1/2" />
        <Skeleton className="h-4 w-3/4" />
      </div>
    );
  if (query.isError)
    return (
      <EmptyState
        title={`${label[0].toUpperCase()}${label.slice(1)} unavailable`}
        description="Please try again in a little while."
      />
    );
  return null;
}

function HtmlContent({ html, className = "" }) {
  // Fix: sanitize CMS/API HTML before rendering to block stored XSS attacks.
  const safeHtml = useMemo(() => sanitizeHtml(html), [html]);
  return safeHtml ? (
    <div
      className={`rich-content ${className}`}
      dangerouslySetInnerHTML={{ __html: safeHtml }}
    />
  ) : (
    <p className="text-sm leading-7 text-[var(--color-muted)]">
      More details will be added soon.
    </p>
  );
}

function MediaImage({
  id,
  alt,
  className = "",
  priority = false,
  width,
  height,
}) {
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setFailed(false);
  }, [id]);

  if (!id || failed) {
    return (
      <div
        className={`grid place-items-center border border-[var(--color-rule)] bg-[var(--color-paper-3)] text-[var(--color-muted)] ${className}`}
        aria-hidden="true"
      >
        <Code2 size={24} />
      </div>
    );
  }
  const resolvedSrc = publicMediaUrl(id);
  const imgProps = {
    src: resolvedSrc,
    alt: alt || "Eknath Changade, Full Stack Java Developer",
    width,
    height,
    loading: priority ? "eager" : "lazy",
    decoding: "async",
    fetchPriority: priority ? "high" : "auto",
    onError: () => setFailed(true),
    className: `object-cover ${className}`,
  };
  if (id === "/profile.jpg") {
    return (
      <picture className="contents">
        <source srcSet="/profile.avif" type="image/avif" />
        <source srcSet="/profile.webp" type="image/webp" />
        <img {...imgProps} />
      </picture>
    );
  }
  return <img {...imgProps} />;
}

function formatDate(value) {
  if (!value) return "";
  return new Intl.DateTimeFormat(undefined, {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}

function dedupeSkills(rawList, maxCount = null) {
  const source =
    Array.isArray(rawList) && rawList.length > 0
      ? rawList.map((item) => item?.name).filter(Boolean)
      : ["Java", "Spring Boot", "React.js", "JavaScript (ES6+)", "MySQL", "MongoDB", "Git", "REST APIs", "HTML5", "CSS3"];

  const canonical = (name) => {
    const trimmed = name.trim().replace(/\s+/g, " ");
    const lower = trimmed.toLowerCase();
    if (lower === "core java" || lower === "advanced java") return "Java";
    if (lower === "sql" || lower === "my sql" || lower === "mysql") return "MySQL";
    if (lower === "github") return "Git";
    return trimmed;
  };

  // Prioritize diverse core skills so the 4x2 card doesn't repeat 3 Spring icons.
  const priorityOrder = [
    "java",
    "spring boot",
    "react.js",
    "javascript (es6+)",
    "mysql",
    "mongodb",
    "git",
    "rest apis",
  ];

  const seen = new Set();
  const unique = [];
  for (const raw of source) {
    const label = canonical(raw);
    const key = label.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(label);
    }
  }
  unique.sort((a, b) => {
    const ai = priorityOrder.indexOf(a.toLowerCase());
    const bi = priorityOrder.indexOf(b.toLowerCase());
    if (ai === -1 && bi === -1) return 0;
    if (ai === -1) return 1;
    if (bi === -1) return -1;
    return ai - bi;
  });
  return typeof maxCount === "number" ? unique.slice(0, maxCount) : unique;
}

function socialSchema(profile, settings) {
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
    email: profile?.email || settings?.contactEmail || undefined,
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

function getServiceMeta(service) {
  const text =
    `${service?.slug || ""} ${service?.title || ""} ${service?.shortDescription || ""}`.toLowerCase();
  if (
    text.includes("backend") ||
    text.includes("java") ||
    text.includes("spring") ||
    text.includes("api") ||
    text.includes("microservice")
  ) {
    return {
      category: "Backend & APIs",
      icon: Server,
      badgeColor:
        "border-[var(--color-rule-2)] bg-[var(--color-paper-3)] text-[var(--color-cool)]",
      iconBg:
        "border-[var(--color-rule-2)] bg-[var(--color-paper-3)] text-[var(--color-cool)]",
      capabilities: [
        "Connect your website, app, or payment tools reliably",
        "Safe customer logins and staff permissions",
        "Organized database that grows with your business",
      ],
    };
  }
  if (
    text.includes("react") ||
    text.includes("frontend") ||
    text.includes("ui") ||
    text.includes("client")
  ) {
    return {
      category: "React Websites",
      icon: Globe,
      badgeColor:
        "border-[var(--color-rule-2)] bg-[var(--color-paper-3)] text-[var(--color-accent)]",
      iconBg:
        "border-[var(--color-rule-2)] bg-[var(--color-paper-3)] text-[var(--color-accent)]",
      capabilities: [
        "Fast, mobile-friendly pages that turn visitors into inquiries",
        "Clear layout that makes it easy for customers to contact you",
        "Simple forms with helpful validation messages",
      ],
    };
  }
  return {
    category: "Web Apps & Admin Panels",
    icon: Layers,
    badgeColor:
      "border-[var(--color-rule-2)] bg-[var(--color-paper-3)] text-[var(--color-ok)]",
    iconBg:
      "border-[var(--color-rule-2)] bg-[var(--color-paper-3)] text-[var(--color-ok)]",
    capabilities: [
      "Complete website plus a simple admin dashboard",
      "Booking, order, and customer tracking in one place",
      "Live launch setup and straightforward handover",
    ],
  };
}

const SERVICE_CARD_ACCENTS = [
  {
    iconWrap: "bg-[linear-gradient(135deg,#000000_0%,#333333_100%)] text-white shadow-[0_10px_22px_-10px_rgba(0,0,0,0.45)]",
    topBar: "from-black via-[#525252] to-transparent",
    hoverBorder: "hover:border-black/45",
    linkText: "text-[#404040] group-hover:text-black",
    // Fix: white dot was invisible on white service cards.
    dot: "bg-black",
  },
  {
    iconWrap: "bg-[linear-gradient(135deg,#171717_0%,#404040_100%)] text-white shadow-[0_10px_22px_-10px_rgba(0,0,0,0.4)]",
    topBar: "from-black/70 via-black/20 to-transparent",
    hoverBorder: "hover:border-black/40",
    linkText: "text-[#404040] group-hover:text-black",
    dot: "bg-[#404040]",
  },
  {
    iconWrap: "bg-[linear-gradient(135deg,#262626_0%,#525252_100%)] text-white shadow-[0_10px_22px_-10px_rgba(0,0,0,0.4)]",
    topBar: "from-black/70 via-black/20 to-transparent",
    hoverBorder: "hover:border-black/40",
    linkText: "text-[#1f1f1f] group-hover:text-black",
    dot: "bg-[#525252]",
  },
  {
    iconWrap: "bg-[linear-gradient(135deg,#111111_0%,#525252_100%)] text-white shadow-[0_10px_22px_-10px_rgba(0,0,0,0.4)]",
    topBar: "from-black/55 via-black/15 to-transparent",
    hoverBorder: "hover:border-black/40",
    linkText: "text-[#1f1f1f] group-hover:text-black",
    dot: "bg-[#525252]",
  },
];

function ServiceCard({ service, index = 0 }) {
  const meta = getServiceMeta(service);
  const IconComponent = getServiceIcon(service);
  const accent = SERVICE_CARD_ACCENTS[index % SERVICE_CARD_ACCENTS.length];
  const bullets = (
    Array.isArray(service?.includes) && service.includes.length > 0
      ? service.includes
      : meta.capabilities
  ).slice(0, 3);

  return (
    <TiltCard>
      <Link
        to={`/services/${service.slug}`}
        className={`group relative flex h-full flex-col overflow-hidden rounded-2xl border border-black/12 bg-white p-5 shadow-[0_14px_32px_-18px_rgba(0,0,0,0.12)] transition-all duration-300 motion-reduce:transition-none hover:-translate-y-1 hover:bg-[#ededed] ${accent.hoverBorder} focus-visible:outline-2 focus-visible:outline-black`}
      >
        {/* Subtle top gradient highlight */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r opacity-60 transition-opacity duration-300 group-hover:opacity-100 ${accent.topBar}`}
        />

        {service.coverMediaId && (
          <div className="mb-3.5 aspect-[16/9] overflow-hidden rounded-xl border border-black/12">
            <MediaImage
              id={service.coverMediaId}
              alt={service.title}
              className="size-full object-cover transition-transform duration-500 motion-reduce:transition-none group-hover:scale-[1.03]"
            />
          </div>
        )}

        <div className="flex items-start justify-between gap-3">
          <span
            className={`grid size-10 shrink-0 place-items-center rounded-xl transition-transform duration-300 motion-reduce:transition-none group-hover:scale-105 ${accent.iconWrap}`}
          >
            <IconComponent size={19} aria-hidden="true" />
          </span>
          <span className="font-mono text-xs font-medium text-[#666666]">
            0{index + 1}
          </span>
        </div>

        <h3 className="mt-4 text-base font-semibold leading-snug tracking-tight text-black">
          {service.title}
        </h3>
        <p className="mt-1.5 text-sm leading-5 text-[#525252]">
          {service.shortDescription}
        </p>

        <ul className="mt-3.5 flex-1 space-y-1.5 text-xs text-[#404040]">
          {bullets.map((item, idx) => (
            <li key={idx} className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className={`size-1.5 shrink-0 rounded-full ${accent.dot}`}
              />
              <span className="leading-snug">{item}</span>
            </li>
          ))}
        </ul>

        <div className="mt-4 flex items-center justify-between pt-2">
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-medium transition-colors motion-reduce:transition-none ${accent.linkText}`}
          >
            View details
            <ArrowRight
              size={14}
              aria-hidden="true"
              className="transition-transform duration-200 motion-reduce:transition-none group-hover:translate-x-1"
            />
          </span>
        </div>
      </Link>
    </TiltCard>
  );
}

function ProjectCard({ project }) {
  const isGithub =
    project.projectUrl && project.projectUrl.includes("github.com");
  const isDemo = isDemoProject(project);

  return (
    <TiltCard>
      <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-black/12 bg-white shadow-[0_16px_38px_-18px_rgba(0,0,0,0.12)] transition-all duration-300 motion-reduce:transition-none hover:-translate-y-1 hover:border-black/45 hover:bg-[#ededed]">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-black/80 via-black/25 to-transparent opacity-60 transition-opacity duration-300 group-hover:opacity-100"
        />
        {project.coverMediaId && (
          <div className="relative aspect-[16/10] overflow-hidden border-b border-black/12 bg-[#f6f6f6]">
            <MediaImage
              id={project.coverMediaId}
              alt={project.title}
              className="size-full object-cover transition-transform duration-500 ease-out motion-reduce:transition-none group-hover:scale-[1.04]"
            />
          </div>
        )}
        <div className="flex flex-1 flex-col p-6">
          {(project.projectType || isDemo) && (
            <div className="mb-3.5 flex flex-wrap gap-2">
              {project.projectType && (
                <span className="rounded-full border border-black/15 bg-[#ebebeb] px-3 py-0.5 text-xs font-medium text-[#404040]">
                  {project.projectType}
                </span>
              )}
              {isDemo && (
                <span className="rounded-full border border-black/30 bg-black/5 px-3 py-0.5 text-xs font-medium text-[#1f1f1f]">
                  Demo / Concept
                </span>
              )}
            </div>
          )}
          <div className="flex items-start justify-between gap-3">
            <Link
              to={`/portfolio/${project.slug}`}
              className="transition-colors motion-reduce:transition-none group-hover:text-[#1f1f1f]"
            >
              <h3 className="text-lg font-semibold leading-snug tracking-tight text-black transition-colors motion-reduce:transition-none group-hover:text-black">
                {project.title}
              </h3>
            </Link>
            <Link
              to={`/portfolio/${project.slug}`}
              aria-label={`View case study for ${project.title}`}
              className="grid size-8 shrink-0 place-items-center rounded-full border border-black/15 bg-[#f2f2f2] text-[#525252] transition-colors motion-reduce:transition-none hover:border-black/45 hover:text-black"
            >
              <ArrowUpRight size={15} />
            </Link>
          </div>
          <p className="mt-2.5 line-clamp-2 flex-1 text-sm leading-6 text-[#525252]">
            {project.shortDescription}
          </p>
          {project.technologies?.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {project.technologies.slice(0, 4).map((technology) => (
                <span
                  key={technology.id}
                  className="rounded-lg border border-black/12 bg-[#f2f2f2] px-2.5 py-0.5 font-mono text-xs text-[#404040]"
                >
                  {technology.name}
                </span>
              ))}
            </div>
          )}
          <div className="mt-5 flex items-center justify-between pt-3">
            <Link
              to={`/portfolio/${project.slug}`}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#404040] transition-colors motion-reduce:transition-none hover:text-black"
            >
              Case study{" "}
              <ArrowRight
                size={14}
                className="transition-transform duration-200 motion-reduce:transition-none group-hover:translate-x-1"
              />
            </Link>
            {project.projectUrl && (
              <a
                href={project.projectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#525252] transition-colors motion-reduce:transition-none hover:text-black"
              >
                {isGithub ? (
                  <>
                    <GithubIcon className="size-3.5" /> Source code
                  </>
                ) : (
                  <>
                    <ExternalLink size={13} /> Live demo
                  </>
                )}
              </a>
            )}
          </div>
        </div>
      </article>
    </TiltCard>
  );
}

function PostCard({ post }) {
  const excerpt = useMemo(() => {
    const raw = (post.excerpt || "").trim();
    if (
      raw.startsWith("/blog/") ||
      raw.startsWith("http://") ||
      raw.startsWith("https://")
    ) {
      return "";
    }
    return raw;
  }, [post.excerpt]);

  return (
    <TiltCard>
      {/* Fix: upgraded PostCard to the unified #111111 glass style and hide cover container when missing. */}
      <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-black/12 bg-white shadow-[0_16px_38px_-18px_rgba(0,0,0,0.12)] transition-all duration-300 motion-reduce:transition-none hover:-translate-y-1 hover:border-black/45 hover:bg-[#ededed]">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-black/80 via-black/25 to-transparent opacity-60 transition-opacity duration-300 group-hover:opacity-100"
        />
        {post.coverMediaId && (
          <Link
            to={`/blog/${post.slug}`}
            className="block aspect-[1.65/1] overflow-hidden border-b border-black/12 bg-[#f6f6f6]"
          >
            <MediaImage
              id={post.coverMediaId}
              alt={post.title}
              className="size-full object-cover transition-transform duration-500 motion-reduce:transition-none group-hover:scale-[1.03]"
            />
          </Link>
        )}
        <div className="flex flex-1 flex-col p-6">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#525252]">
            <span>{formatDate(post.publishedAt)}</span>
            <span className="text-black/30">/</span>
            <span className="inline-flex items-center gap-1">
              <Clock3 size={12} />
              <span className="font-mono">
                {Math.max(
                  1,
                  Math.ceil(
                    (post.contentHtml
                      ?.replace(/<[^>]+>/g, " ")
                      .split(/\s+/)
                      .filter(Boolean).length || 1) / 220,
                  ),
                )}
              </span>{" "}
              min read
            </span>
          </div>
          {post.categories?.[0] && (
            <Link
              to={`/blog/category/${post.categories[0].slug}`}
              className="mt-3 w-fit rounded-full border border-black/25 bg-black/5 px-3 py-0.5 text-xs font-medium text-[#1f1f1f] transition-colors motion-reduce:transition-none hover:text-black"
            >
              {post.categories[0].name}
            </Link>
          )}
          <Link to={`/blog/${post.slug}`} className="mt-2.5">
            <h3 className="text-lg font-semibold leading-snug text-black transition-colors motion-reduce:transition-none group-hover:text-black">
              {post.title}
            </h3>
          </Link>
          {excerpt && (
            <p className="mt-2 line-clamp-3 flex-1 text-sm leading-6 text-[#525252]">
              {excerpt}
            </p>
          )}
          <Link
            to={`/blog/${post.slug}`}
            className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-[#404040] transition-colors motion-reduce:transition-none hover:text-black"
          >
            Read article <ArrowRight size={14} />
          </Link>
        </div>
      </article>
    </TiltCard>
  );
}

const SHOW_REVIEWS = false;

function WhatsAppBadgeIcon({ className = "size-4" }) {
  return (
    <svg
      className={`${className} fill-current`}
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.97.58 3.88 1.68 5.51L2 22l4.73-1.74c1.57.97 3.38 1.48 5.31 1.48 5.46 0 9.91-4.45 9.91-9.91 0-5.46-4.45-9.83-9.91-9.83zm0 18.06c-1.74 0-3.41-.48-4.88-1.39l-.35-.21-3.62 1.33 1.35-3.51-.23-.37a8.03 8.03 0 0 1-1.25-4.2c0-4.46 3.63-8.09 8.09-8.09 4.46 0 8.09 3.63 8.09 8.09 0 4.46-3.63 8.09-8.09 8.09zm4.44-6.07c-.24-.12-1.44-.71-1.66-.79-.22-.09-.39-.12-.55.12-.17.24-.64.79-.79.95-.14.17-.29.19-.53.07-.25-.12-1.04-.38-1.99-1.22-.73-.65-1.23-1.46-1.37-1.7-.15-.24-.02-.37.1-.49.11-.11.25-.29.37-.43.12-.15.17-.25.25-.42.09-.17.04-.32-.02-.44-.07-.12-.56-1.34-.76-1.84-.2-.49-.4-.42-.55-.43l-.47-.01c-.16 0-.43.06-.65.3-.23.24-.87.85-.87 2.08s.89 2.41 1.02 2.58c.12.17 1.75 2.67 4.24 3.75.59.26 1.05.41 1.41.53.6.19 1.14.16 1.57.1.48-.07 1.48-.6 1.69-1.19.21-.58.21-1.08.15-1.19-.07-.11-.23-.17-.47-.29z" />
    </svg>
  );
}

export function HomePage() {
  const { settings, profile } = useOutletContext() || {};
  const services = usePublicQuery("services", "/public/services");
  const projects = usePublicQuery("portfolio", "/public/portfolio");
  const technologies = usePublicQuery("technologies", "/public/technologies");
  const testimonials = usePublicQuery("testimonials", "/public/testimonials");
  const [showAllSkills, setShowAllSkills] = useState(false);
  const serviceItems =
    Array.isArray(services.data) && services.data.length > 0
      ? services.data
      : SERVICE_CATALOG;
  const projectItems = (projects.data || []).slice(0, 3);
  const topSkills = useMemo(
    () => dedupeSkills(technologies.data?.length ? technologies.data : profile?.skills, null),
    [technologies.data, profile?.skills],
  );
  const visibleSkills = showAllSkills ? topSkills : topSkills.slice(0, 8);
  const heroLeftTiles = ["Java", "Spring Boot", "React"];
  const heroRightTiles = ["MySQL", "Git", "MongoDB"];
  const person = socialSchema(profile, settings);
  const site = websiteSchema(settings);
  const profService = professionalServiceSchema(settings, profile);
  const serviceSchema = (services.data || []).slice(0, 12).map((service) => ({
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title,
    description: service.shortDescription,
    url: `${siteOrigin(settings).replace(/\/$/, "")}/services/${service.slug}`,
    provider: {
      "@type": "Person",
      name: profile?.fullName || SITE_NAME,
    },
  }));
  const validTestimonials = (testimonials.data || []).filter((item) => {
    const name = (item.clientName || "").toLowerCase();
    const company = (item.company || "").toLowerCase();
    return !name.includes("rahul") && !company.includes("demo tech");
  });
  const whatsappUrl = resolveWhatsAppUrl(profile);
  const photoId = profile?.profileImageId || "/profile.jpg";

  return (
    <>
      <Seo
        title={DEFAULT_SEO_TITLE}
        description={SITE_DESCRIPTION}
        imageId={profile?.profileImageId}
        jsonLd={[person, site, profService, ...serviceSchema].filter(Boolean)}
      />
      <main>
        {/* Hero */}
        <section className="relative isolate overflow-hidden border-b border-[var(--color-rule)] bg-white">
          <div className="pointer-events-none absolute -right-24 top-0 h-[560px] w-[560px] rounded-full bg-[radial-gradient(circle,rgba(0,0,0,0.06)_0%,rgba(255,255,255,0)_70%)]" />
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 pb-10 pt-14 sm:px-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-10 lg:pb-0 lg:pt-16">
            <section className="flex flex-col justify-center lg:pb-16">
              <div className="mb-6 inline-flex w-fit items-center gap-2.5 rounded-full border border-black/18 bg-white/95 px-4 py-1.5 text-sm font-medium text-[#1f1f1f]">
                <span className="size-2.5 rounded-full bg-[#16a34a] shadow-[0_0_8px_rgba(22,163,74,0.45)]" />
                {SITE_TAGLINE}
              </div>
              <h1 className="text-[32px] font-bold leading-[1.12] tracking-tight text-black sm:text-[42px] lg:text-[48px] lg:leading-[1.08]">
                Websites and web apps that make your business{" "}
                <span className="public-gradient-text">easier to run.</span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-[#404040] sm:text-lg">
                I build business websites, admin panels and booking or ordering systems for small businesses and startups.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <PublicButton
                  as={Link}
                  to="/quote"
                  size="lg"
                  onClick={() => trackConversionEvent("CTA_CLICK", { label: "hero_quote" })}
                >
                  Get a free quote <ArrowUpRight size={18} aria-hidden="true" />
                </PublicButton>
                <PublicButton
                  as={Link}
                  to="/portfolio"
                  variant="secondary"
                  size="lg"
                  onClick={() => trackConversionEvent("CTA_CLICK", { label: "hero_view_work" })}
                >
                  View My Work <ArrowRight size={17} aria-hidden="true" />
                </PublicButton>
                <PublicButton
                  as="a"
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="secondary"
                  size="lg"
                  onClick={() => trackConversionEvent("WHATSAPP_CLICK", { label: "hero_whatsapp" })}
                >
                  <WhatsAppBadgeIcon className="size-5 text-[#16a34a]" /> WhatsApp me
                </PublicButton>
              </div>
            </section>

            {/* Portrait + glowing blob + flanking floating tech tiles */}
            <div className="relative mx-auto flex min-h-[380px] w-full max-w-[540px] items-end justify-center sm:min-h-[450px] lg:min-h-[500px]">
              {/* Dot-matrix accents */}
              <div
                aria-hidden="true"
                className="hero-dot-grid pointer-events-none absolute right-2 top-6 hidden h-24 w-28 opacity-55 sm:block"
              />
              <div
                aria-hidden="true"
                className="hero-dot-grid pointer-events-none absolute bottom-10 right-6 hidden h-24 w-28 opacity-45 sm:block"
              />
              {/* Glowing organic blob */}
              <div
                aria-hidden="true"
                className="hero-blob-glow pointer-events-none absolute bottom-4 left-1/2 h-[min(370px,95vw)] w-[min(370px,95vw)] -translate-x-1/2 rounded-full blur-2xl sm:h-[430px] sm:w-[430px]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-12 left-1/2 h-[290px] w-[260px] -translate-x-1/2 rounded-[42%_58%_54%_46%/44%_46%_54%_56%] bg-[linear-gradient(155deg,#ffffff_0%,#737373_60%,#262626_100%)] opacity-85 sm:h-[340px] sm:w-[300px]"
              />

              {/* Fix: narrowed floating tiles and portrait slightly on sm/md (640-1024px) so tiles do not overlap shoulders. */}
              {/* Left floating tech tiles */}
              <div className="pointer-events-none absolute left-0 top-10 z-20 hidden flex-col gap-4 sm:flex lg:-left-2 lg:top-12 lg:gap-5">
                {heroLeftTiles.map((label, idx) => (
                  <div
                    key={label}
                    className={`flex w-[76px] flex-col items-center gap-1.5 rounded-2xl border border-black/15 bg-white/95 p-2.5 shadow-[0_14px_34px_-12px_rgba(0,0,0,0.12)] backdrop-blur-md lg:w-[88px] lg:p-3 ${
                      idx === 1 ? "lg:ml-4 hero-tile-float-alt" : idx === 2 ? "lg:ml-2 hero-tile-float" : "hero-tile-float"
                    }`}
                  >
                    <TechIcon name={label} className="size-7 lg:size-8" />
                    <span className="text-[11px] font-medium text-[#111111] lg:text-xs">{label}</span>
                  </div>
                ))}
              </div>

              {/* Right floating tech tiles */}
              <div className="pointer-events-none absolute right-0 top-14 z-20 hidden flex-col gap-4 sm:flex lg:-right-2 lg:top-16 lg:gap-5">
                {heroRightTiles.map((label, idx) => (
                  <div
                    key={label}
                    className={`flex w-[76px] flex-col items-center gap-1.5 rounded-2xl border border-black/15 bg-white/95 p-2.5 shadow-[0_14px_34px_-12px_rgba(0,0,0,0.12)] backdrop-blur-md lg:w-[88px] lg:p-3 ${
                      idx === 1 ? "lg:mr-1 hero-tile-float" : "hero-tile-float-alt"
                    }`}
                  >
                    <TechIcon name={label} className="size-7 lg:size-8" />
                    <span className="text-[11px] font-medium text-[#111111] lg:text-xs">{label}</span>
                  </div>
                ))}
              </div>

              {/* Open portrait */}
              <div className="relative z-10 flex w-full max-w-[290px] items-end justify-center sm:max-w-[300px] lg:max-w-[350px]">
                <MediaImage
                  id={photoId}
                  alt="Eknath Changade, freelance Java and React developer in Pune"
                  priority
                  className="hero-photo-mask aspect-[4/4.6] w-full rounded-t-[160px] object-cover object-top"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Band 2: My Skills card + About Me + 3 truthful highlights */}
        <section className="border-b border-[var(--color-rule)] bg-[#f6f6f6]">
          <div className="mx-auto grid max-w-7xl gap-8 px-5 py-16 sm:px-8 lg:grid-cols-[1.08fr_1.08fr_0.72fr] lg:items-center lg:gap-10 lg:py-20">
            {/* My Skills card */}
            <ScrollReveal>
              <div className="rounded-2xl border border-black/15 bg-white p-6 shadow-[0_18px_45px_-20px_rgba(0,0,0,0.12)] sm:p-7">
                <div className="flex items-center gap-3.5">
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[#f0f0f0] text-[#1f1f1f] ring-1 ring-black/18">
                    <Code2 size={20} aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="text-2xl font-semibold tracking-tight text-black">
                      My Skills
                    </h2>
                    <p className="text-sm text-[#525252]">
                      Technologies I Work With
                    </p>
                  </div>
                </div>
                <QueryState query={technologies} label="skills" />
                <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {visibleSkills.map((skill) => (
                    <div
                      key={skill}
                      className="flex flex-col items-center justify-center gap-2 rounded-xl border border-black/12 bg-[#f2f2f2] px-2 py-3.5 text-center transition-colors motion-reduce:transition-none hover:border-black/40 hover:bg-[#e5e5e5]"
                    >
                      <TechIcon name={skill} className="size-7" />
                      <span className="text-xs font-medium leading-tight text-[#111111]">
                        {skill.replace(" (ES6+)", "")}
                      </span>
                    </div>
                  ))}
                </div>
                {topSkills.length > 8 && (
                  <div className="mt-6 flex justify-center">
                    <PublicButton
                      type="button"
                      size="sm"
                      aria-expanded={showAllSkills}
                      onClick={() => setShowAllSkills((open) => !open)}
                    >
                      {showAllSkills ? "Show Fewer Skills" : "View All Skills"}{" "}
                      <ArrowRight size={15} aria-hidden="true" />
                    </PublicButton>
                  </div>
                )}
              </div>
            </ScrollReveal>

            {/* About Me column */}
            <ScrollReveal delayMs={80}>
              <div className="lg:px-2">
                <div className="flex items-center gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[linear-gradient(135deg,#000000_0%,#333333_100%)] text-white shadow-[0_8px_20px_-8px_rgba(0,0,0,0.4)]">
                    <User size={19} aria-hidden="true" />
                  </span>
                  <h2 className="text-[28px] font-semibold leading-tight text-black">
                    About Me
                  </h2>
                </div>
                <p className="mt-4 text-base leading-7 text-[#404040]">
                  I studied Information Technology and trained in Full Stack Java. I enjoy turning messy, manual work into simple screens that people can actually use.
                </p>
                <ul className="mt-5 space-y-2.5 text-base text-[#1f1f1f]">
                  <li className="flex items-center gap-2.5">
                    <Check size={18} className="shrink-0 text-[#16a34a]" aria-hidden="true" />
                    <span>Full Stack Java &amp; React Developer</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check size={18} className="shrink-0 text-[#16a34a]" aria-hidden="true" />
                    <span>Available for Freelance Projects</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check size={18} className="shrink-0 text-[#16a34a]" aria-hidden="true" />
                    <span>Direct Contact &amp; Clear Scope</span>
                  </li>
                </ul>
                <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
                  <Link
                    to="/about"
                    className="inline-flex items-center gap-1.5 text-base font-medium text-[#404040] transition-colors motion-reduce:transition-none hover:text-black"
                  >
                    More about me <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                  <span
                    className="select-none text-2xl italic tracking-wide text-[#404040]"
                    style={{ fontFamily: "'Segoe Script', 'Brush Script MT', Georgia, serif" }}
                    aria-hidden="true"
                  >
                    {SITE_NAME}
                  </span>
                </div>
              </div>
            </ScrollReveal>

            {/* Right highlight column (truthful non-numeric points) */}
            <ScrollReveal delayMs={140}>
              <div className="flex flex-col gap-6 border-t border-[var(--color-rule)] pt-7 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                <div className="flex items-center gap-4">
                  <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-[#f2f2f2] text-black ring-1 ring-black/15">
                    <MessageCircle size={22} aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-lg font-semibold text-black">Direct</p>
                    <p className="text-sm text-[#525252]">Talk to your developer</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-[#f2f2f2] text-black ring-1 ring-black/15">
                    <ClipboardCheck size={22} aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-lg font-semibold text-black">Clear</p>
                    <p className="text-sm text-[#525252]">Scope &amp; price upfront</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-[#f2f2f2] text-black ring-1 ring-black/15">
                    <Eye size={22} aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-lg font-semibold text-black">Visible</p>
                    <p className="text-sm text-[#525252]">Working demos on the way</p>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* Band 3: My Services */}
        <section
          id="services-preview"
          className="scroll-mt-24 border-b border-[var(--color-rule)] bg-white"
        >
          <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
            <ScrollReveal>
              <div className="mb-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[linear-gradient(135deg,#000000_0%,#333333_100%)] text-white shadow-[0_10px_24px_-8px_rgba(0,0,0,0.4)]">
                    <LayoutGrid size={22} aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="text-[28px] font-semibold leading-tight tracking-tight text-black sm:text-[32px]">
                      My Services
                    </h2>
                    <p className="mt-0.5 text-base text-[#525252]">
                      What I Offer
                    </p>
                  </div>
                </div>
                <PublicButton
                  as={Link}
                  to="/services"
                  variant="secondary"
                  size="sm"
                  className="w-fit bg-transparent"
                >
                  View All Services <ArrowRight size={16} aria-hidden="true" />
                </PublicButton>
              </div>
            </ScrollReveal>
            <QueryState query={services} label="services" />
            {!services.isPending &&
              !services.isError &&
              (serviceItems.length ? (
                <div className="grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {serviceItems.map((service, index) => (
                    <ScrollReveal key={service.id} delayMs={index * 55} className="h-full">
                      <ServiceCard service={service} index={index} />
                    </ScrollReveal>
                  ))}
                </div>
              ) : (
                <EmptyState
                  title="Services are being prepared"
                  description="Please check back soon."
                />
              ))}
          </div>
        </section>

        {/* 3 Projects (hide section when there are none) */}
        {(projects.isPending || projectItems.length > 0) && (
          <section className="scroll-mt-24 border-b border-[var(--color-rule)] bg-[#f6f6f6]">
            <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
              <ScrollReveal>
                <PublicSectionHeading
                  eyebrow="Selected work"
                  title="Recent projects"
                  description="Web applications and demo projects I have built."
                  linkTo="/portfolio"
                  linkLabel="See all projects"
                />
              </ScrollReveal>
              <QueryState query={projects} label="projects" />
              {!projects.isPending && !projects.isError && projectItems.length > 0 && (
                <div className="grid items-stretch gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {projectItems.map((project, index) => (
                    <ScrollReveal key={project.id} delayMs={index * 60} className="h-full">
                      <ProjectCard project={project} />
                    </ScrollReveal>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {SHOW_REVIEWS && validTestimonials.length > 0 && (
          <section className="border-b border-[var(--color-rule)] bg-[#f4f4f4]">
            <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
              <PublicSectionHeading title="Words from collaborators and teams." />
              <div className="grid items-stretch gap-6 md:grid-cols-2">
                {validTestimonials
                  .filter((item) => item.featured)
                  .slice(0, 2)
                  .map((item) => (
                    <PublicCard key={item.id} as="figure" className="flex h-full flex-col p-7">
                      <Quote size={20} className="text-[#404040]" />
                      <blockquote className="mt-4 flex-1 text-base leading-7 text-[#404040]">
                        <HtmlContent html={item.quoteHtml} />
                      </blockquote>
                      <figcaption className="mt-5 border-t border-[var(--color-rule)] pt-4 text-base">
                        <span className="font-medium text-black">{item.clientName}</span>
                      </figcaption>
                    </PublicCard>
                  ))}
              </div>
            </div>
          </section>
        )}

        {/* Professional Experience & Process (Verified) */}
        <section className="border-b border-[var(--color-rule)] bg-white">
          <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
            <ScrollReveal>
              <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr]">
                <div>
                  <PublicSectionHeading
                    eyebrow="Career"
                    title="Professional experience"
                    description="Verified full-time engineering role and structured Full Stack Java training."
                    linkTo="/resume"
                    linkLabel="View full resume"
                  />
                  <div className="space-y-4">
                    {VERIFIED_EXPERIENCE.map((exp) => (
                      <article
                        key={exp.id}
                        className="rounded-2xl border border-black/12 bg-[#f6f6f6] p-6"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="flex items-center gap-3">
                            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[linear-gradient(135deg,#000000_0%,#333333_100%)] text-white">
                              <Briefcase size={18} aria-hidden="true" />
                            </span>
                            <div>
                              <h3 className="text-base font-semibold text-black">
                                {exp.roleTitle}
                              </h3>
                              <p className="text-sm font-medium text-[#404040]">
                                {exp.company}
                              </p>
                            </div>
                          </div>
                          <span className="rounded-full border border-black/15 bg-white px-3 py-0.5 text-xs font-medium text-[#404040]">
                            {exp.period}
                          </span>
                        </div>
                        <p className="mt-3 text-sm leading-6 text-[#525252]">
                          {exp.description}
                        </p>
                      </article>
                    ))}
                  </div>
                </div>
                <div>
                  <PublicSectionHeading
                    eyebrow="Workflow"
                    title="How we work together"
                    description="Simple milestones from first conversation to launch and handover."
                  />
                  <ol className="grid gap-3 sm:grid-cols-2">
                    {SERVICE_PROCESS_STEPS.map((step, index) => (
                      <li
                        key={step}
                        className="flex items-center gap-3 rounded-2xl border border-black/12 bg-[#f6f6f6] p-4"
                      >
                        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[linear-gradient(135deg,#000000_0%,#333333_100%)] text-xs font-semibold text-white">
                          0{index + 1}
                        </span>
                        <span className="text-sm font-semibold text-black">{step}</span>
                      </li>
                    ))}
                  </ol>
                  <div className="mt-5 grid gap-2.5">
                    {SERVICE_FAQS.slice(0, 2).map((faq) => (
                      <details
                        key={faq.question}
                        className="group rounded-xl border border-black/12 bg-white px-4 py-3"
                      >
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-medium text-black marker:content-none">
                          <span>{faq.question}</span>
                          <ChevronDown size={15} className="shrink-0 transition-transform group-open:rotate-180" />
                        </summary>
                        <p className="mt-2 border-t border-black/12 pt-2 text-sm leading-6 text-[#525252]">
                          {faq.answer}
                        </p>
                      </details>
                    ))}
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* Closing CTA banner */}
        <section className="bg-white">
          <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
            <ScrollReveal>
              <div className="relative overflow-hidden rounded-3xl border border-black/22 bg-[linear-gradient(135deg,#fafafa_0%,#f0f0f0_58%,#f7f7f7_100%)] p-8 shadow-[0_26px_60px_-26px_rgba(0,0,0,0.12)] sm:p-10 lg:p-12">
                {/* Top gradient accent bar */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-[linear-gradient(90deg,transparent_0%,#000000_35%,#737373_65%,transparent_100%)]"
                />
                {/* Soft ambient glow & subtle dots */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(0,0,0,0.06)_0%,rgba(0,0,0,0.02)_45%,transparent_72%)] blur-2xl"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-20 -left-16 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(0,0,0,0.04)_0%,transparent_70%)] blur-2xl"
                />
                <div
                  aria-hidden="true"
                  className="hero-dot-grid pointer-events-none absolute right-6 top-6 hidden h-20 w-24 opacity-30 md:block"
                />

                <div className="relative z-10 flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
                  <div className="max-w-2xl">
                    <span className="inline-flex items-center gap-2 rounded-full border border-black/15 bg-black/5 px-3.5 py-1 text-xs font-medium text-[#171717]">
                      <span className="size-2 rounded-full bg-[#16a34a] shadow-[0_0_6px_rgba(22,163,74,0.45)]" />
                      Free first conversation
                    </span>
                    <h2 className="mt-4 text-[26px] font-semibold leading-tight tracking-tight text-black sm:text-[34px]">
                      Need a business website, admin panel, or booking system?{" "}
                      <span className="public-gradient-text">Let&apos;s talk.</span>
                    </h2>
                    <p className="mt-3 max-w-xl text-base leading-7 text-[#404040]">
                      Tell me what you want to build or improve and I&apos;ll reply with a clear plan and a free quote.
                    </p>
                  </div>

                  <div className="flex w-full shrink-0 flex-col gap-3 sm:w-auto sm:flex-row lg:flex-col">
                    <PublicButton as={Link} to="/quote" size="lg">
                      Get a free quote <ArrowUpRight size={17} />
                    </PublicButton>
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-black/25 bg-white px-7 py-3 text-base font-medium text-black transition-all duration-200 motion-reduce:transition-none hover:border-[#16a34a]/60 hover:bg-[#16a34a]/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
                    >
                      <WhatsAppBadgeIcon className="size-5 text-[#16a34a]" />
                      WhatsApp me
                    </a>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </section>
      </main>
    </>
  );
}

const ABOUT_PROBLEMS = [
  {
    problem: "Customers can't find me online.",
    solution: "A clean business website",
    icon: Globe,
    accent: "text-[var(--color-accent)]",
  },
  {
    problem: "I manage everything in Excel and WhatsApp.",
    solution: "A simple admin panel",
    icon: FileSpreadsheet,
    accent: "text-[var(--color-cool)]",
  },
  {
    problem: "I need bookings or orders online.",
    solution: "A booking or ordering system",
    icon: CalendarCheck,
    accent: "text-[var(--color-ok)]",
  },
];

const ABOUT_REASONS = [
  {
    title: "Direct contact",
    description: "You talk to the person who writes your code.",
    icon: MessageCircle,
  },
  {
    title: "Clear scope",
    description: "We agree on features, price and timeline before I start.",
    icon: ClipboardCheck,
  },
  {
    title: "Visible progress",
    description: "You see working demos along the way.",
    icon: Eye,
  },
  {
    title: "Proper handover",
    description: "I show you how to use what I build.",
    icon: UserCheck,
  },
];

export function AboutPage() {
  const { settings, profile } = useOutletContext() || {};
  const projectsQuery = usePublicQuery("portfolio", "/public/portfolio");
  const showcaseProjects = (projectsQuery.data || []).slice(0, 3);
  const whatsappUrl = resolveWhatsAppUrl(profile);
  const contactEmail = settings?.contactEmail || profile?.email || DEFAULT_CONTACT_EMAIL;
  const photoId = profile?.profileImageId || "/profile.jpg";
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "About", path: "/about" },
  ];
  const breadcrumbs = breadcrumbSchema(crumbs, settings);

  return (
    <>
      <Seo
        title={`About ${SITE_NAME} | Freelance Java & React Developer`}
        description="Hi, I'm Eknath, a freelance Java and React developer in Pune. I build clean business websites, simple admin panels, and booking or ordering systems."
        imageId={photoId}
        jsonLd={[socialSchema(profile, settings), breadcrumbs].filter(Boolean)}
      />
      <PageShell maxWidthClass="max-w-7xl" className="space-y-16 lg:space-y-20">
        {/* Hero: two equal columns, larger photo, vertically centred */}
        <section className="grid items-center gap-10 lg:grid-cols-2 lg:gap-12">
          <div className="flex flex-col justify-center">
            <div className="mb-6 inline-flex w-fit items-center gap-2 rounded-[var(--radius-pill)] border border-black/25 bg-[#f4f4f4] px-4 py-1.5 text-sm font-medium text-[#404040]">
              <span className="size-2 rounded-full bg-[#16a34a]" />
              {SITE_TAGLINE}
            </div>
            <h1 className="text-[32px] font-semibold leading-[1.14] tracking-tight text-black lg:text-[48px] lg:leading-[1.08]">
              You have a business to run. I&apos;ll build the software behind it.
            </h1>
            <p className="mt-5 text-base leading-7 text-[#525252] sm:text-lg">
              Hi, I&apos;m Eknath, a freelance Java and React developer in Pune.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <PublicButton as={Link} to="/quote" size="lg">
                Get a free quote <ArrowUpRight size={17} />
              </PublicButton>
              <PublicButton
                as="a"
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="secondary"
                size="lg"
              >
                <WhatsAppBadgeIcon className="size-5 text-black" /> WhatsApp me
              </PublicButton>
            </div>
          </div>

          <div className="group relative mx-auto w-full max-w-md">
            <div
              aria-hidden="true"
              className="hero-blob-glow pointer-events-none absolute -inset-6 rounded-full opacity-75 blur-2xl"
            />
            <div className="relative overflow-hidden rounded-3xl border border-black/15 bg-white p-2.5 shadow-[0_24px_56px_-22px_rgba(0,0,0,0.12)]">
              <div className="relative aspect-[4/4.2] overflow-hidden rounded-2xl bg-[#f6f6f6] lg:aspect-[4/4.4]">
                <MediaImage
                  id={photoId}
                  alt="Eknath Changade, freelance Java and React developer in Pune"
                  priority
                  className="size-full object-cover object-top transition-transform duration-500 ease-out motion-reduce:transition-none group-hover:scale-[1.03]"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-white/85 via-transparent to-transparent" />
                <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full border border-black/22 bg-white/95 px-3.5 py-1.5 text-sm font-medium text-black backdrop-blur-md">
                  <MapPin size={14} className="text-black" />
                  {profile?.location || "Pune, Maharashtra, India"}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 3 cards: Sound familiar? */}
        <section>
          <ScrollReveal>
            <SectionHeading
              title="Sound familiar?"
              headingClassName="text-[30px] font-semibold leading-tight tracking-tight text-black"
            />
          </ScrollReveal>
          <div className="grid gap-5 md:grid-cols-3">
            {ABOUT_PROBLEMS.map((item, index) => {
              const Icon = item.icon;
              const accent = SERVICE_CARD_ACCENTS[index % SERVICE_CARD_ACCENTS.length];
              return (
                <ScrollReveal key={item.problem} delayMs={index * 80} className="h-full">
                  <article
                    className={`group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-black/12 bg-white p-7 shadow-[0_16px_38px_-18px_rgba(0,0,0,0.12)] transition-all duration-300 ease-out motion-reduce:transition-none hover:-translate-y-1 hover:bg-[#ededed] ${accent.hoverBorder}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r opacity-60 transition-opacity duration-300 group-hover:opacity-100 ${accent.topBar}`}
                    />
                    <div>
                      <span
                        className={`grid size-12 place-items-center rounded-xl transition-transform duration-300 motion-reduce:transition-none group-hover:scale-105 ${accent.iconWrap}`}
                      >
                        <Icon size={21} aria-hidden="true" />
                      </span>
                      <p className="mt-6 text-lg font-medium leading-7 text-black">
                        &ldquo;{item.problem}&rdquo;
                      </p>
                    </div>
                    <div className="mt-6 flex items-center gap-2.5 pt-2 text-base font-medium text-[#1f1f1f]">
                      <ArrowRight
                        size={16}
                        aria-hidden="true"
                        className={`shrink-0 transition-transform duration-200 motion-reduce:transition-none group-hover:translate-x-1 ${accent.linkText}`}
                      />
                      <span>{item.solution}</span>
                    </div>
                  </article>
                </ScrollReveal>
              );
            })}
          </div>
        </section>

        {/* 4-item grid: Why work with me */}
        <section>
          <ScrollReveal>
            <SectionHeading
              title="Why work with me"
              headingClassName="text-[30px] font-semibold leading-tight tracking-tight text-black"
            />
          </ScrollReveal>
          <div className="grid gap-5 md:grid-cols-2">
            {ABOUT_REASONS.map((item, index) => {
              const Icon = item.icon;
              const accent = SERVICE_CARD_ACCENTS[index % SERVICE_CARD_ACCENTS.length];
              return (
                <ScrollReveal key={item.title} delayMs={index * 70} className="h-full">
                  <article
                    className={`group relative flex h-full items-start gap-5 overflow-hidden rounded-2xl border border-black/12 bg-white p-7 shadow-[0_16px_38px_-18px_rgba(0,0,0,0.12)] transition-all duration-300 ease-out motion-reduce:transition-none hover:-translate-y-0.5 hover:bg-[#ededed] ${accent.hoverBorder}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r opacity-55 transition-opacity duration-300 group-hover:opacity-100 ${accent.topBar}`}
                    />
                    <span
                      className={`grid size-12 shrink-0 place-items-center rounded-xl transition-transform duration-300 motion-reduce:transition-none group-hover:scale-105 ${accent.iconWrap}`}
                    >
                      <Icon size={21} aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-lg font-semibold text-black">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-base leading-7 text-[#525252]">
                        {item.description}
                      </p>
                    </div>
                  </article>
                </ScrollReveal>
              );
            })}
          </div>
        </section>

        {/* Short story */}
        <ScrollReveal>
          <section className="relative overflow-hidden rounded-2xl border border-black/15 bg-white p-7 shadow-[0_18px_42px_-20px_rgba(0,0,0,0.12)] sm:p-9">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-1 bg-black"
            />
            <p className="max-w-3xl text-lg leading-8 text-[#1f1f1f] sm:text-xl">
              I studied Information Technology and trained in Full Stack Java. I enjoy turning messy, manual work into simple screens that people can actually use.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-black/12 pt-6">
              <div className="flex flex-wrap items-center gap-5 text-base text-[#525252]">
                <span className="inline-flex items-center gap-2">
                  <MapPin size={16} className="text-black" />
                  {profile?.location || "Pune, Maharashtra, India"}
                </span>
                {contactEmail && (
                  <a
                    href={`mailto:${contactEmail}`}
                    className="inline-flex items-center gap-2 break-all transition-colors motion-reduce:transition-none hover:text-black"
                  >
                    <Mail size={16} className="text-black" />
                    {contactEmail}
                  </a>
                )}
              </div>
              <a
                href={
                  profile?.resumeMediaId
                    ? publicMediaUrl(profile.resumeMediaId)
                    : "/resume.pdf"
                }
                download="Eknath_Changade_Resume.pdf"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-black/22 bg-[#f2f2f2] px-6 py-2.5 text-sm font-medium text-black transition-colors motion-reduce:transition-none hover:border-black/60 hover:bg-[#e0e0e0]"
              >
                <ArrowDown size={16} aria-hidden="true" />
                Download resume
              </a>
            </div>
          </section>
        </ScrollReveal>

        {/* Project cards: 3 (hide section when there are none) */}
        {(projectsQuery.isPending || showcaseProjects.length > 0) && (
          <section>
            <ScrollReveal>
              <SectionHeading
                title="See what I've built"
                linkTo="/portfolio"
                linkLabel="View my work"
                headingClassName="text-[30px] font-semibold leading-tight tracking-tight text-black"
                linkClassName="text-base"
              />
            </ScrollReveal>
            <QueryState query={projectsQuery} label="projects" />
            {!projectsQuery.isPending && !projectsQuery.isError && showcaseProjects.length > 0 && (
              <div className="grid gap-5 md:grid-cols-3">
                {showcaseProjects.map((project, index) => {
                  const screenshotId =
                    project.coverMediaId || project.images?.[0]?.mediaFileId;
                  const isDemo = isDemoProject(project);
                  const accent = SERVICE_CARD_ACCENTS[index % SERVICE_CARD_ACCENTS.length];
                  return (
                    <ScrollReveal key={project.id} delayMs={index * 80} className="h-full">
                      <Link
                        to={`/portfolio/${project.slug}`}
                        className={`group relative flex h-full flex-col overflow-hidden rounded-2xl border border-black/12 bg-white shadow-[0_16px_38px_-18px_rgba(0,0,0,0.12)] transition-all duration-300 ease-out motion-reduce:transition-none hover:-translate-y-1 hover:bg-[#ededed] ${accent.hoverBorder} focus-visible:outline-2 focus-visible:outline-black`}
                      >
                        <span
                          aria-hidden="true"
                          className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r opacity-60 transition-opacity duration-300 group-hover:opacity-100 ${accent.topBar}`}
                        />
                        {screenshotId && (
                          <div className="relative aspect-[16/10] overflow-hidden border-b border-black/12 bg-[#f6f6f6]">
                            <MediaImage
                              id={screenshotId}
                              alt={`${project.title} screenshot`}
                              className="size-full object-cover transition-transform duration-500 ease-out motion-reduce:transition-none group-hover:scale-[1.04]"
                            />
                          </div>
                        )}
                        <div className="flex flex-1 flex-col justify-between gap-4 p-6">
                          <div>
                            {isDemo && (
                              <span className="mb-3 inline-flex rounded-full border border-black/30 bg-black/5 px-3 py-0.5 text-xs font-medium text-[#1f1f1f]">
                                Demo / Concept
                              </span>
                            )}
                            <h3 className="text-lg font-semibold leading-snug text-black transition-colors motion-reduce:transition-none group-hover:text-black">
                              {project.title}
                            </h3>
                            {project.shortDescription && (
                              <p className="mt-2 line-clamp-3 text-sm leading-6 text-[#525252]">
                                {project.shortDescription}
                              </p>
                            )}
                          </div>
                          <span className={`inline-flex items-center gap-1.5 text-sm font-medium transition-colors motion-reduce:transition-none ${accent.linkText}`}>
                            View project
                            <ArrowUpRight
                              size={15}
                              aria-hidden="true"
                              className="shrink-0 transition-transform duration-200 motion-reduce:transition-none group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                            />
                          </span>
                        </div>
                      </Link>
                    </ScrollReveal>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* Verified Experience, Education, Training & Skills */}
        <section className="grid gap-6 lg:grid-cols-3">
          <ScrollReveal className="h-full">
            <div className="h-full rounded-2xl border border-black/12 bg-white p-6 shadow-[0_14px_34px_-18px_rgba(0,0,0,0.12)]">
              <div className="flex items-center gap-2.5">
                <Briefcase size={18} className="text-black" aria-hidden="true" />
                <h2 className="text-lg font-semibold text-black">Experience</h2>
              </div>
              {VERIFIED_EXPERIENCE.map((exp) => (
                <div key={exp.id} className="mt-4 space-y-1">
                  <p className="text-base font-semibold text-black">{exp.roleTitle}</p>
                  <p className="text-sm font-medium text-[#404040]">{exp.company}</p>
                  <p className="text-xs text-[#525252]">{exp.period}</p>
                  <p className="pt-1 text-sm leading-6 text-[#525252]">{exp.description}</p>
                </div>
              ))}
            </div>
          </ScrollReveal>
          <ScrollReveal delayMs={60} className="h-full">
            <div className="h-full rounded-2xl border border-black/12 bg-white p-6 shadow-[0_14px_34px_-18px_rgba(0,0,0,0.12)]">
              <div className="flex items-center gap-2.5">
                <GraduationCap size={18} className="text-black" aria-hidden="true" />
                <h2 className="text-lg font-semibold text-black">Education</h2>
              </div>
              {VERIFIED_EDUCATION.map((edu) => (
                <div key={edu.id} className="mt-4 space-y-1">
                  <p className="text-base font-semibold text-black">{edu.degree}</p>
                  <p className="text-sm font-medium text-[#404040]">{edu.institution}</p>
                  <p className="text-xs text-[#525252]">{edu.period}</p>
                  <p className="pt-1 text-sm leading-6 text-[#525252]">{edu.description}</p>
                </div>
              ))}
            </div>
          </ScrollReveal>
          <ScrollReveal delayMs={120} className="h-full">
            <div className="h-full rounded-2xl border border-black/12 bg-white p-6 shadow-[0_14px_34px_-18px_rgba(0,0,0,0.12)]">
              <div className="flex items-center gap-2.5">
                <FileText size={18} className="text-black" aria-hidden="true" />
                <h2 className="text-lg font-semibold text-black">Training</h2>
              </div>
              {VERIFIED_TRAINING.map((trn) => (
                <div key={trn.id} className="mt-4 space-y-1">
                  <p className="text-base font-semibold text-black">{trn.program}</p>
                  <p className="text-sm font-medium text-[#404040]">{trn.institution}</p>
                  <p className="pt-1 text-sm leading-6 text-[#525252]">{trn.description}</p>
                </div>
              ))}
            </div>
          </ScrollReveal>
        </section>

        <section>
          <ScrollReveal>
            <SectionHeading
              title="Technical skills"
              linkTo="/resume"
              linkLabel="View resume page"
              headingClassName="text-[28px] font-semibold leading-tight tracking-tight text-black"
            />
          </ScrollReveal>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {VERIFIED_SKILL_GROUPS.map((group) => (
              <div
                key={group.category}
                className="rounded-2xl border border-black/12 bg-white p-5 shadow-[0_12px_28px_-18px_rgba(0,0,0,0.12)]"
              >
                <h3 className="text-sm font-semibold text-black">{group.category}</h3>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {group.items.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg border border-black/12 bg-[#f2f2f2] px-2.5 py-1 text-xs font-medium text-[#404040]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Engineering Principles */}
        <section>
          <ScrollReveal>
            <SectionHeading
              title="Engineering principles"
              headingClassName="text-[28px] font-semibold leading-tight tracking-tight text-black"
            />
          </ScrollReveal>
          <div className="grid gap-4 md:grid-cols-3">
            {[
              {
                title: "Clean Architecture",
                description:
                  "Modular React components, layered REST APIs, and normalized schemas that stay easy to extend.",
              },
              {
                title: "Security-First",
                description:
                  "Server-side validation, strong auth, sanitized output, rate limiting, and least-privilege access.",
              },
              {
                title: "Clear Communication",
                description:
                  "Written scope before coding, working milestone demos, and straightforward handover.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-black/12 bg-white p-6 shadow-[0_12px_28px_-18px_rgba(0,0,0,0.12)]"
              >
                <h3 className="text-base font-semibold text-black">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#525252]">{item.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Closing banner */}
        <ScrollReveal>
          <section className="relative overflow-hidden rounded-2xl border border-black/25 bg-[linear-gradient(135deg,#fafafa_0%,#f2f2f2_65%,#f7f7f7_100%)] p-8 shadow-[0_22px_50px_-24px_rgba(0,0,0,0.12)] sm:p-10">
            <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
              <h2 className="max-w-xl text-[26px] font-semibold leading-tight tracking-tight text-black sm:text-[32px]">
                Have an idea? Tell me about it. The first conversation is free.
              </h2>
              <PublicButton as={Link} to="/quote" size="lg" className="shrink-0">
                Get a free quote <ArrowUpRight size={17} />
              </PublicButton>
            </div>
          </section>
        </ScrollReveal>
      </PageShell>
    </>
  );
}

function getServiceIcon(service) {
  if (service?.iconKey === "globe") return Globe;
  if (service?.iconKey === "layout-dashboard") return LayoutDashboard;
  if (service?.iconKey === "calendar-check") return CalendarCheck;
  if (service?.iconKey === "server") return Server;
  if (service?.iconKey === "layers") return Layers;
  if (service?.iconKey === "code") return Code2;
  if (service?.iconKey === "shopping-bag") return ShoppingBag;
  if (service?.iconKey === "database") return Database;
  if (service?.iconKey === "wrench") return Wrench;
  const text = `${service?.slug || ""} ${service?.title || ""}`.toLowerCase();
  if (text.includes("booking") || text.includes("order")) return CalendarCheck;
  if (text.includes("admin") || text.includes("management")) return LayoutDashboard;
  if (text.includes("api") || text.includes("backend")) return Server;
  if (text.includes("commerce") || text.includes("shop")) return ShoppingBag;
  if (text.includes("database") || text.includes("sql")) return Database;
  if (text.includes("maintenance") || text.includes("bug")) return Wrench;
  return Globe;
}

export function ServicesPage() {
  const { settings, profile } = useOutletContext() || {};
  const primaryServices = SERVICE_CATALOG.filter((s) => s.featured);
  const specializedServices = SERVICE_CATALOG.filter((s) => !s.featured);
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Services", path: "/services" },
  ];
  const breadcrumbs = breadcrumbSchema(crumbs, settings);
  const profService = professionalServiceSchema(settings, profile);
  const serviceListSchema = SERVICE_CATALOG.map((item) => ({
    "@context": "https://schema.org",
    "@type": "Service",
    name: item.title,
    description: item.shortDescription,
    url: `${siteOrigin(settings).replace(/\/$/, "")}/services/${item.slug}`,
  }));

  const renderServiceCard = (service, index, ctaLabel = "Discuss your project") => {
    const Icon = getServiceIcon(service);
    const accent = SERVICE_CARD_ACCENTS[index % SERVICE_CARD_ACCENTS.length];
    return (
      <ScrollReveal key={service.id} delayMs={Math.min(index, 4) * 50} className="h-full">
        <TiltCard>
          <article
            className={`group relative flex h-full flex-col overflow-hidden rounded-2xl border border-black/12 bg-white p-5 shadow-[0_14px_32px_-18px_rgba(0,0,0,0.12)] transition-all duration-300 ease-out motion-reduce:transition-none hover:-translate-y-1 hover:bg-[#ededed] ${accent.hoverBorder}`}
          >
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r opacity-60 transition-opacity duration-300 group-hover:opacity-100 ${accent.topBar}`}
            />
            <div className="flex items-start justify-between gap-3">
              <span
                className={`grid size-10 shrink-0 place-items-center rounded-xl transition-transform duration-300 motion-reduce:transition-none group-hover:scale-105 ${accent.iconWrap}`}
              >
                <Icon size={19} aria-hidden="true" />
              </span>
              <span className="font-mono text-xs font-medium text-[#666666]">
                {String(index + 1).padStart(2, "0")}
              </span>
            </div>
            <h2 className="mt-4 text-base font-semibold leading-snug tracking-tight text-black">
              {service.title}
            </h2>
            <p className="mt-1.5 text-sm leading-5 text-[#525252]">
              {service.shortDescription}
            </p>
            <p className="mt-3.5 flex-1 text-xs leading-5 text-[#404040]">
              <span className="font-semibold text-black">Includes:</span>{" "}
              {service.includesText}
            </p>
            <div className="mt-4 flex flex-col items-center gap-2 pt-2">
              <PublicButton
                as={Link}
                to="/quote"
                size="xs"
                className="w-full"
                onClick={() => trackConversionEvent("CTA_CLICK", { label: `service_${service.slug}` })}
              >
                {ctaLabel} <ArrowUpRight size={14} />
              </PublicButton>
              <Link
                to={`/services/${service.slug}`}
                className={`text-xs font-medium transition-colors motion-reduce:transition-none ${accent.linkText}`}
              >
                View details →
              </Link>
            </div>
          </article>
        </TiltCard>
      </ScrollReveal>
    );
  };

  return (
    <>
      <Seo
        title={`Services | ${SITE_NAME}`}
        description="Full stack web development, Java & Spring Boot, React frontends, REST APIs, admin panels, e-commerce, database design, and maintenance services by Eknath Changade."
        jsonLd={[breadcrumbs, profService, ...serviceListSchema].filter(Boolean)}
      />
      <PageShell className="space-y-16 sm:space-y-20">
        <section>
          <PageHeading
            title="What can I build for your business?"
            description="Websites and software that save you time and help customers reach you."
          />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {primaryServices.map((service, index) =>
              renderServiceCard(service, index, "Discuss your project"),
            )}
          </div>
        </section>

        {specializedServices.length > 0 && (
          <section>
            <ScrollReveal>
              <SectionHeading
                title="Specialized engineering services"
                description="Targeted full-stack, backend, frontend, e-commerce, database, and maintenance engagements."
                headingClassName="text-[26px] font-semibold tracking-tight text-black"
              />
            </ScrollReveal>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {specializedServices.map((service, idx) =>
                renderServiceCard(service, primaryServices.length + idx, "Request a quote"),
              )}
            </div>
          </section>
        )}

        <ScrollReveal>
          <section>
            <h2 className="mb-5 text-[26px] font-semibold tracking-tight text-black">
              How it works
            </h2>
            <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {SERVICE_PROCESS_STEPS.map((step, index) => {
                const accent = SERVICE_CARD_ACCENTS[index % SERVICE_CARD_ACCENTS.length];
                return (
                  <li
                    key={step}
                    className="relative flex items-center gap-3.5 overflow-hidden rounded-2xl border border-black/12 bg-white px-5 py-4 text-base font-medium text-black shadow-[0_12px_28px_-16px_rgba(0,0,0,0.12)]"
                  >
                    <span
                      className={`grid size-8 shrink-0 place-items-center rounded-lg text-sm font-semibold ${accent.iconWrap}`}
                    >
                      {index + 1}
                    </span>
                    <span className="flex-1">{step}</span>
                    {index < SERVICE_PROCESS_STEPS.length - 1 && (
                      <ArrowRight
                        size={15}
                        aria-hidden="true"
                        className="hidden shrink-0 text-[#666666] lg:inline"
                      />
                    )}
                  </li>
                );
              })}
            </ol>
          </section>
        </ScrollReveal>

        <section>
          <ScrollReveal>
            <SectionHeading title="FAQ" headingClassName="text-[26px] font-semibold tracking-tight text-black" />
          </ScrollReveal>
          <div className="grid items-start gap-3 md:grid-cols-2">
            {SERVICE_FAQS.map((faq) => (
              <details
                key={faq.question}
                className="group rounded-xl border border-black/12 bg-white px-5 py-3.5 shadow-[0_10px_24px_-16px_rgba(0,0,0,0.12)] transition-colors hover:border-black/40 open:border-black/40 open:bg-[#ededed]"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-sm font-medium text-black marker:content-none focus-visible:outline-2 focus-visible:outline-black sm:text-base">
                  <span>{faq.question}</span>
                  <span className="grid size-7 shrink-0 place-items-center rounded-full border border-black/15 bg-[#f2f2f2] text-[#525252] transition-transform duration-200 motion-reduce:transition-none group-open:rotate-180 group-open:border-black/45 group-open:text-black">
                    <ChevronDown size={15} />
                  </span>
                </summary>
                <p className="mt-3 border-t border-black/12 pt-3 text-sm leading-6 text-[#525252]">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </section>
      </PageShell>
    </>
  );
}

export function ServiceDetailPage() {
  const { slug } = useParams();
  const redirectTarget = slug ? SERVICE_SLUG_REDIRECTS[slug] : null;
  const catalogService = useMemo(
    () => SERVICE_CATALOG.find((item) => item.slug === slug) || null,
    [slug],
  );
  const { settings, profile } = useOutletContext() || {};
  const query = usePublicQuery(
    ["service", slug],
    `/public/services/${encodeURIComponent(slug || "")}`,
    { enabled: Boolean(slug) && !redirectTarget },
  );

  if (redirectTarget) {
    return <Navigate to={`/services/${redirectTarget}`} replace />;
  }

  const service = catalogService || query.data || null;
  const IconComponent = getServiceIcon(service);
  const includesList =
    Array.isArray(service?.includes) && service.includes.length > 0
      ? service.includes
      : null;
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Services", path: "/services" },
    { name: service?.title || "Service", path: `/services/${slug}` },
  ];
  const breadcrumbs = breadcrumbSchema(crumbs, settings);

  return (
    <>
      <Seo
        title={
          service?.seoTitle ||
          (service?.title
            ? `${service.title} | ${SITE_NAME}`
            : `Service Not Found | ${SITE_NAME}`)
        }
        description={
          service?.seoDescription ||
          service?.shortDescription ||
          "Websites and software that save you time and help customers reach you."
        }
        imageId={service?.coverMediaId}
        noIndex={!query.isPending && !service}
        jsonLd={[
          breadcrumbs,
          service
            ? {
                "@context": "https://schema.org",
                "@type": "Service",
                name: service.title,
                description: service.shortDescription,
                provider: {
                  "@type": "Person",
                  name: profile?.fullName || SITE_NAME,
                },
                url: `${siteOrigin(settings).replace(/\/$/, "")}/services/${service.slug}`,
              }
            : null,
        ].filter(Boolean)}
      />
      <PageShell>
        <Link
          to="/services"
          className="mb-6 inline-flex items-center gap-1.5 text-sm text-[var(--color-muted)] hover:text-[var(--color-ink)] transition-colors motion-reduce:transition-none"
        >
          <ArrowLeft size={14} />
          All services
        </Link>
        {!catalogService && <QueryState query={query} label="service" />}
        {(catalogService || (!query.isPending && !query.isError)) &&
          (service ? (
            <>
              <PageHeading
                title={service.title}
                description={service.shortDescription}
              />
              {service.techNote && (
                <p className="mt-3 font-mono text-xs text-[var(--color-muted)]">
                  {service.techNote}
                </p>
              )}
              <div className="mt-9 grid gap-10 lg:grid-cols-[1fr_20rem]">
                {service.coverMediaId && (
                  <div className="aspect-[1.9/1] overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] lg:col-span-2">
                    <MediaImage
                      id={service.coverMediaId}
                      alt={service.title}
                      className="size-full object-cover"
                    />
                  </div>
                )}
                {/* Fix: unified ServiceDetailPage sections and sidebar card shadows/borders with #111111 theme. */}
                <div className="max-w-3xl space-y-6">
                  {service.shortDescription && (
                    <section className="rounded-2xl border border-black/12 bg-white p-6 shadow-[0_14px_34px_-18px_rgba(0,0,0,0.12)] sm:p-7">
                      <h2 className="text-xl font-semibold text-black">
                        Who it is for
                      </h2>
                      <p className="mt-3 text-base leading-7 text-[#404040]">
                        {service.shortDescription}
                      </p>
                    </section>
                  )}
                  {includesList && (
                    <section className="rounded-2xl border border-black/12 bg-white p-6 shadow-[0_14px_34px_-18px_rgba(0,0,0,0.12)] sm:p-7">
                      <h2 className="text-xl font-semibold text-black">
                        What is included
                      </h2>
                      <ul className="mt-4 grid gap-3 text-base text-[#404040] sm:grid-cols-2">
                        {includesList.map((item) => (
                          <li key={item} className="flex items-center gap-2.5">
                            <CheckCircle2
                              size={16}
                              className="shrink-0 text-[#16a34a]"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}
                  {service.descriptionHtml && (
                    <section className="rounded-2xl border border-[var(--color-rule)] bg-white p-6 sm:p-7">
                      <HtmlContent html={service.descriptionHtml} />
                    </section>
                  )}
                  {Array.isArray(service.benefits) && service.benefits.length > 0 && (
                    <section className="rounded-2xl border border-black/12 bg-white p-6 sm:p-7">
                      <h2 className="text-xl font-semibold text-black">Business benefits</h2>
                      <ul className="mt-3 space-y-2 text-base text-[#404040]">
                        {service.benefits.map((b) => (
                          <li key={b} className="flex items-start gap-2.5">
                            <Check size={16} className="mt-1 shrink-0 text-[#16a34a]" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}
                  {Array.isArray(service.deliverables) && service.deliverables.length > 0 && (
                    <section className="rounded-2xl border border-black/12 bg-white p-6 sm:p-7">
                      <h2 className="text-xl font-semibold text-black">Deliverables</h2>
                      <ul className="mt-3 grid gap-2 text-base text-[#404040] sm:grid-cols-2">
                        {service.deliverables.map((d) => (
                          <li key={d} className="flex items-start gap-2.5">
                            <CheckCircle2 size={16} className="mt-1 shrink-0 text-[#16a34a]" />
                            <span>{d}</span>
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}
                  {Array.isArray(service.technologies) && service.technologies.length > 0 && (
                    <section className="rounded-2xl border border-black/12 bg-white p-6 sm:p-7">
                      <h2 className="text-xl font-semibold text-black">Technologies</h2>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {service.technologies.map((tech) => (
                          <span
                            key={tech}
                            className="rounded-lg border border-black/12 bg-[#f2f2f2] px-3 py-1 font-mono text-xs font-medium text-[#404040]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </section>
                  )}
                  {(service.timeline || (Array.isArray(service.requirements) && service.requirements.length > 0)) && (
                    <section className="rounded-2xl border border-black/12 bg-white p-6 sm:p-7 space-y-4">
                      {service.timeline && (
                        <div>
                          <h2 className="text-lg font-semibold text-black">Estimated timeline</h2>
                          <p className="mt-1.5 text-base text-[#404040]">{service.timeline}</p>
                        </div>
                      )}
                      {Array.isArray(service.requirements) && service.requirements.length > 0 && (
                        <div>
                          <h2 className="text-lg font-semibold text-black">Project requirements</h2>
                          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-base text-[#404040]">
                            {service.requirements.map((req) => (
                              <li key={req}>{req}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </section>
                  )}
                  {Array.isArray(service.faqs) && service.faqs.length > 0 && (
                    <section className="space-y-2.5">
                      <h2 className="text-lg font-semibold text-black">Service FAQs</h2>
                      {service.faqs.map((faq) => (
                        <details
                          key={faq.question}
                          className="group rounded-xl border border-black/12 bg-white px-5 py-3.5"
                        >
                          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium text-black marker:content-none">
                            <span>{faq.question}</span>
                            <ChevronDown size={15} className="shrink-0 transition-transform group-open:rotate-180" />
                          </summary>
                          <p className="mt-2 border-t border-black/12 pt-2 text-sm leading-6 text-[#525252]">
                            {faq.answer}
                          </p>
                        </details>
                      ))}
                    </section>
                  )}
                  <section className="rounded-2xl border border-[var(--color-rule)] bg-white p-6">
                    <h2 className="text-lg font-semibold text-black">
                      How it works
                    </h2>
                    <p className="mt-2 text-base text-[#404040]">
                      {SERVICE_PROCESS_STEPS.join(" → ")}
                    </p>
                  </section>
                </div>
                <aside className="h-fit space-y-6">
                  <div className="rounded-2xl border border-[var(--color-rule)] bg-white p-6">
                    <span className="mb-4 grid size-11 place-items-center rounded-xl border border-[var(--color-rule-2)] bg-[#f4f4f4] text-[#404040]">
                      <IconComponent size={20} aria-hidden="true" />
                    </span>
                    <h2 className="text-xl font-semibold tracking-tight text-black">
                      Discuss your project
                    </h2>
                    <p className="mt-2 text-base leading-7 text-[#525252]">
                      Tell me how your business works. You get a written quote and timeline before work starts.
                    </p>
                    <div className="mt-5 space-y-3">
                      <PublicButton as={Link} to="/quote" className="w-full">
                        Discuss your project <ArrowUpRight size={16} />
                      </PublicButton>
                      <PublicButton
                        as="a"
                        href={resolveWhatsAppUrl(profile)}
                        target="_blank"
                        rel="noopener noreferrer"
                        variant="secondary"
                        className="w-full"
                      >
                        <WhatsAppBadgeIcon className="size-4 text-[#16a34a]" /> WhatsApp me
                      </PublicButton>
                    </div>
                  </div>
                </aside>
              </div>
            </>
          ) : (
            <EmptyState
              title="Service not found"
              description="This service may have been unpublished or moved."
              action={
                <Link
                  to="/services"
                  className="text-sm font-medium text-[var(--color-accent)] hover:text-[var(--color-ink)]"
                >
                  Browse services
                </Link>
              }
            />
          ))}
      </PageShell>
    </>
  );
}

export function PortfolioPage() {
  const settings = usePublicSettings();
  const query = usePublicQuery("portfolio", "/public/portfolio");
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const projects = useMemo(
    () => (Array.isArray(query.data) ? query.data : []),
    [query.data],
  );
  const categories = useMemo(() => {
    const unique = new Set(["All"]);
    for (const p of projects) {
      if (p?.projectType) unique.add(p.projectType);
    }
    return Array.from(unique);
  }, [projects]);
  const filteredProjects = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return projects.filter((p) => {
      const catOk = activeCategory === "All" || p.projectType === activeCategory;
      if (!catOk) return false;
      if (!q) return true;
      const haystack = [
        p.title,
        p.shortDescription,
        p.projectType,
        ...(p.technologies || []).map((t) => t.name),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [projects, searchTerm, activeCategory]);
  const metaDescription = projects.length
    ? `Explore demo and personal web projects by Eknath Changade, including ${projects
        .slice(0, 3)
        .map((p) => p.title)
        .join(", ")}${projects.length > 3 ? ", and more" : ""}.`
    : "Web application and demo projects built by Eknath Changade.";
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Portfolio", path: "/portfolio" },
  ];
  const breadcrumbs = breadcrumbSchema(crumbs, settings);

  return (
    <>
      <Seo
        title="Projects & Work | Eknath Changade"
        description={metaDescription}
        jsonLd={[breadcrumbs].filter(Boolean)}
      />
      <PageShell>
        <PageHeading
          title="My work"
          description="Projects I have built, what each one does, and the tools used."
        />
        {projects.length > 0 && (
          <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter projects by category">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  aria-pressed={activeCategory === cat}
                  className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                    activeCategory === cat
                      ? "bg-black text-white"
                      : "border border-black/15 bg-white text-[#404040] hover:border-black/40 hover:text-black"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <label className="relative block w-full md:max-w-xs">
              <span className="sr-only">Search projects</span>
              <Search
                size={15}
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#525252]"
              />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search projects or tech…"
                className="w-full rounded-full border border-black/15 bg-white py-2 pl-9 pr-4 text-sm text-black outline-none placeholder:text-[#737373] focus:border-black"
              />
            </label>
          </div>
        )}
        <div className="mt-8">
          <QueryState query={query} label="portfolio" />
          {!query.isPending &&
            !query.isError &&
            (filteredProjects.length ? (
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {filteredProjects.map((project) => (
                  <ProjectCard key={project.id} project={project} />
                ))}
              </div>
            ) : projects.length > 0 ? (
              <EmptyState
                title="No matching projects"
                description="Try clearing your search or selecting a different category."
                action={
                  <button
                    type="button"
                    onClick={() => {
                      setSearchTerm("");
                      setActiveCategory("All");
                    }}
                    className="text-sm font-medium text-[var(--color-accent)] hover:underline"
                  >
                    Reset filters
                  </button>
                }
              />
            ) : (
              <EmptyState
                title="No projects published yet"
                description="Published case studies will appear here."
              />
            ))}
        </div>
      </PageShell>
    </>
  );
}

export function PortfolioDetailPage() {
  const { slug } = useParams();
  const { settings } = useOutletContext() || {};
  const query = usePublicQuery(
    ["portfolio-project", slug],
    `/public/portfolio/${encodeURIComponent(slug)}`,
    { enabled: Boolean(slug) },
  );
  const allProjectsQuery = usePublicQuery("portfolio", "/public/portfolio");
  const project = query.data;
  const relatedProjects = useMemo(() => {
    const list = Array.isArray(allProjectsQuery.data) ? allProjectsQuery.data : [];
    return list.filter((item) => item?.slug && item.slug !== slug).slice(0, 3);
  }, [allProjectsQuery.data, slug]);
  const gallery = project?.images || [];
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Portfolio", path: "/portfolio" },
    { name: project?.title || "Case study", path: `/portfolio/${slug}` },
  ];
  const breadcrumbs = breadcrumbSchema(crumbs, settings);
  const isDemo = isDemoProject(project);
  const featureList = Array.isArray(project?.features) ? project.features : [];
  const isGithub =
    project?.projectUrl && project.projectUrl.includes("github.com");
  const schema = project
    ? {
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        name: project.title,
        description: project.shortDescription,
        applicationCategory: "WebApplication",
        operatingSystem: "Web",
        image: resolveSeoImageUrl(
          project.coverMediaId || "/profile.jpg",
          siteOrigin(settings),
        ),
        dateCreated: project.completedAt,
        url: `${siteOrigin(settings).replace(/\/$/, "")}/portfolio/${project.slug}`,
        author: { "@type": "Person", name: SITE_NAME },
      }
    : null;

  return (
    <>
      <Seo
        title={
          project?.seoTitle ||
          (project?.title
            ? `${project.title} | ${SITE_NAME}`
            : `Project Not Found | ${SITE_NAME}`)
        }
        description={
          project?.seoDescription ||
          project?.shortDescription ||
          "Project case study by Eknath Changade."
        }
        imageId={project?.coverMediaId}
        noIndex={!query.isPending && !project}
        jsonLd={[breadcrumbs, schema].filter(Boolean)}
      />
      <PageShell>
        <Link
          to="/portfolio"
          className="mb-6 inline-flex items-center gap-1.5 text-sm text-[var(--color-muted)] hover:text-[var(--color-ink)] transition-colors motion-reduce:transition-none"
        >
          <ArrowLeft size={14} />
          All projects
        </Link>
        <QueryState query={query} label="project" />
        {!query.isPending &&
          !query.isError &&
          (project ? (
            <article>
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className="rounded-[var(--radius-pill)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] px-2.5 py-0.5 text-xs font-medium text-[var(--color-cool)]">
                  {project.projectType || "Web Application"}
                </span>
                {isDemo && (
                  <span className="rounded-[var(--radius-pill)] border border-[var(--color-accent)]/60 bg-[var(--color-accent-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--color-accent)]">
                    Demo / Concept Project
                  </span>
                )}
                {project.clientName && (
                  <span className="text-xs text-[var(--color-muted)]">
                    {project.clientName}
                  </span>
                )}
              </div>
              <PageHeading
                title={project.title}
                description={project.shortDescription}
              />
              <div className="mt-6 flex flex-wrap items-center gap-3">
                {project.projectUrl && (
                  <PublicButton
                    as="a"
                    href={project.projectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {isGithub ? (
                      <>
                        <GithubIcon className="size-4" /> View source code
                      </>
                    ) : (
                      <>
                        <ExternalLink size={16} /> Live demo
                      </>
                    )}
                  </PublicButton>
                )}
                {project.githubUrl && project.githubUrl !== project.projectUrl && (
                  <PublicButton
                    as="a"
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="secondary"
                  >
                    <GithubIcon className="size-4" /> Source code
                  </PublicButton>
                )}
                <PublicButton as={Link} to="/quote" variant="secondary">
                  Request something similar <ArrowUpRight size={16} />
                </PublicButton>
              </div>
              {project.coverMediaId && (
                <div className="mt-8 aspect-[16/9] overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper-2)]">
                  <MediaImage
                    id={project.coverMediaId}
                    alt={project.title}
                    className="size-full object-cover"
                  />
                </div>
              )}

              <div className="mt-9 grid gap-10 lg:grid-cols-[1fr_20rem]">
                {/* Fix: upgraded PortfolioDetailPage cards and sidebar to match #111111 glass style. */}
                <div className="space-y-6">
                  <section className="rounded-2xl border border-black/12 bg-white p-6 shadow-[0_14px_34px_-18px_rgba(0,0,0,0.12)] sm:p-7">
                    <h2 className="text-lg font-semibold tracking-tight text-black">
                      Problem
                    </h2>
                    <p className="mt-3 text-base leading-7 text-[#525252]">
                      {project.problem ||
                        "Detailed problem statement will be added once confirmed."}
                    </p>
                  </section>

                  <section className="rounded-2xl border border-black/12 bg-white p-6 shadow-[0_14px_34px_-18px_rgba(0,0,0,0.12)] sm:p-7">
                    <h2 className="text-lg font-semibold tracking-tight text-black">
                      Solution
                    </h2>
                    <div className="mt-3">
                      {project.solution ? (
                        <p className="text-base leading-7 text-[#525252]">
                          {project.solution}
                        </p>
                      ) : (
                        <HtmlContent html={project.descriptionHtml} />
                      )}
                    </div>
                  </section>

                  <section className="rounded-2xl border border-black/12 bg-white p-6 shadow-[0_14px_34px_-18px_rgba(0,0,0,0.12)] sm:p-7">
                    <h2 className="text-lg font-semibold tracking-tight text-black">
                      Features
                    </h2>
                    {featureList.length > 0 ? (
                      <ul className="mt-4 grid gap-2.5 text-base text-[#404040] sm:grid-cols-2">
                        {featureList.map((feature, index) => (
                          <li key={index} className="flex items-start gap-2.5">
                            <CheckCircle2
                              size={16}
                              className="mt-1 shrink-0 text-[#16a34a]"
                            />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-3 text-base leading-7 text-[#525252]">
                        Feature breakdown will be added soon.
                      </p>
                    )}
                  </section>

                  {Array.isArray(project.responsibilities) && project.responsibilities.length > 0 && (
                    <section className="rounded-2xl border border-black/12 bg-white p-6 shadow-[0_14px_34px_-18px_rgba(0,0,0,0.12)] sm:p-7">
                      <h2 className="text-lg font-semibold tracking-tight text-black">
                        My responsibilities
                      </h2>
                      <ul className="mt-3 list-disc space-y-1.5 pl-5 text-base text-[#525252]">
                        {project.responsibilities.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </section>
                  )}

                  {project.challenges && (
                    <section className="rounded-2xl border border-black/12 bg-white p-6 shadow-[0_14px_34px_-18px_rgba(0,0,0,0.12)] sm:p-7">
                      <h2 className="text-lg font-semibold tracking-tight text-black">
                        Challenges &amp; solutions
                      </h2>
                      <p className="mt-3 text-base leading-7 text-[#525252]">
                        {project.challenges}
                      </p>
                    </section>
                  )}

                  <section className="rounded-2xl border border-black/12 bg-white p-6 shadow-[0_14px_34px_-18px_rgba(0,0,0,0.12)] sm:p-7">
                    <h2 className="text-lg font-semibold tracking-tight text-black">
                      Screenshots
                    </h2>
                    {gallery.length > 0 ? (
                      <div className="mt-4 grid gap-4 sm:grid-cols-2">
                        {gallery.map((item) => (
                          <figure
                            key={item.mediaFileId}
                            className="overflow-hidden rounded-xl border border-black/12 bg-[#f6f6f6]"
                          >
                            <MediaImage
                              id={item.mediaFileId}
                              alt={item.altText || project.title}
                              className="aspect-[1.45/1] w-full object-cover"
                            />
                            {item.caption && (
                              <figcaption className="px-4 py-3 text-xs text-[#525252]">
                                {item.caption}
                              </figcaption>
                            )}
                          </figure>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-3 text-base leading-7 text-[#525252]">
                        Screenshots are being prepared and will be added soon.
                      </p>
                    )}
                  </section>

                  <div className="rounded-2xl border border-black/22 bg-[linear-gradient(135deg,#f7f7f7_0%,#efefef_100%)] p-6 shadow-[0_18px_42px_-20px_rgba(0,0,0,0.12)] sm:p-7">
                    <h3 className="text-lg font-semibold text-black">
                      Need something like this for your business?
                    </h3>
                    <p className="mt-2 text-base leading-7 text-[#525252]">
                      I build tailored business websites, admin panels, booking/order systems, and REST APIs with clear pricing and updates.
                    </p>
                    <div className="mt-5 flex flex-wrap gap-3">
                      <PublicButton as={Link} to="/quote">
                        Get a free quote <ArrowUpRight size={16} />
                      </PublicButton>
                      <PublicButton as={Link} to="/contact" variant="secondary">
                        Send a message
                      </PublicButton>
                    </div>
                  </div>
                </div>
                <aside className="h-fit space-y-6">
                  <div className="rounded-2xl border border-black/12 bg-white p-6 shadow-[0_14px_34px_-18px_rgba(0,0,0,0.12)]">
                    <h2 className="text-sm font-medium text-[var(--color-ink)]">
                      Project details
                    </h2>
                    <div className="mt-3 border-t border-[var(--color-rule)] pt-3">
                      <span className="block text-xs text-[var(--color-muted)]">
                        Status
                      </span>
                      <span className="mt-0.5 block text-sm font-medium text-[var(--color-ink)]">
                        {isDemo ? "Demo / Concept project" : "Client project"}
                      </span>
                    </div>
                    {project.clientName && (
                      <div className="mt-3 border-t border-[var(--color-rule)] pt-3">
                        <span className="block text-xs text-[var(--color-muted)]">
                          Project label
                        </span>
                        <span className="mt-0.5 block text-sm font-medium text-[var(--color-ink)]">
                          {project.clientName}
                        </span>
                      </div>
                    )}
                    {project.completedAt && (
                      <div className="mt-3 border-t border-[var(--color-rule)] pt-3">
                        <span className="block text-xs text-[var(--color-muted)]">
                          Completed date
                        </span>
                        <span className="mt-0.5 block text-sm font-medium text-[var(--color-ink)]">
                          {formatDate(project.completedAt)}
                        </span>
                      </div>
                    )}
                    <div className="mt-3 border-t border-[var(--color-rule)] pt-3">
                      <span className="text-xs text-[var(--color-muted)]">
                        Tech
                      </span>
                      {project.technologies?.length > 0 ? (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {project.technologies.map((item) => (
                            <span
                              key={item.id}
                              className="rounded-md border border-[var(--color-rule)] bg-[var(--color-paper-3)] px-2 py-0.5 font-mono text-xs text-[var(--color-ink-2)]"
                            >
                              {item.name}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="mt-1 text-xs text-[var(--color-muted)]">
                          Tech stack details coming soon.
                        </p>
                      )}
                    </div>
                    <div className="mt-5 border-t border-[var(--color-rule)] pt-4">
                      <span className="mb-2 block text-xs text-[var(--color-muted)]">
                        Live demo
                      </span>
                      {project.projectUrl ? (
                        <a
                          href={project.projectUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex w-full items-center justify-center gap-2 rounded-[var(--radius-pill)] border border-[var(--color-rule-2)] bg-[var(--color-paper-3)] px-4 py-2 text-sm font-medium text-[var(--color-ink)] hover:bg-[var(--color-paper)] transition-colors motion-reduce:transition-none active:translate-y-px"
                        >
                          {isGithub ? (
                            <>
                              <GithubIcon className="size-4" /> Source code
                            </>
                          ) : (
                            <>
                              <ExternalLink size={14} /> Open live demo
                            </>
                          )}
                        </a>
                      ) : (
                        <p className="text-xs text-[var(--color-muted)]">
                          No public live demo link yet. Available on request.
                        </p>
                      )}
                    </div>
                  </div>
                </aside>
              </div>
              {relatedProjects.length > 0 && (
                <section className="mt-14 border-t border-[var(--color-rule)] pt-10">
                  <SectionHeading
                    title="Related projects"
                    linkTo="/portfolio"
                    linkLabel="View all"
                    headingClassName="text-[24px] font-semibold tracking-tight text-black"
                  />
                  <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                    {relatedProjects.map((item) => (
                      <ProjectCard key={item.id} project={item} />
                    ))}
                  </div>
                </section>
              )}
            </article>
          ) : (
            <EmptyState
              title="Project not found"
              description="This project may have been unpublished or moved."
              action={
                <Link
                  to="/portfolio"
                  className="text-sm font-medium text-[var(--color-accent)] hover:text-[var(--color-ink)]"
                >
                  Browse projects
                </Link>
              }
            />
          ))}
      </PageShell>
    </>
  );
}

export function PricingPublicPage() {
  const settings = usePublicSettings();
  const query = usePublicQuery("pricing", "/public/pricing/packages");
  const [currency, setCurrency] = useState(
    settings?.defaultCurrency === "USD" ? "USD" : "INR",
  );
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Pricing", path: "/pricing" },
  ];
  const breadcrumbs = breadcrumbSchema(crumbs, settings);

  useEffect(() => {
    if (
      settings?.defaultCurrency === "USD" ||
      settings?.defaultCurrency === "INR"
    ) {
      setCurrency(settings.defaultCurrency);
    }
  }, [settings?.defaultCurrency]);

  const formatAmount = (amount, code) => {
    const num = Number(amount);
    const hasDecimals = !Number.isInteger(num);
    return new Intl.NumberFormat(code === "INR" ? "en-IN" : "en-US", {
      style: "currency",
      currency: code,
      minimumFractionDigits: hasDecimals ? 2 : 0,
      maximumFractionDigits: hasDecimals ? 2 : 0,
    }).format(num);
  };

  const packages = query.data || [];
  const hasPricedPackages = packages.some(
    (pkg) =>
      pkg?.customQuote ||
      (Array.isArray(pkg?.prices) &&
        pkg.prices.some((p) => p?.amount !== null && p?.amount !== undefined)),
  );
  if (!query.isPending && !query.isError && !hasPricedPackages) {
    return <Navigate to="/" replace />;
  }
  const gridCols =
    packages.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4";

  return (
    <>
      <Seo
        title={`Pricing & Packages | ${SITE_NAME}`}
        description="Simple starting prices for business websites, admin panels, and custom web applications by Eknath Changade."
        jsonLd={[breadcrumbs].filter(Boolean)}
      />
      <PageShell maxWidthClass="max-w-7xl">
        <PageHeading
          title="Simple starting prices"
          description="Pick a starting package or ask for a custom quote based on what your project needs."
        />
        <div
          className="mt-8 flex w-fit items-center gap-1 rounded-full border border-black/15 bg-white p-1"
          aria-label="Choose display currency"
        >
          {["INR", "USD"].map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => setCurrency(code)}
              aria-pressed={currency === code}
              className={`rounded-full px-5 py-1.5 text-sm font-medium transition-all motion-reduce:transition-none ${
                currency === code
                  ? "bg-black text-white shadow-[0_6px_18px_-8px_rgba(0,0,0,0.4)]"
                  : "text-[#525252] hover:text-black"
              }`}
            >
              {code}
            </button>
          ))}
        </div>
        <div className="mt-9">
          <QueryState query={query} label="pricing" />
          {!query.isPending &&
            !query.isError &&
            (packages.length ? (
              <>
                <div
                  className={`grid grid-cols-1 items-stretch gap-5 md:grid-cols-2 ${gridCols}`}
                >
                  {packages.map((item) => {
                    const price = item.prices?.find(
                      (entry) => entry.currency === currency,
                    );
                    const pkgMeta = extractPackageMeta(item);
                    const displayTitle = formatPackageTitle(item);
                    const visibleFeatures = (item.features || []).filter(
                      (feature) =>
                        !shouldHidePackageFeature(item, feature.featureText) &&
                        !pkgMeta.usedFeatureTexts.has(
                          (feature.featureText || "").trim().toLowerCase(),
                        ),
                    );
                    return (
                      <ScrollReveal key={item.id} delayMs={0} className="h-full">
                        <TiltCard>
                          <article
                            className={`group relative flex h-full flex-col overflow-hidden rounded-2xl border p-6 shadow-[0_18px_42px_-18px_rgba(0,0,0,0.12)] transition-all duration-300 motion-reduce:transition-none hover:-translate-y-1 sm:p-7 ${
                              item.featured
                                ? "border-black/70 bg-white shadow-[0_22px_50px_-20px_rgba(0,0,0,0.22)] hover:bg-[#fafafa]"
                                : "border-black/15 bg-white hover:border-black/40 hover:bg-[#fafafa]"
                            }`}
                          >
                            <span
                              aria-hidden="true"
                              className={`pointer-events-none absolute inset-x-0 top-0 bg-gradient-to-r ${
                                item.featured
                                  ? "h-[3px] from-black via-[#525252] to-black"
                                  : "h-[2px] from-black/45 via-black/15 to-transparent opacity-65 transition-opacity duration-300 group-hover:opacity-100"
                              }`}
                            />
                        {/* Header zone with consistent height so prices align across all cards */}
                        <div className="flex flex-col md:min-h-[156px]">
                          <div className="mb-3 flex h-6 items-center">
                            {item.featured && (
                              <span className="rounded-full bg-black px-3.5 py-0.5 text-xs font-semibold text-white shadow-[0_6px_16px_-8px_rgba(0,0,0,0.35)]">
                                Recommended
                              </span>
                            )}
                          </div>
                          <h2 className="text-xl font-semibold leading-tight tracking-tight text-black">
                            {displayTitle}
                          </h2>
                          <p className="mt-2 text-sm leading-6 text-[#525252]">
                            {item.summary}
                          </p>
                        </div>

                        {/* Price block */}
                        <div className="mt-5 flex min-h-[84px] flex-col justify-center border-y border-black/12 py-4">
                          {item.customQuote ? (
                            <>
                              <p className="font-mono text-2xl font-semibold text-black">
                                Custom
                              </p>
                              <p className="mt-1 text-sm text-[#525252]">
                                Tailored to your scope
                              </p>
                            </>
                          ) : price ? (
                            <>
                              <p className="font-mono text-xl font-semibold text-black sm:text-2xl">
                                Starting at {formatAmount(price.amount, currency)}
                              </p>
                              <p className="mt-1 text-sm text-[#525252]">
                                {price.billingLabel || price.billingType}
                              </p>
                            </>
                          ) : (
                            <>
                              <p className="text-lg font-medium text-[#1f1f1f]">
                                Request a Custom Quote
                              </p>
                              <p className="mt-1 text-sm text-[#525252]">
                                {currency} pricing is not listed.{" "}
                                <Link
                                  to="/quote"
                                  className="font-medium text-[var(--color-accent)] underline underline-offset-2"
                                >
                                  Request {currency} quote
                                </Link>
                              </p>
                            </>
                          )}
                        </div>

                        {/* Details box (only confirmed fields, aligned height across cards) */}
                        <div className="mt-4 md:min-h-[112px]">
                          {pkgMeta.rows.length > 0 && (
                            <dl className="grid h-full gap-3 rounded-xl border border-black/12 bg-[#f2f2f2] p-4 text-sm">
                              {pkgMeta.rows.map((row) => (
                                <div key={row.label}>
                                  <dt className="text-xs font-medium text-[#525252]">
                                    {row.label}
                                  </dt>
                                  <dd className="mt-0.5 font-medium text-[#111111]">
                                    {row.value}
                                  </dd>
                                </div>
                              ))}
                            </dl>
                          )}
                        </div>

                        {/* Deduplicated feature list */}
                        {visibleFeatures.length > 0 && (
                          <ul className="mt-5 flex-1 space-y-2.5">
                            {visibleFeatures.map((feature) => (
                              <li
                                key={feature.id}
                                className={`flex items-start gap-2.5 text-sm leading-6 ${
                                  feature.included
                                    ? "text-[#1f1f1f]"
                                    : "text-[#666666] opacity-60"
                                }`}
                              >
                                <Check
                                  size={16}
                                  aria-hidden="true"
                                  className={`mt-1 shrink-0 ${
                                    feature.included
                                      ? "text-[#16a34a]"
                                      : "text-[#666666]"
                                  }`}
                                />
                                <span>{feature.featureText}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                        {visibleFeatures.length === 0 && <div className="flex-1" />}

                        <PublicButton
                          as={Link}
                          to="/quote"
                          variant={item.featured ? "primary" : "secondary"}
                          className="mt-6 w-full"
                        >
                          Get a free quote <ArrowUpRight size={16} />
                        </PublicButton>
                          </article>
                        </TiltCard>
                      </ScrollReveal>
                    );
                  })}
                </div>
                <p className="mt-6 text-center text-sm text-[var(--color-muted)]">
                  Timeline and payment terms are confirmed in your quote.
                </p>

                {/* Package comparison table (responsive horizontal scroll on narrow screens) */}
                <section className="mt-14">
                  <h2 className="mb-5 text-2xl font-semibold tracking-tight text-black">
                    Compare packages
                  </h2>
                  <div className="overflow-x-auto rounded-2xl border border-black/12 bg-white shadow-[0_14px_34px_-18px_rgba(0,0,0,0.12)]">
                    <table className="w-full min-w-[600px] text-left text-sm">
                      <thead className="border-b border-black/12 bg-[#f6f6f6]">
                        <tr>
                          <th className="px-5 py-3.5 font-semibold text-black">Package</th>
                          <th className="px-5 py-3.5 font-semibold text-black">Starting ({currency})</th>
                          <th className="px-5 py-3.5 font-semibold text-black">Revisions</th>
                          <th className="px-5 py-3.5 font-semibold text-black">Best for</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-black/10">
                        {packages.map((item) => {
                          const p = item.prices?.find((e) => e.currency === currency);
                          const meta = extractPackageMeta(item);
                          return (
                            <tr key={item.id}>
                              <td className="px-5 py-3.5 font-medium text-black">
                                {formatPackageTitle(item)}
                              </td>
                              <td className="px-5 py-3.5 font-mono text-[#404040]">
                                {item.customQuote
                                  ? "Custom"
                                  : p
                                    ? formatAmount(p.amount, currency)
                                    : "Ask for quote"}
                              </td>
                              <td className="px-5 py-3.5 text-[#404040]">
                                {meta.revisions === "Confirmed with quote" ? "—" : meta.revisions}
                              </td>
                              <td className="px-5 py-3.5 text-[#525252]">
                                {item.summary}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </section>

                {/* Maintenance & Technical Support (quotation-based — no invented price) */}
                <section className="mt-10 rounded-2xl border border-black/12 bg-white p-6 shadow-[0_14px_34px_-18px_rgba(0,0,0,0.12)] sm:p-8">
                  <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                    <div className="max-w-2xl">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-black/15 bg-[#f2f2f2] px-3 py-0.5 text-xs font-medium text-[#404040]">
                        <Wrench size={12} aria-hidden="true" /> Quotation-based
                      </span>
                      <h2 className="mt-3 text-xl font-semibold text-black">
                        Maintenance &amp; Technical Support
                      </h2>
                      <p className="mt-2 text-sm leading-6 text-[#525252]">
                        Bug fixes, security updates, dependency maintenance, performance checks, and technical support scoped to your existing React or Spring Boot application.
                      </p>
                    </div>
                    <PublicButton as={Link} to="/quote" variant="secondary" className="w-fit shrink-0">
                      Request maintenance quote <ArrowUpRight size={16} />
                    </PublicButton>
                  </div>
                </section>
              </>
            ) : (
              <EmptyState
                title="Pricing is being prepared"
                description="Custom project scopes and estimates are prepared upon inquiry."
                action={
                  <Link
                    to="/contact"
                    className="text-sm font-medium text-[var(--color-accent)] hover:text-[var(--color-ink)]"
                  >
                    Contact me
                  </Link>
                }
              />
            ))}
        </div>
      </PageShell>
    </>
  );
}

function BlogListing({ categorySlug }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const settings = usePublicSettings();
  const postsQuery = usePublicQuery("blog-posts", "/public/blog/posts");
  const categoriesQuery = usePublicQuery(
    "blog-categories",
    "/public/blog/categories",
  );
  const search = searchParams.get("q") || "";
  const tagSlug = searchParams.get("tag") || "";
  const category = (categoriesQuery.data || []).find(
    (item) => item.slug === categorySlug,
  );

  const categoriesWithPosts = useMemo(() => {
    const allPosts = postsQuery.data || [];
    return (categoriesQuery.data || []).filter((cat) =>
      allPosts.some((p) =>
        p.categories?.some((c) => c.slug === cat.slug || c.id === cat.id),
      ),
    );
  }, [categoriesQuery.data, postsQuery.data]);

  const posts = useMemo(
    () =>
      (postsQuery.data || []).filter((post) => {
        const matchesCategory =
          !categorySlug ||
          post.categories?.some((item) => item.slug === categorySlug);
        const matchesTag =
          !tagSlug || post.tags?.some((item) => item.slug === tagSlug);
        const text = `${post.title} ${post.excerpt || ""}`.toLowerCase();
        return (
          matchesCategory &&
          matchesTag &&
          (!search || text.includes(search.toLowerCase()))
        );
      }),
    [postsQuery.data, categorySlug, tagSlug, search],
  );

  const hasNoPosts = Boolean(
    !postsQuery.isPending && posts.length === 0,
  );
  const heading = categorySlug
    ? category?.name || "Category"
    : "Notes from the work.";
  const crumbs = categorySlug
    ? [
        { name: "Home", path: "/" },
        { name: "Blog", path: "/blog" },
        {
          name: category?.name || "Category",
          path: `/blog/category/${categorySlug}`,
        },
      ]
    : [
        { name: "Home", path: "/" },
        { name: "Blog", path: "/blog" },
      ];
  const breadcrumbs = breadcrumbSchema(crumbs, settings);

  return (
    <>
      <Seo
        title={
          categorySlug
            ? `${category?.name || "Category"} Articles | Eknath Changade`
            : "Java & Spring Boot Blog | Eknath Changade"
        }
        description={
          category?.description ||
          "Practical articles on building business websites, admin panels, booking systems, and REST APIs with Java, Spring Boot, and React."
        }
        noIndex={hasNoPosts}
        jsonLd={[breadcrumbs].filter(Boolean)}
      />
      <PageShell>
        <PageHeading
          title={heading}
          description={
            categorySlug
              ? category?.description || "Articles filed under this topic."
              : "Practical notes, lessons from projects, and ideas about building reliable software."
          }
        />
        <div className="mt-8 flex flex-col gap-4 border-b border-[var(--color-rule)] pb-6 sm:flex-row sm:items-center sm:justify-between">
          <label className="sr-only" htmlFor="blog-search">
            Search articles
          </label>
          {/* Fix: changed blog search input to rounded-full and text-base (16px) to match theme and prevent iOS zoom. */}
          <input
            id="blog-search"
            type="search"
            value={search}
            onChange={(event) => {
              const next = createSearchParams(searchParams);
              if (event.target.value) next.set("q", event.target.value);
              else next.delete("q");
              setSearchParams(next, { replace: true });
            }}
            placeholder="Search articles…"
            className="w-full rounded-full border border-black/15 bg-white px-5 py-2.5 text-base text-black outline-none placeholder:text-[#737373] focus:border-black sm:max-w-sm"
          />
          {categoriesWithPosts.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {categoriesWithPosts.map((item) => (
                <Link
                  key={item.id}
                  to={
                    categorySlug === item.slug
                      ? "/blog"
                      : `/blog/category/${item.slug}`
                  }
                  className={`rounded-[var(--radius-pill)] border px-3 py-1 text-xs transition-colors motion-reduce:transition-none ${categorySlug === item.slug ? "border-[var(--color-rule-2)] bg-[var(--color-paper-2)] text-[var(--color-ink)]" : "border-[var(--color-rule)] bg-[var(--color-paper)] text-[var(--color-muted)] hover:text-[var(--color-ink)]"}`}
                >
                  {item.name}
                </Link>
              ))}
            </div>
          )}
        </div>
        <div className="mt-8">
          <QueryState query={postsQuery} label="articles" />
          {!postsQuery.isPending &&
            !postsQuery.isError &&
            (posts.length ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {posts.map((post) => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>
            ) : (
              <EmptyState
                title="No articles match this view"
                description="Try a different search or choose another topic."
                action={
                  <Link
                    to="/blog"
                    className="text-sm font-medium text-[var(--color-accent)] hover:text-[var(--color-ink)]"
                  >
                    Show all articles
                  </Link>
                }
              />
            ))}
        </div>
      </PageShell>
    </>
  );
}

export function BlogPublicPage() {
  return <BlogListing />;
}
export function BlogCategoryPage() {
  const { slug } = useParams();
  return <BlogListing categorySlug={slug} />;
}

export function BlogDetailPage() {
  const { slug } = useParams();
  const query = usePublicQuery(
    ["blog-post", slug],
    `/public/blog/posts/${encodeURIComponent(slug)}`,
    { enabled: Boolean(slug) },
  );
  const postsQuery = usePublicQuery("blog-posts", "/public/blog/posts");
  const post = query.data;
  const related = (postsQuery.data || [])
    .filter(
      (entry) =>
        entry.id !== post?.id &&
        entry.categories?.some((category) =>
          post?.categories?.some(
            (postCategory) => postCategory.slug === category.slug,
          ),
        ),
    )
    .slice(0, 3);
  const wordCount =
    post?.contentHtml
      ?.replace(/<[^>]+>/g, " ")
      .split(/\s+/)
      .filter(Boolean).length || 0;
  const settings = usePublicSettings();
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Blog", path: "/blog" },
    { name: post?.title || "Article", path: `/blog/${slug}` },
  ];
  const breadcrumbs = breadcrumbSchema(crumbs, settings);
  const schema = post
    ? {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: post.title,
        description: post.seoDescription || post.excerpt,
        datePublished: post.publishedAt,
        dateModified: post.updatedAt || post.publishedAt,
        author: {
          "@type": "Person",
          name: "Eknath Changade",
          url: siteOrigin(settings) || DEFAULT_SITE_URL,
        },
        image: resolveSeoImageUrl(
          post.coverMediaId || "/profile.jpg",
          siteOrigin(settings),
        ),
        mainEntityOfPage: `${siteOrigin(settings).replace(/\/$/, "")}/blog/${post.slug}`,
      }
    : null;

  return (
    <>
      <Seo
        title={
          post?.seoTitle ||
          (post?.title ? `${post.title} | ${SITE_NAME}` : `Article Not Found | ${SITE_NAME}`)
        }
        description={
          post?.seoDescription ||
          post?.excerpt ||
          "Article by Eknath Changade on building reliable websites and web applications."
        }
        imageId={post?.coverMediaId}
        type="article"
        noIndex={!query.isPending && !post}
        jsonLd={[breadcrumbs, schema].filter(Boolean)}
      />
      <PageShell className="max-w-5xl">
        <Link
          to="/blog"
          className="mb-6 inline-flex items-center gap-1.5 text-sm text-[var(--color-muted)] hover:text-[var(--color-ink)] transition-colors motion-reduce:transition-none"
        >
          <ArrowLeft size={14} />
          All articles
        </Link>
        <QueryState query={query} label="article" />
        {!query.isPending &&
          !query.isError &&
          (post ? (
            <article>
              <header className="max-w-3xl">
                <div className="flex flex-wrap gap-2">
                  {post.categories?.map((category) => (
                    <Link
                      key={category.id}
                      to={`/blog/category/${category.slug}`}
                      className="rounded-[var(--radius-pill)] border border-[var(--color-rule-2)] bg-[var(--color-paper-2)] px-2.5 py-0.5 text-xs text-[var(--color-cool)]"
                    >
                      {category.name}
                    </Link>
                  ))}
                </div>
                <h1 className="mt-4 text-3xl font-medium leading-tight tracking-tight text-[var(--color-ink)] sm:text-4xl">
                  {post.title}
                </h1>
                {post.excerpt && (
                  <p className="mt-3 text-base leading-7 text-[var(--color-muted)]">
                    {post.excerpt}
                  </p>
                )}
                <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[var(--color-muted)]">
                  <span>By Eknath Changade</span>
                  <span>/</span>
                  <span className="font-mono">
                    {formatDate(post.publishedAt)}
                  </span>
                  <span>/</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock3 size={12} />
                    <span className="font-mono">
                      {Math.max(1, Math.ceil(wordCount / 220))}
                    </span>{" "}
                    min read
                  </span>
                </div>
              </header>
              {post.coverMediaId && (
                <div className="mt-8 aspect-[1.9/1] overflow-hidden rounded-2xl border border-[var(--color-rule)] bg-white">
                  <MediaImage
                    id={post.coverMediaId}
                    alt={post.title}
                    className="size-full object-cover"
                  />
                </div>
              )}
              <div className="mx-auto mt-8 max-w-3xl">
                <HtmlContent html={post.contentHtml} />
              </div>
              {post.tags?.length > 0 && (
                <div className="mx-auto mt-8 flex max-w-3xl flex-wrap gap-2 border-t border-[var(--color-rule)] pt-5">
                  {post.tags.map((tag) => (
                    <Link
                      key={tag.id}
                      to={`/blog?tag=${encodeURIComponent(tag.slug)}`}
                      className="rounded-[var(--radius-pill)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] px-2.5 py-1 text-xs text-[var(--color-muted)] hover:text-[var(--color-ink)] transition-colors motion-reduce:transition-none"
                    >
                      #{tag.name}
                    </Link>
                  ))}
                </div>
              )}
              <div className="mx-auto mt-10 max-w-3xl rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-6">
                <h3 className="font-medium text-[var(--color-ink)]">
                  Interested in this architecture?
                </h3>
                <p className="mt-1 text-sm text-[var(--color-muted)]">
                  Explore real-world software applications in the portfolio, or
                  reach out to discuss a collaboration.
                </p>
                <div className="mt-4 flex flex-wrap gap-4 text-sm font-medium">
                  <Link
                    to="/portfolio"
                    className="inline-flex items-center gap-1.5 text-[var(--color-accent)] hover:text-[var(--color-ink)] transition-colors motion-reduce:transition-none"
                  >
                    Browse portfolio <ArrowRight size={14} />
                  </Link>
                  <span className="text-[var(--color-rule-2)]">/</span>
                  <Link
                    to="/contact"
                    className="inline-flex items-center gap-1.5 text-[var(--color-accent)] hover:text-[var(--color-ink)] transition-colors motion-reduce:transition-none"
                  >
                    Contact Eknath <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
              {related.length > 0 && (
                <section className="mt-14 border-t border-[var(--color-rule)] pt-8">
                  <SectionHeading title="Related articles." />
                  <div className="grid gap-4 md:grid-cols-3">
                    {related.map((entry) => (
                      <PostCard key={entry.id} post={entry} />
                    ))}
                  </div>
                </section>
              )}
            </article>
          ) : (
            <EmptyState
              title="Article not found"
              description="This article may have been unpublished or moved."
              action={
                <Link
                  to="/blog"
                  className="text-sm font-medium text-[var(--color-accent)] hover:text-[var(--color-ink)]"
                >
                  Browse writing
                </Link>
              }
            />
          ))}
      </PageShell>
    </>
  );
}

// shortcut: mirrored from backend/src/utils/validators.js because Vercel builds frontend/ standalone without backend/.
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

function isOriginalEmail(email) {
  if (!email || !email.includes("@")) return false;
  const parts = email.trim().toLowerCase().split("@");
  if (parts.length !== 2) return false;
  const [local, domain] = parts;
  if (!local || !domain || local.length > 64) return false;
  if (DISPOSABLE_EMAIL_DOMAINS.has(domain) || FAKE_EMAIL_DOMAINS.has(domain))
    return false;
  for (const d of DISPOSABLE_EMAIL_DOMAINS) {
    if (domain.endsWith(`.${d}`)) return false;
  }
  for (const f of FAKE_EMAIL_DOMAINS) {
    if (domain.endsWith(`.${f}`)) return false;
  }
  return true;
}

const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter at least 2 characters.")
    .max(120, "Keep the name under 120 characters."),
  email: z
    .string()
    .trim()
    .email("Enter a valid email address.")
    .max(254, "Email is too long.")
    .refine(
      isOriginalEmail,
      "Temporary, disposable, or fake email addresses are not accepted. Please enter your real email address.",
    ),
  phone: z
    .string()
    .trim()
    .max(40, "Keep the phone number under 40 characters.")
    .optional()
    .or(z.literal("")),
  company: z
    .string()
    .trim()
    .max(160, "Keep the company name under 160 characters.")
    .optional()
    .or(z.literal("")),
  message: z
    .string()
    .trim()
    .min(20, "Add a little more detail (at least 20 characters).")
    .max(5000, "Keep the message under 5,000 characters."),
  website: z.string().optional(),
});

const quoteSchema = contactSchema.extend({
  projectTitle: z.string().trim().max(200).optional().or(z.literal("")),
  projectType: z.string().trim().min(2, "Choose or enter a project type."),
  requiredFeatures: z.string().trim().max(2000).optional().or(z.literal("")),
  budgetRange: z.string().trim().max(120).optional().or(z.literal("")),
  budgetAmount: z.number().nonnegative("Budget cannot be negative.").optional(),
  currency: z.enum(["INR", "USD"]),
  expectedStartDate: z.string().optional(),
  expectedCompletionDate: z.string().optional(),
  attachments: z
    .custom((files) => {
      if (!files?.length) return true;
      return (
        files.length <= 5 &&
        Array.from(files).every((file) => {
          const supported = [
            "image/png",
            "image/jpeg",
            "image/gif",
            "image/webp",
            "application/pdf",
          ].includes(file.type);
          const limit = file.type === "application/pdf" ? 10 : 5;
          return supported && file.size <= limit * 1024 * 1024;
        })
      );
    }, "Use up to 5 PNG, JPEG, GIF, WebP, or PDF files. Images can be up to 5 MB; PDFs can be up to 10 MB.")
    .optional(),
});

const QUOTE_STEPS = [
  { id: 0, label: "Client Details", fields: ["name", "email", "phone", "company"] },
  { id: 1, label: "Project Details", fields: ["projectTitle", "projectType", "message", "requiredFeatures"] },
  { id: 2, label: "Budget & Timeline", fields: ["budgetRange", "budgetAmount", "currency", "expectedStartDate", "expectedCompletionDate"] },
  { id: 3, label: "Attachments", fields: ["attachments"] },
  { id: 4, label: "Review & Submit", fields: [] },
];

function FormField({
  label,
  error,
  hint,
  as: Tag = "input",
  className = "",
  children,
  ...props
}) {
  const id = props.id || props.name;
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="block text-xs font-medium text-[var(--color-ink)]"
      >
        {label}
      </label>
      <Tag
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={
          error ? `${id}-error` : hint ? `${id}-hint` : undefined
        }
        // Fix: styled file upload button cleanly and kept 16px text size on all form fields.
        className={`w-full min-w-0 max-w-full rounded-xl border bg-white px-4 py-3 text-base text-black outline-none placeholder:text-[#737373] transition-colors motion-reduce:transition-none file:mr-3 file:rounded-full file:border-0 file:bg-black file:px-4 file:py-1.5 file:text-sm file:font-medium file:text-white hover:file:bg-[#262626] focus:border-black focus-visible:outline-2 focus-visible:outline-black disabled:cursor-not-allowed disabled:opacity-50 ${
          error
            ? "border-[var(--color-bad)] focus:border-[var(--color-bad)] focus-visible:outline-[var(--color-bad)]"
            : "border-[var(--color-rule)]"
        } ${className}`}
        {...props}
      >
        {children}
      </Tag>
      {error && (
        <span
          id={`${id}-error`}
          role="alert"
          className="block text-xs text-[var(--color-bad)]"
        >
          {error}
        </span>
      )}
      {hint && !error && (
        <span
          id={`${id}-hint`}
          className="block text-xs text-[var(--color-muted)]"
        >
          {hint}
        </span>
      )}
    </div>
  );
}

function TurnstileWidget({ siteKey, action, onToken, onError, resetKey }) {
  const container = useRef(null);
  useEffect(() => {
    let widgetId;
    let active = true;
    const render = () => {
      if (!active || !window.turnstile || !container.current || widgetId)
        return;
      widgetId = window.turnstile.render(container.current, {
        sitekey: siteKey,
        action,
        callback: onToken,
        "expired-callback": () => onToken(""),
        "error-callback": onError,
      });
    };
    let script = document.querySelector("script[data-turnstile-widget]");
    if (window.turnstile) {
      render();
    } else {
      if (!script) {
        script = document.createElement("script");
        script.src =
          "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
        script.async = true;
        script.defer = true;
        script.dataset.turnstileWidget = "true";
        document.head.appendChild(script);
      }
      script.addEventListener("load", render);
      script.addEventListener("error", onError);
    }
    return () => {
      active = false;
      if (script) {
        script.removeEventListener("load", render);
        script.removeEventListener("error", onError);
      }
      if (widgetId && window.turnstile) window.turnstile.remove(widgetId);
    };
  }, [siteKey, action, onToken, onError, resetKey]);
  return <div ref={container} aria-label="Spam protection challenge" />;
}

function InquiryForm({ quote = false }) {
  const { settings } = useOutletContext() || {};
  const config = usePublicQuery("inquiry-config", "/public/inquiries/config");
  const [receipt, setReceipt] = useState(null);
  const [formError, setFormError] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [captchaLoadError, setCaptchaLoadError] = useState(false);
  const [captchaReset, setCaptchaReset] = useState(0);
  const [step, setStep] = useState(0);
  const receiveToken = useCallback((token) => {
    setTurnstileToken(token);
    setCaptchaLoadError(false);
  }, []);
  const failCaptcha = useCallback(() => {
    setTurnstileToken("");
    setCaptchaLoadError(true);
  }, []);
  const {
    register,
    handleSubmit,
    reset,
    trigger,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(quote ? quoteSchema : contactSchema),
    mode: "onBlur",
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      company: "",
      message: "",
      projectTitle: "",
      projectType: "",
      requiredFeatures: "",
      budgetRange: "",
      budgetAmount: undefined,
      currency: settings?.defaultCurrency === "USD" ? "USD" : "INR",
      expectedStartDate: "",
      expectedCompletionDate: "",
      website: "",
    },
  });
  const handleNextStep = async () => {
    const fields = QUOTE_STEPS[step]?.fields || [];
    const valid = fields.length === 0 ? true : await trigger(fields);
    if (valid) setStep((s) => Math.min(QUOTE_STEPS.length - 1, s + 1));
  };
  const onSubmit = async (values) => {
    setFormError("");
    if (config.isError) {
      setFormError("The form service is unavailable. Please try again later.");
      return;
    }
    if (
      config.data?.turnstileEnabled &&
      (!turnstileToken || captchaLoadError)
    ) {
      setFormError("Complete the spam protection challenge before sending.");
      return;
    }
    const payload = new FormData();
    payload.append("name", values.name);
    payload.append("email", values.email);
    payload.append("phone", values.phone || "");
    payload.append("company", values.company || "");
    payload.append("description", values.message);
    payload.append("website", values.website || "");
    payload.append("turnstileToken", turnstileToken);
    if (quote) {
      payload.append("projectType", values.projectType);
      if (values.projectTitle) payload.append("projectTitle", values.projectTitle);
      if (values.requiredFeatures) payload.append("requiredFeatures", values.requiredFeatures);
      if (values.budgetRange) payload.append("budgetRange", values.budgetRange);
      payload.append("currency", values.currency);
      if (values.budgetAmount !== undefined)
        payload.append("budgetAmount", String(values.budgetAmount));
      if (values.expectedStartDate)
        payload.append("expectedStartDate", values.expectedStartDate);
      if (values.expectedCompletionDate)
        payload.append("expectedCompletionDate", values.expectedCompletionDate);
      for (const file of Array.from(values.attachments || []))
        payload.append("attachments", file);
    }
    try {
      const { data } = await apiClient.post(
        `/public/inquiries/${quote ? "quote" : "contact"}`,
        payload,
      );
      trackConversionEvent(quote ? "QUOTE_SUBMIT" : "CONTACT_SUBMIT", {
        label: quote ? values.projectType : "contact",
      });
      setReceipt(data.data);
      reset();
      setStep(0);
      setTurnstileToken("");
      setCaptchaReset((value) => value + 1);
    } catch (error) {
      setFormError(
        apiErrorMessage(
          error,
          "Your message could not be sent. Please try again.",
        ),
      );
      setTurnstileToken("");
      setCaptchaReset((value) => value + 1);
    }
  };
  const name = register("name");
  const email = register("email");
  const phone = register("phone");
  const company = register("company");
  const message = register("message");
  const showStep = (idx) => !quote || step === idx;
  const reviewValues = quote && step === 4 ? getValues() : null;

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {quote && (
        <div className="space-y-3" aria-label="Quote form progress">
          <div className="flex items-center justify-between text-xs font-medium text-[#525252]">
            <span>
              Step {step + 1} of {QUOTE_STEPS.length}: {QUOTE_STEPS[step].label}
            </span>
            <span>{Math.round(((step + 1) / QUOTE_STEPS.length) * 100)}%</span>
          </div>
          <div
            role="progressbar"
            aria-valuenow={step + 1}
            aria-valuemin={1}
            aria-valuemax={QUOTE_STEPS.length}
            aria-label={`Step ${step + 1} of ${QUOTE_STEPS.length}`}
            className="grid grid-cols-5 gap-1.5"
          >
            {QUOTE_STEPS.map((s) => (
              <button
                key={s.id}
                type="button"
                disabled={s.id > step}
                onClick={() => s.id <= step && setStep(s.id)}
                title={s.label}
                aria-label={`Go to step ${s.id + 1}: ${s.label}`}
                className={`h-2 rounded-full transition-colors disabled:cursor-default ${
                  s.id <= step ? "bg-black" : "bg-[#e5e5e5]"
                }`}
              />
            ))}
          </div>
        </div>
      )}
      {receipt && (
        <div
          role="status"
          className="rounded-[var(--radius-card)] border border-[var(--color-ok)] bg-[var(--color-ok-soft)] p-4 text-sm text-[var(--color-ink)]"
        >
          {receipt.message}
          {receipt.inquiryNumber && (
            <span className="mt-1 block text-xs">
              Reference: {receipt.inquiryNumber}
            </span>
          )}
        </div>
      )}
      {formError && (
        <p
          role="alert"
          className="rounded-md border border-[var(--color-bad)] bg-[var(--color-bad-soft)] p-3 text-sm text-[var(--color-bad)]"
        >
          {formError}
        </p>
      )}
      <div
        className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden"
        aria-hidden="true"
      >
        <label htmlFor="website">Leave this field empty</label>
        <input
          id="website"
          tabIndex={-1}
          autoComplete="off"
          {...register("website")}
        />
      </div>

      {/* Step 1: Client Details (always visible on Contact form) */}
      <div className={showStep(0) ? "space-y-4" : "hidden"}>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Your name"
            error={errors.name?.message}
            autoComplete="name"
            placeholder="Name"
            {...name}
          />
          <FormField
            label="Email address"
            type="email"
            error={errors.email?.message}
            autoComplete="email"
            placeholder="you@example.com"
            {...email}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Phone (optional)"
            type="tel"
            error={errors.phone?.message}
            autoComplete="tel"
            placeholder="+91…"
            {...phone}
          />
          <FormField
            label="Company (optional)"
            error={errors.company?.message}
            autoComplete="organization"
            placeholder="Company or team"
            {...company}
          />
        </div>
      </div>

      {/* Step 2: Project Details (message visible on Contact form) */}
      <div className={!quote || step === 1 ? "space-y-4" : "hidden"}>
        {quote && (
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label="Project title (optional)"
              error={errors.projectTitle?.message}
              placeholder="e.g., Clinic booking portal"
              {...register("projectTitle")}
            />
            <FormField
              label="Project category"
              error={errors.projectType?.message}
              placeholder="Website, admin panel, API…"
              {...register("projectType")}
            />
          </div>
        )}
        <FormField
          label={quote ? "Project details" : "How can I help?"}
          as="textarea"
          rows={5}
          error={errors.message?.message}
          placeholder={
            quote
              ? "What are you hoping to build, and what would success look like?"
              : "Share a little about what you have in mind…"
          }
          {...message}
        />
        {quote && (
          <FormField
            label="Required features (optional)"
            as="textarea"
            rows={3}
            error={errors.requiredFeatures?.message}
            placeholder="Login, dashboard, booking form, reports, REST API…"
            {...register("requiredFeatures")}
          />
        )}
      </div>

      {/* Step 3: Budget & Timeline (Quote only) */}
      {quote && (
        <div className={step === 2 ? "grid gap-4 sm:grid-cols-2" : "hidden"}>
          <FormField
            label="Budget range (optional)"
            as="select"
            error={errors.budgetRange?.message}
            {...register("budgetRange")}
          >
            <option value="">Select a range (optional)</option>
            <option value="Under ₹15,000 / $200">Under ₹15,000 / $200</option>
            <option value="₹15,000 – ₹35,000 / $200 – $500">₹15,000 – ₹35,000 / $200 – $500</option>
            <option value="₹35,000 – ₹75,000 / $500 – $1,000">₹35,000 – ₹75,000 / $500 – $1,000</option>
            <option value="₹75,000+ / $1,000+">₹75,000+ / $1,000+</option>
          </FormField>
          <FormField
            label="Budget amount (optional)"
            type="number"
            min="0"
            step="0.01"
            error={errors.budgetAmount?.message}
            hint="Enter an approximate amount."
            {...register("budgetAmount", {
              setValueAs: (value) => (value === "" ? undefined : Number(value)),
            })}
          />
          <FormField
            label="Currency"
            as="select"
            error={errors.currency?.message}
            {...register("currency")}
          >
            <option value="INR">INR (Indian rupee)</option>
            <option value="USD">USD (US dollar)</option>
          </FormField>
          <FormField
            label="Expected start date (optional)"
            type="date"
            error={errors.expectedStartDate?.message}
            {...register("expectedStartDate")}
          />
          <FormField
            label="Project deadline (optional)"
            type="date"
            error={errors.expectedCompletionDate?.message}
            {...register("expectedCompletionDate")}
          />
        </div>
      )}

      {/* Step 4: Attachments (Quote only) */}
      {quote && (
        <div className={step === 3 ? "space-y-4" : "hidden"}>
          <FormField
            label="Attachments (optional)"
            type="file"
            multiple
            accept="image/png,image/jpeg,image/gif,image/webp,application/pdf"
            hint="Up to 5 files. Images up to 5 MB; PDFs up to 10 MB each."
            error={errors.attachments?.message}
            {...register("attachments")}
          />
        </div>
      )}

      {/* Step 5: Review & Submit (Quote only) */}
      {quote && step === 4 && reviewValues && (
        <div className="space-y-3 rounded-2xl border border-black/12 bg-[#f6f6f6] p-5 text-sm">
          <h3 className="text-base font-semibold text-black">Review your request</h3>
          <dl className="grid gap-2.5 sm:grid-cols-2">
            <div>
              <dt className="text-xs text-[#525252]">Name</dt>
              <dd className="font-medium text-black">{reviewValues.name || "—"}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#525252]">Email</dt>
              <dd className="break-all font-medium text-black">{reviewValues.email || "—"}</dd>
            </div>
            {reviewValues.phone && (
              <div>
                <dt className="text-xs text-[#525252]">Phone</dt>
                <dd className="font-medium text-black">{reviewValues.phone}</dd>
              </div>
            )}
            {reviewValues.company && (
              <div>
                <dt className="text-xs text-[#525252]">Company</dt>
                <dd className="font-medium text-black">{reviewValues.company}</dd>
              </div>
            )}
            {reviewValues.projectTitle && (
              <div>
                <dt className="text-xs text-[#525252]">Project title</dt>
                <dd className="font-medium text-black">{reviewValues.projectTitle}</dd>
              </div>
            )}
            <div>
              <dt className="text-xs text-[#525252]">Project category</dt>
              <dd className="font-medium text-black">{reviewValues.projectType || "—"}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#525252]">Currency / Budget</dt>
              <dd className="font-medium text-black">
                {reviewValues.currency}
                {reviewValues.budgetRange ? ` · ${reviewValues.budgetRange}` : ""}
                {reviewValues.budgetAmount ? ` (${reviewValues.budgetAmount})` : ""}
              </dd>
            </div>
            {(reviewValues.expectedStartDate || reviewValues.expectedCompletionDate) && (
              <div>
                <dt className="text-xs text-[#525252]">Timeline</dt>
                <dd className="font-medium text-black">
                  {reviewValues.expectedStartDate || "TBD"} →{" "}
                  {reviewValues.expectedCompletionDate || "TBD"}
                </dd>
              </div>
            )}
            <div className="sm:col-span-2">
              <dt className="text-xs text-[#525252]">Project details</dt>
              <dd className="mt-0.5 whitespace-pre-wrap text-[#404040]">
                {reviewValues.message || "—"}
              </dd>
            </div>
            {reviewValues.requiredFeatures && (
              <div className="sm:col-span-2">
                <dt className="text-xs text-[#525252]">Required features</dt>
                <dd className="mt-0.5 whitespace-pre-wrap text-[#404040]">
                  {reviewValues.requiredFeatures}
                </dd>
              </div>
            )}
            <div className="sm:col-span-2">
              <dt className="text-xs text-[#525252]">Attachments</dt>
              <dd className="font-medium text-black">
                {reviewValues.attachments?.length
                  ? `${reviewValues.attachments.length} file(s) attached`
                  : "None"}
              </dd>
            </div>
          </dl>
        </div>
      )}

      {(!quote || step === 4) && config.data?.turnstileEnabled && (
        <div>
          <TurnstileWidget
            key={captchaReset}
            siteKey={config.data.turnstileSiteKey}
            action={quote ? "quote" : "contact"}
            onToken={receiveToken}
            onError={failCaptcha}
            resetKey={captchaReset}
          />
          {captchaLoadError && (
            <p role="alert" className="mt-2 text-xs text-[var(--color-bad)]">
              Spam protection could not load. Refresh the page and try again.
            </p>
          )}
        </div>
      )}

      <div className="flex flex-col gap-3 border-t border-[var(--color-rule)] pt-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          {quote && step > 0 && (
            <PublicButton
              type="button"
              variant="secondary"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
            >
              <ArrowLeft size={16} /> Back
            </PublicButton>
          )}
          {quote && step < QUOTE_STEPS.length - 1 ? (
            <PublicButton type="button" onClick={handleNextStep}>
              Next <ArrowRight size={16} />
            </PublicButton>
          ) : (
            <PublicButton
              disabled={isSubmitting || config.isPending || config.isError}
              type="submit"
            >
              {isSubmitting
                ? "Sending…"
                : quote
                  ? "Send quote request"
                  : "Send message"}
              <ArrowRight size={16} />
            </PublicButton>
          )}
        </div>
        <p className="text-xs text-[var(--color-muted)]">
          Your message is sent securely to the site owner.
        </p>
      </div>
    </form>
  );
}

export function ContactPage() {
  const { settings, profile } = useOutletContext() || {};
  const contactEmail = settings?.contactEmail || profile?.email || DEFAULT_CONTACT_EMAIL;
  const whatsappUrl = resolveWhatsAppUrl(profile);
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Contact", path: "/contact" },
  ];
  const breadcrumbs = breadcrumbSchema(crumbs, settings);

  return (
    <>
      <Seo
        title="Contact Eknath Changade | Freelance Java & React Developer"
        description="Get in touch with Eknath Changade in Pune for business websites, admin panels, booking/order systems, and REST APIs."
        jsonLd={[breadcrumbs].filter(Boolean)}
      />
      <PageShell>
        {/* Fix: upgraded ContactPage cards to unified #111111 glass style and reused WhatsAppBadgeIcon. */}
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
          <section>
            <PageHeading
              title="Start with a conversation."
              description="Tell me about your business website, admin panel, or app idea. You can email, WhatsApp, or use the form."
            />
            <div className="mt-8 space-y-3">
              {contactEmail && (
                <a
                  href={`mailto:${contactEmail}`}
                  onClick={() => trackConversionEvent("EMAIL_CLICK", { label: "contact_page_email" })}
                  className="flex items-center gap-3.5 rounded-2xl border border-black/12 bg-white p-4 shadow-[0_12px_28px_-18px_rgba(0,0,0,0.12)] transition-colors motion-reduce:transition-none hover:border-black/45 hover:bg-[#ededed]"
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[linear-gradient(135deg,#000000_0%,#333333_100%)] text-white">
                    <Mail size={18} />
                  </span>
                  <span>
                    <span className="block text-xs text-[#525252]">
                      Email
                    </span>
                    <span className="mt-0.5 block break-all text-base font-medium text-black">
                      {contactEmail}
                    </span>
                  </span>
                </a>
              )}
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackConversionEvent("WHATSAPP_CLICK", { label: "contact_page_whatsapp" })}
                  className="flex items-center gap-3.5 rounded-2xl border border-black/18 bg-white p-4 shadow-[0_12px_28px_-18px_rgba(0,0,0,0.12)] transition-colors motion-reduce:transition-none hover:border-black/45 hover:bg-[#ededed]"
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#16a34a]/12 text-[#16a34a] ring-1 ring-[#16a34a]/30">
                    <WhatsAppBadgeIcon className="size-5" />
                  </span>
                  <span>
                    <span className="block text-xs text-[#525252]">
                      WhatsApp
                    </span>
                    <span className="mt-0.5 block text-base font-medium text-black">
                      Chat on WhatsApp
                    </span>
                  </span>
                </a>
              )}
              <a
                href={resolveLinkedInUrl(profile)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackConversionEvent("CTA_CLICK", { label: "contact_page_linkedin" })}
                className="flex items-center gap-3.5 rounded-2xl border border-black/12 bg-white p-4 shadow-[0_12px_28px_-18px_rgba(0,0,0,0.12)] transition-colors motion-reduce:transition-none hover:border-black/45 hover:bg-[#ededed]"
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#f2f2f2] text-black ring-1 ring-black/15">
                  <ExternalLink size={18} />
                </span>
                <span>
                  <span className="block text-xs text-[#525252]">
                    LinkedIn
                  </span>
                  <span className="mt-0.5 block text-base font-medium text-black">
                    Connect on LinkedIn
                  </span>
                </span>
              </a>
              <p className="flex items-center gap-2 px-1 text-sm text-[#525252]">
                <MapPin size={15} className="text-black" />
                {profile?.location || "Pune, Maharashtra, India"}
                {profile?.timezone ? `, ${profile.timezone}` : ""}
              </p>
            </div>
          </section>
          <section className="rounded-2xl border border-black/12 bg-white p-6 shadow-[0_18px_42px_-20px_rgba(0,0,0,0.12)] sm:p-8">
            <h2 className="mb-5 text-xl font-semibold text-black">
              Send a note
            </h2>
            <InquiryForm />
          </section>
        </div>
      </PageShell>
    </>
  );
}

export function QuotePage() {
  const { settings, profile } = useOutletContext() || {};
  const contactEmail = settings?.contactEmail || profile?.email || DEFAULT_CONTACT_EMAIL;
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Get a Quote", path: "/quote" },
  ];
  const breadcrumbs = breadcrumbSchema(crumbs, settings);

  return (
    <>
      <Seo
        title="Request a Project Quote | Eknath Changade"
        description="Share your software requirements and request a tailored quote for Java, Spring Boot, or full stack web development from Eknath Changade."
        jsonLd={[breadcrumbs].filter(Boolean)}
      />
      <PageShell>
        {/* Fix: aligned QuotePage container width (max-w-7xl) and cards with ContactPage #111111 style. */}
        <div className="grid gap-10 lg:grid-cols-[0.78fr_1.22fr] lg:gap-14">
          <section>
            <PageHeading
              title="Tell me about the work."
              description="A few details help shape a useful first conversation and a realistic project plan."
            />
            <div className="mt-8 rounded-2xl border border-black/12 bg-white p-6 shadow-[0_14px_34px_-18px_rgba(0,0,0,0.12)]">
              <p className="text-base font-semibold text-black">
                What happens next
              </p>
              <p className="mt-2 text-sm leading-6 text-[#525252]">
                We can discuss the goals, timeline, and a practical first phase
                together.
              </p>
              {contactEmail && (
                <a
                  href={`mailto:${contactEmail}`}
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-[#404040] transition-colors motion-reduce:transition-none hover:text-black"
                >
                  Email directly <ArrowUpRight size={15} />
                </a>
              )}
            </div>
          </section>
          <section className="rounded-2xl border border-black/12 bg-white p-6 shadow-[0_18px_42px_-20px_rgba(0,0,0,0.12)] sm:p-8">
            <h2 className="mb-5 text-xl font-semibold text-black">
              Project details
            </h2>
            <InquiryForm quote />
          </section>
        </div>
      </PageShell>
    </>
  );
}

export function PrivacyPage() {
  const settings = usePublicSettings();
  const contactEmail = settings?.contactEmail || DEFAULT_CONTACT_EMAIL;
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Privacy Policy", path: "/privacy" },
  ];
  const breadcrumbs = breadcrumbSchema(crumbs, settings);

  return (
    <>
      <Seo
        title={`Privacy Policy | ${SITE_NAME}`}
        description="How this website handles contact and quote forms, file attachments, Google Tag Manager, analytics, cookies, and spam protection."
        jsonLd={[breadcrumbs].filter(Boolean)}
      />
      <PageShell>
        <PageHeading
          title="Privacy policy."
          description="Clear information about what this website collects, the tools it loads, and how your files and messages are handled."
        />
        <div className="mt-8 max-w-3xl space-y-6">
          {/* Fix: unified PrivacyPage containers with #111111 glass style. */}
          {settings?.privacyPolicyHtml ? (
            <section className="rounded-2xl border border-black/12 bg-white p-6 shadow-[0_14px_34px_-18px_rgba(0,0,0,0.12)] sm:p-8">
              <HtmlContent html={settings.privacyPolicyHtml} />
            </section>
          ) : (
            <section className="rounded-2xl border border-black/12 bg-white p-6 shadow-[0_14px_34px_-18px_rgba(0,0,0,0.12)] sm:p-8">
              <div className="rich-content">
                <h2>Contact &amp; quote forms</h2>
                <p>
                  When you submit the Contact or Quote form, this website collects the details you enter — such as your name, email address, phone number, company, project type, optional budget or timeline, and message — so I can respond to your inquiry and prepare a quote. Your contact information is never sold or shared for third-party marketing.
                </p>

                <h2>File attachments</h2>
                <p>
                  The Quote form allows optional file attachments (up to 5 files: PNG, JPEG, GIF, WebP images up to 5 MB each, or PDF documents up to 10 MB each). Attached files are uploaded over HTTPS and used only to review your project request. Please avoid uploading passwords, government IDs, or payment details. Email{" "}
                  <a href={`mailto:${contactEmail}`}>{contactEmail}</a>{" "}
                  if you want submitted inquiry data or attachments deleted.
                </p>

                <h2>Google Tag Manager, analytics &amp; cookies</h2>
                <p>
                  This website loads Google Tag Manager (container ID{" "}
                  <code className="font-mono text-xs">{GTM_CONTAINER_ID}</code>) and{" "}
                  <code className="font-mono text-xs">gtag.js</code> to measure page views and site usage. Tags configured inside Google Tag Manager (such as Google Analytics) may set cookies in your browser (for example,{" "}
                  <code className="font-mono text-xs">_ga</code> and{" "}
                  <code className="font-mono text-xs">_ga_*</code>) and send technical request data such as the page URL, page title, referrer, browser type, and approximate location to Google.
                </p>
                <p>
                  This site also sends basic first-party pageview events (page path, page title, and referrer) to its own analytics endpoint (<code className="font-mono text-xs">/api/v1/public/analytics/track</code>) to understand which pages are visited.
                </p>
                <p>
                  You can block or clear cookies at any time using your browser settings or a content blocker extension.
                </p>

                <h2>Spam protection</h2>
                <p>
                  When enabled on the server, forms use Cloudflare Turnstile to prevent automated spam. Turnstile may inspect basic browser signals to verify that a submission is made by a person.
                </p>

                <h2>Your choices &amp; contact</h2>
                <p>
                  For questions about this privacy policy or to request access or deletion of your inquiry details or attachments, contact{" "}
                  <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.
                </p>
              </div>
            </section>
          )}
        </div>
      </PageShell>
    </>
  );
}

export function ResumePage() {
  const { settings, profile } = useOutletContext() || {};
  const projectsQuery = usePublicQuery("portfolio", "/public/portfolio");
  const projects = Array.isArray(projectsQuery.data) ? projectsQuery.data : [];
  const contactEmail = settings?.contactEmail || profile?.email || DEFAULT_CONTACT_EMAIL;
  const linkedinUrl = resolveLinkedInUrl(profile);
  const resumeUrl = profile?.resumeMediaId
    ? publicMediaUrl(profile.resumeMediaId)
    : "/resume.pdf";
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Resume", path: "/resume" },
  ];
  const breadcrumbs = breadcrumbSchema(crumbs, settings);

  return (
    <>
      <Seo
        title={`Resume — ${SITE_NAME} | Full Stack Java Developer`}
        description="Verified resume, experience at Accure Softech Pvt Ltd, education, SEED Infotech training, technical skills, and projects of Eknath Changade."
        jsonLd={[socialSchema(profile, settings), breadcrumbs].filter(Boolean)}
      />
      <PageShell className="space-y-10">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <PageHeading
            title={profile?.fullName || SITE_NAME}
            description="Full Stack Java Developer · Pune, Maharashtra, India"
          />
          <a
            href={resumeUrl}
            download="Eknath_Changade_Resume.pdf"
            onClick={() => trackConversionEvent("RESUME_DOWNLOAD", { label: "resume_page_pdf" })}
            className="inline-flex min-h-11 w-fit shrink-0 items-center gap-2 rounded-full bg-black px-6 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#262626]"
          >
            <ArrowDown size={16} aria-hidden="true" />
            Download PDF
          </a>
        </div>

        <section className="rounded-2xl border border-black/12 bg-white p-6 shadow-[0_14px_34px_-18px_rgba(0,0,0,0.12)] sm:p-8">
          <h2 className="text-xl font-semibold text-black">Professional summary</h2>
          <p className="mt-3 max-w-3xl text-base leading-7 text-[#404040]">
            Full Stack Java Developer based in Pune, Maharashtra, India, currently working as Software Engineer – Full Stack Java &amp; DevOps at Accure Softech Pvt Ltd. Focused on building scalable, secure, and maintainable web applications using Java, Spring Boot, Spring Security, Hibernate, MySQL, MongoDB, and React.js.
          </p>
          <div className="mt-4 flex flex-wrap gap-4 text-sm text-[#525252]">
            {contactEmail && (
              <a
                href={`mailto:${contactEmail}`}
                onClick={() => trackConversionEvent("EMAIL_CLICK", { label: "resume_email" })}
                className="inline-flex items-center gap-1.5 hover:text-black"
              >
                <Mail size={15} /> {contactEmail}
              </a>
            )}
            <a
              href={linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-black"
            >
              <ExternalLink size={15} /> LinkedIn
            </a>
            <span className="inline-flex items-center gap-1.5">
              <MapPin size={15} /> Pune, Maharashtra, India
            </span>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-black/12 bg-white p-6 sm:p-7">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-black">
              <Briefcase size={18} /> Experience
            </h2>
            <div className="mt-4 space-y-4">
              {VERIFIED_EXPERIENCE.map((exp) => (
                <div key={exp.id}>
                  <p className="text-base font-semibold text-black">{exp.roleTitle}</p>
                  <p className="text-sm font-medium text-[#404040]">{exp.company}</p>
                  <p className="text-xs text-[#525252]">{exp.period}</p>
                  <p className="mt-1.5 text-sm leading-6 text-[#525252]">{exp.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-black/12 bg-white p-6 sm:p-7">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-black">
              <GraduationCap size={18} /> Education &amp; Training
            </h2>
            <div className="mt-4 space-y-4">
              {VERIFIED_EDUCATION.map((edu) => (
                <div key={edu.id}>
                  <p className="text-base font-semibold text-black">{edu.degree}</p>
                  <p className="text-sm font-medium text-[#404040]">{edu.institution}</p>
                  <p className="text-xs text-[#525252]">{edu.period}</p>
                  <p className="mt-1 text-sm text-[#525252]">{edu.description}</p>
                </div>
              ))}
              {VERIFIED_TRAINING.map((trn) => (
                <div key={trn.id} className="border-t border-black/10 pt-3">
                  <p className="text-base font-semibold text-black">{trn.program}</p>
                  <p className="text-sm font-medium text-[#404040]">{trn.institution}</p>
                  <p className="mt-1 text-sm text-[#525252]">{trn.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-black/12 bg-white p-6 sm:p-7">
          <h2 className="text-lg font-semibold text-black">Technical skills</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {VERIFIED_SKILL_GROUPS.map((group) => (
              <div key={group.category}>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-[#525252]">
                  {group.category}
                </h3>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {group.items.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg border border-black/12 bg-[#f2f2f2] px-2.5 py-1 text-xs font-medium text-[#404040]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {projects.length > 0 && (
          <section className="rounded-2xl border border-black/12 bg-white p-6 sm:p-7">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-lg font-semibold text-black">Projects</h2>
              <Link to="/portfolio" className="text-sm font-medium text-[var(--color-accent)] hover:underline">
                View case studies →
              </Link>
            </div>
            <ul className="mt-4 divide-y divide-black/10">
              {projects.map((p) => (
                <li key={p.id} className="py-3.5 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link to={`/portfolio/${p.slug}`} className="text-base font-semibold text-black hover:underline">
                      {p.title}
                    </Link>
                    {p.projectType && (
                      <span className="text-xs text-[#525252]">{p.projectType}</span>
                    )}
                  </div>
                  {p.shortDescription && (
                    <p className="mt-1 text-sm leading-6 text-[#525252]">{p.shortDescription}</p>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}
      </PageShell>
    </>
  );
}

export function PublicNotFoundPage() {
  return (
    <>
      <Seo
        title="Page Not Found | Eknath Changade"
        description="The requested page could not be found."
        noIndex
      />
      <PageShell className="grid min-h-[60vh] place-items-center text-center">
        <div>
          <h1 className="text-3xl font-medium text-[var(--color-ink)] sm:text-4xl">
            404: This page isn’t here.
          </h1>
          <p className="mt-3 text-sm text-[var(--color-muted)]">
            The link may have changed or the page may have been removed.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <PublicButton as={Link} to="/">
              <ArrowLeft size={16} /> Return home
            </PublicButton>
            <PublicButton as={Link} to="/portfolio" variant="secondary">
              View portfolio
            </PublicButton>
          </div>
        </div>
      </PageShell>
    </>
  );
}
