import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { apiClient } from "../lib/api.js";
import { usePageTracker } from "../lib/usePageTracker.js";
import { trackConversionEvent } from "../lib/trackEvent.js";
import ThemeToggle from "../theme/ThemeToggle.jsx";
import {
  BASE_NAV_ITEMS,
  FOOTER_BOTTOM_NOTE,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TAGLINE,
  cleanSocialUrl,
  resolveContactEmail,
  resolveGithubUrl,
  resolveLinkedInUrl,
  resolveWhatsAppUrl,
  sanitizeSiteCopy,
} from "../lib/siteConfig.js";
import { PublicButton } from "./public/index.js";

function GithubIcon({ className = "size-4" }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  );
}

function LinkedinIcon({ className = "size-4" }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  );
}

function WhatsAppIcon({ className = "size-5" }) {
  return (
    <svg className={`${className} fill-current`} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.97.58 3.88 1.68 5.51L2 22l4.73-1.74c1.57.97 3.38 1.48 5.31 1.48 5.46 0 9.91-4.45 9.91-9.91 0-5.46-4.45-9.83-9.91-9.83zm0 18.06c-1.74 0-3.41-.48-4.88-1.39l-.35-.21-3.62 1.33 1.35-3.51-.23-.37a8.03 8.03 0 0 1-1.25-4.2c0-4.46 3.63-8.09 8.09-8.09 4.46 0 8.09 3.63 8.09 8.09 0 4.46-3.63 8.09-8.09 8.09zm4.44-6.07c-.24-.12-1.44-.71-1.66-.79-.22-.09-.39-.12-.55.12-.17.24-.64.79-.79.95-.14.17-.29.19-.53.07-.25-.12-1.04-.38-1.99-1.22-.73-.65-1.23-1.46-1.37-1.7-.15-.24-.02-.37.1-.49.11-.11.25-.29.37-.43.12-.15.17-.25.25-.42.09-.17.04-.32-.02-.44-.07-.12-.56-1.34-.76-1.84-.2-.49-.4-.42-.55-.43l-.47-.01c-.16 0-.43.06-.65.3-.23.24-.87.85-.87 2.08s.89 2.41 1.02 2.58c.12.17 1.75 2.67 4.24 3.75.59.26 1.05.41 1.41.53.6.19 1.14.16 1.57.1.48-.07 1.48-.6 1.69-1.19.21-.58.21-1.08.15-1.19-.07-.11-.23-.17-.47-.29z" />
    </svg>
  );
}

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
  const githubEntry = visibleSocials.find((l) => l.platform?.toLowerCase() === "github" || l.label?.toLowerCase() === "github" || l.url.toLowerCase().includes("github.com"));
  const linkedinEntry = visibleSocials.find((l) => l.platform?.toLowerCase() === "linkedin" || l.label?.toLowerCase() === "linkedin" || l.url.toLowerCase().includes("linkedin.com"));
  const whatsappEntry = visibleSocials.find((l) => l.platform?.toLowerCase() === "whatsapp" || l.label?.toLowerCase() === "whatsapp");
  const githubLink = resolveGithubUrl(profile);
  const linkedinLink = resolveLinkedInUrl(profile);
  const whatsappLink = resolveWhatsAppUrl(profile);

  return (
    <div className="public-theme min-h-screen bg-white text-black selection:bg-black selection:text-white">
      <a href="#main-content" className="sr-only z-[100] rounded-lg bg-black px-4 py-2 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:outline-2 focus:outline-black">
        Skip to content
      </a>

      <header className="sticky top-0 z-40 border-b border-[var(--color-rule)] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
          <Link to="/" className="group flex min-w-0 items-center gap-3" aria-label={`${brand} home`}>
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[linear-gradient(135deg,#000000_0%,#333333_100%)] text-base font-semibold text-white shadow-[0_6px_18px_-8px_rgba(0,0,0,0.4)]">
              {(brand.trim()[0] || "E").toUpperCase()}
            </span>
            <div className="min-w-0">
              <span className="block truncate text-base font-semibold tracking-tight text-black transition-colors motion-reduce:transition-none group-hover:text-[#1f1f1f]">
                {brand}
              </span>
              <span className="hidden truncate text-xs text-[#525252] sm:block">{SITE_TAGLINE}</span>
            </div>
          </Link>

          <nav className="hidden items-center gap-6 lg:flex" aria-label="Main navigation">
            {navItems.map(([label, to]) => (
              <NavLink
                key={to}
                to={to}
                end={to === "/"}
                onMouseEnter={() => prefetchRoute(to)}
                onFocus={() => prefetchRoute(to)}
                className={({ isActive }) =>
                  `relative py-2 text-[15px] font-medium transition-colors motion-reduce:transition-none ${
                    isActive
                      ? "text-black after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-black"
                      : "text-[#404040] hover:text-black"
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-2.5 lg:flex">
            <ThemeToggle compact />
            <PublicButton
              as={Link}
              to="/quote"
              size="sm"
              onClick={() => trackConversionEvent("CTA_CLICK", { label: "header_hire_me" })}
            >
              Hire Me <ArrowUpRight size={15} aria-hidden="true" />
            </PublicButton>
          </div>

          <div className="flex items-center gap-2 lg:hidden">
            <ThemeToggle compact />
            <button
              type="button"
              className="grid size-10 place-items-center rounded-xl border border-[var(--color-rule)] bg-white text-black transition-colors motion-reduce:transition-none hover:border-[var(--color-rule-2)] hover:bg-[#f4f4f4]"
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav
            id="mobile-navigation"
            className="border-t border-[var(--color-rule)] bg-white px-5 py-5 lg:hidden"
            aria-label="Mobile navigation"
          >
            <div className="mx-auto grid max-w-7xl gap-1.5">
              {navItems.map(([label, to]) => (
                <NavLink
                  key={to}
                  end={to === "/"}
                  onClick={() => setMenuOpen(false)}
                  to={to}
                  className={({ isActive }) =>
                    `rounded-xl px-4 py-3 text-base font-medium transition-colors ${
                      isActive
                        ? "bg-[#ededed] text-black"
                        : "text-[#404040] hover:bg-[#f0f0f0] hover:text-black"
                    }`
                  }
                >
                  {label}
                </NavLink>
              ))}
              <div className="mt-3 pt-2">
                <PublicButton
                  as={Link}
                  to="/quote"
                  onClick={() => setMenuOpen(false)}
                  className="w-full"
                >
                  Hire Me <ArrowUpRight size={16} />
                </PublicButton>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-4 border-t border-[var(--color-rule)] pt-4 text-sm text-[#525252]">
                <a href={linkedinLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:text-black">
                  <LinkedinIcon className="size-4" /> LinkedIn
                </a>
                {githubLink && (
                  <a href={githubLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:text-black">
                    <GithubIcon className="size-4" /> GitHub
                  </a>
                )}
                <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:text-black">
                  <WhatsAppIcon className="size-4 text-[#16a34a]" /> WhatsApp
                </a>
              </div>
            </div>
          </nav>
        )}
      </header>

      <div id="main-content"><Outlet context={{ settings, profile }} /></div>

      <footer className="border-t border-[var(--color-rule)] bg-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_0.8fr_0.8fr] md:py-16">
          <div>
            <Link to="/" className="inline-flex items-center gap-3 text-lg font-semibold tracking-tight text-black hover:text-[#1f1f1f]">
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[linear-gradient(135deg,#000000_0%,#333333_100%)] text-sm font-semibold text-white">
                {(brand.trim()[0] || "E").toUpperCase()}
              </span>
              {brand}
            </Link>
            <p className="mt-3 text-sm font-medium text-[#404040]">{SITE_TAGLINE}</p>
            <p className="mt-3 max-w-md text-base leading-7 text-[#525252]">
              {siteDescription}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              {/* Fix: aligned footer social buttons to rounded-full pills matching header and page CTAs. */}
              <a
                href={linkedinLink}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn profile"
                className="inline-flex items-center gap-1.5 rounded-full border border-black/15 bg-[#f2f2f2] px-4 py-2 text-sm text-[#404040] transition-colors hover:border-black/60 hover:text-black"
              >
                <LinkedinIcon className="size-4" /> LinkedIn
              </a>
              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp chat"
                className="inline-flex items-center gap-1.5 rounded-full border border-black/15 bg-[#f2f2f2] px-4 py-2 text-sm text-black transition-colors hover:border-[#16a34a]/60 hover:bg-[#16a34a]/10 hover:text-black"
              >
                <WhatsAppIcon className="size-4 text-[#16a34a]" /> WhatsApp
              </a>
              {githubLink && (
                <a
                  href={githubLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub profile"
                  className="inline-flex items-center gap-1.5 rounded-full border border-black/15 bg-[#f2f2f2] px-4 py-2 text-sm text-[#404040] transition-colors hover:border-black/60 hover:text-black"
                >
                  <GithubIcon className="size-4" /> GitHub
                </a>
              )}
              {visibleSocials.filter((link) => link !== linkedinEntry && link !== githubEntry && link !== whatsappEntry).map((link) => (
                <a
                  key={link.id}
                  href={cleanSocialUrl(link.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${link.label || link.platform} profile`}
                  className="rounded-full border border-black/15 bg-[#f2f2f2] px-4 py-2 text-sm text-[#404040] transition-colors hover:border-black/60 hover:text-black"
                >
                  {link.label || link.platform}
                </a>
              ))}
            </div>
          </div>
          <div>
            <h2 className="text-base font-semibold text-black">Explore</h2>
            <div className="mt-4 grid gap-2.5 text-base text-[#525252]">
              {navItems.map(([label, to]) => (
                <Link key={to} className="transition-colors hover:text-black" to={to}>
                  {label}
                </Link>
              ))}
              <Link className="transition-colors hover:text-black" to="/resume">
                Resume
              </Link>
              <Link className="font-medium text-[#404040] transition-colors hover:text-black" to="/quote">
                Hire Me
              </Link>
            </div>
          </div>
          <div>
            <h2 className="text-base font-semibold text-black">Get in touch</h2>
            <div className="mt-4 grid gap-2.5 text-base text-[#525252]">
              {contactEmail && (
                <a
                  className="break-all text-[#404040] transition-colors hover:text-black"
                  href={`mailto:${contactEmail}`}
                  onClick={() => trackConversionEvent("EMAIL_CLICK", { label: "footer_email" })}
                >
                  {contactEmail}
                </a>
              )}
              <a
                className="text-[#404040] transition-colors hover:text-black"
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackConversionEvent("WHATSAPP_CLICK", { label: "footer_whatsapp" })}
              >
                WhatsApp me
              </a>
              {profile?.location && <span>{profile.location}</span>}
              <Link className="mt-1 transition-colors hover:text-black" to="/privacy">Privacy policy</Link>
            </div>
          </div>
        </div>
        <div className="border-t border-[var(--color-rule)]">
          <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 pb-24 pt-5 text-sm text-[#525252] sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:pb-6">
            <span>© {new Date().getFullYear()} {brand}</span>
            <span>{FOOTER_BOTTOM_NOTE}</span>
          </div>
        </div>
      </footer>

      {!menuOpen && (
        <a
          href={whatsappLink}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          onClick={() => trackConversionEvent("WHATSAPP_CLICK", { label: "floating_whatsapp" })}
          style={{ bottom: "max(1.25rem, env(safe-area-inset-bottom))" }}
          // Fix: added whitespace-nowrap to keep floating WhatsApp label on a single line.
          className="fixed right-4 z-30 inline-flex h-12 min-w-12 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-white/15 bg-[#15803d] px-3 text-base font-medium text-white shadow-lg transition-transform motion-reduce:transition-none hover:scale-105 hover:bg-[#166534] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803d] sm:right-6 sm:px-4"
        >
          <WhatsAppIcon className="size-5 shrink-0" />
          <span className="hidden sm:inline">WhatsApp</span>
        </a>
      )}
    </div>
  );
}
