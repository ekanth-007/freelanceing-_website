import { ArrowUpRight, Menu, X } from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import { trackConversionEvent } from "../../lib/trackEvent.js";
import { SITE_TAGLINE } from "../../lib/siteConfig.js";
import ThemeToggle from "../../theme/ThemeToggle.jsx";
import { PublicButton } from "../public/index.js";
import { GithubIcon, LinkedinIcon, WhatsAppIcon } from "./SocialIcons.jsx";

export default function PublicHeader({
  brand,
  navItems,
  menuOpen,
  setMenuOpen,
  prefetchRoute,
  linkedinLink,
  githubLink,
  whatsappLink,
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-[var(--pub-border)] bg-[var(--pub-header-bg)] backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link to="/" className="group flex min-w-0 items-center gap-3" aria-label={`${brand} home`}>
          <span
            className="grid size-10 shrink-0 place-items-center rounded-xl text-base font-bold text-white shadow-[var(--pub-shadow-cta)]"
            style={{ background: "var(--pub-brand-gradient)" }}
          >
            {(brand.trim()[0] || "E").toUpperCase()}
          </span>
          <div className="min-w-0">
            <span className="block truncate text-base font-semibold tracking-tight text-[var(--pub-ink)] transition-colors motion-reduce:transition-none group-hover:text-[var(--pub-primary)]">
              {brand}
            </span>
            <span className="hidden truncate text-xs text-[var(--pub-muted)] sm:block">
              {SITE_TAGLINE}
            </span>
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
                    ? "text-[var(--pub-primary)] after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-[var(--pub-primary)]"
                    : "text-[var(--pub-ink-2)] hover:text-[var(--pub-primary)]"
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
            className="grid size-10 place-items-center rounded-xl border border-[var(--pub-border)] bg-[var(--pub-surface)] text-[var(--pub-ink)] transition-colors motion-reduce:transition-none hover:border-[var(--pub-border-strong)] hover:bg-[var(--pub-surface-subtle)] focus-visible:outline-2 focus-visible:outline-[var(--pub-primary)]"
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
          className="border-t border-[var(--pub-border)] bg-[var(--pub-surface)] px-5 py-5 lg:hidden"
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
                      ? "bg-[var(--pub-primary-soft)] text-[var(--pub-primary)]"
                      : "text-[var(--pub-ink-2)] hover:bg-[var(--pub-surface-subtle)] hover:text-[var(--pub-ink)]"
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
            <div className="mt-4 flex flex-wrap items-center justify-center gap-5 border-t border-[var(--pub-border)] pt-4 text-sm text-[var(--pub-muted)]">
              <a
                href={linkedinLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--pub-primary)]"
              >
                <LinkedinIcon className="size-4" /> LinkedIn
              </a>
              {githubLink && (
                <a
                  href={githubLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--pub-primary)]"
                >
                  <GithubIcon className="size-4" /> GitHub
                </a>
              )}
              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--pub-ok)]"
              >
                <WhatsAppIcon className="size-4 text-[var(--pub-ok)]" /> WhatsApp
              </a>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
