import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Outlet } from "react-router-dom";
import { apiClient } from "../lib/api.js";
import { usePageTracker } from "../lib/usePageTracker.js";
import {
  BASE_NAV_ITEMS,
  SITE_DESCRIPTION,
  SITE_NAME,
  resolveContactEmail,
  resolveGithubUrl,
  resolveLinkedInUrl,
  resolveWhatsAppUrl,
  sanitizeSiteCopy,
} from "../lib/siteConfig.js";
import FloatingWhatsApp from "./layout/FloatingWhatsApp.jsx";
import PublicFooter from "./layout/PublicFooter.jsx";
import PublicHeader from "./layout/PublicHeader.jsx";

function readPublic(path) {
  return apiClient.get(path).then(({ data }) => data.data);
}

export default function PublicLayout() {
  usePageTracker();
  const queryClient = useQueryClient();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const prefetchRoute = (to) => {
    void import("../pages/PublicPages.jsx");
    if (to === "/services") {
      queryClient.prefetchQuery({ queryKey: ["public", "services"], queryFn: () => readPublic("/public/services") });
    } else if (to === "/portfolio") {
      queryClient.prefetchQuery({ queryKey: ["public", "portfolio"], queryFn: () => readPublic("/public/portfolio") });
    } else if (to === "/blog") {
      queryClient.prefetchQuery({ queryKey: ["public", "blog-posts"], queryFn: () => readPublic("/public/blog/posts") });
      queryClient.prefetchQuery({ queryKey: ["public", "blog-categories"], queryFn: () => readPublic("/public/blog/categories") });
    } else if (to === "/pricing") {
      queryClient.prefetchQuery({ queryKey: ["public", "pricing"], queryFn: () => readPublic("/public/pricing/packages") });
    } else if (to === "/about") {
      queryClient.prefetchQuery({ queryKey: ["public", "profile"], queryFn: () => readPublic("/public/profile") });
    }
  };

  const { data: settings } = useQuery({
    queryKey: ["public", "website-settings"],
    queryFn: () => readPublic("/public/settings/website"),
  });
  const { data: profile } = useQuery({
    queryKey: ["public", "profile"],
    queryFn: () => readPublic("/public/profile"),
  });
  const { data: blogPosts } = useQuery({
    queryKey: ["public", "blog-posts"],
    queryFn: () => readPublic("/public/blog/posts"),
  });
  const pricingQuery = useQuery({
    queryKey: ["public", "pricing"],
    queryFn: () => readPublic("/public/pricing/packages"),
  });

  const hasBlogPosts = Array.isArray(blogPosts) && blogPosts.length > 0;
  const hasPricedPackages =
    !pricingQuery.isSuccess ||
    (Array.isArray(pricingQuery.data) &&
      pricingQuery.data.some(
        (pkg) =>
          pkg?.customQuote ||
          (Array.isArray(pkg?.prices) &&
            pkg.prices.some((p) => p?.amount !== null && p?.amount !== undefined)),
      ));
  const baseNav = hasPricedPackages
    ? BASE_NAV_ITEMS
    : BASE_NAV_ITEMS.filter(([, to]) => to !== "/pricing");
  const navItems = hasBlogPosts ? [...baseNav, ["Blog", "/blog"]] : baseNav;

  const contactEmail = resolveContactEmail(settings, profile);
  const brand = settings?.siteTitle || profile?.fullName || SITE_NAME;
  const siteDescription = sanitizeSiteCopy(settings?.siteDescription, SITE_DESCRIPTION);
  const visibleSocials = (profile?.socialLinks || []).filter((l) => l.visible && l.url);
  const githubEntry = visibleSocials.find(
    (l) =>
      l.platform?.toLowerCase() === "github" ||
      l.label?.toLowerCase() === "github" ||
      l.url.toLowerCase().includes("github.com"),
  );
  const linkedinEntry = visibleSocials.find(
    (l) =>
      l.platform?.toLowerCase() === "linkedin" ||
      l.label?.toLowerCase() === "linkedin" ||
      l.url.toLowerCase().includes("linkedin.com"),
  );
  const whatsappEntry = visibleSocials.find(
    (l) =>
      l.platform?.toLowerCase() === "whatsapp" ||
      l.label?.toLowerCase() === "whatsapp",
  );
  const extraSocials = visibleSocials.filter(
    (link) => link !== linkedinEntry && link !== githubEntry && link !== whatsappEntry,
  );
  const githubLink = resolveGithubUrl(profile);
  const linkedinLink = resolveLinkedInUrl(profile);
  const whatsappLink = resolveWhatsAppUrl(profile);

  return (
    <div className="public-theme min-h-screen bg-[var(--pub-bg)] text-[var(--pub-ink)] selection:bg-[var(--pub-primary)] selection:text-white">
      <a
        href="#main-content"
        className="sr-only z-[100] rounded-lg bg-[var(--pub-primary)] px-4 py-2 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:outline-2 focus:outline-[var(--pub-accent-cyan)]"
      >
        Skip to content
      </a>

      <PublicHeader
        brand={brand}
        navItems={navItems}
        menuOpen={menuOpen}
        setMenuOpen={setMenuOpen}
        prefetchRoute={prefetchRoute}
        linkedinLink={linkedinLink}
        githubLink={githubLink}
        whatsappLink={whatsappLink}
      />

      <div id="main-content">
        <Outlet context={{ settings, profile }} />
      </div>

      <PublicFooter
        brand={brand}
        siteDescription={siteDescription}
        navItems={navItems}
        contactEmail={contactEmail}
        location={profile?.location}
        linkedinLink={linkedinLink}
        githubLink={githubLink}
        whatsappLink={whatsappLink}
        extraSocials={extraSocials}
      />

      <FloatingWhatsApp href={whatsappLink} hidden={menuOpen} />
    </div>
  );
}
