import { Link } from "react-router-dom";
import { trackConversionEvent } from "../../lib/trackEvent.js";
import {
  FOOTER_BOTTOM_NOTE,
  SITE_TAGLINE,
  cleanSocialUrl,
} from "../../lib/siteConfig.js";
import { GithubIcon, LinkedinIcon, WhatsAppIcon } from "./SocialIcons.jsx";

export default function PublicFooter({
  brand,
  siteDescription,
  navItems,
  contactEmail,
  location,
  linkedinLink,
  githubLink,
  whatsappLink,
  extraSocials = [],
}) {
  return (
    <footer className="border-t border-[var(--pub-border)] bg-[var(--pub-footer-bg)]">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_0.8fr_0.8fr] md:py-16">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-3 text-lg font-semibold tracking-tight text-[var(--pub-ink)] transition-colors hover:text-[var(--pub-primary)]"
          >
            <span
              className="grid size-9 shrink-0 place-items-center rounded-lg text-sm font-bold text-white"
              style={{ background: "var(--pub-brand-gradient)" }}
            >
              {(brand.trim()[0] || "E").toUpperCase()}
            </span>
            {brand}
          </Link>
          <p className="mt-3 text-sm font-medium text-[var(--pub-ink-2)]">{SITE_TAGLINE}</p>
          <p className="mt-3 max-w-md text-sm leading-7 text-[var(--pub-muted)] sm:text-base">
            {siteDescription}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <a
              href={linkedinLink}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn profile"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--pub-border)] bg-[var(--pub-surface)] px-4 py-2 text-sm text-[var(--pub-ink-2)] transition-colors hover:border-[var(--pub-primary)] hover:text-[var(--pub-primary)]"
            >
              <LinkedinIcon className="size-4" /> LinkedIn
            </a>
            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp chat"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--pub-border)] bg-[var(--pub-surface)] px-4 py-2 text-sm text-[var(--pub-ink)] transition-colors hover:border-[var(--pub-ok)] hover:bg-[var(--pub-ok-soft)]"
            >
              <WhatsAppIcon className="size-4 text-[var(--pub-ok)]" /> WhatsApp
            </a>
            {githubLink && (
              <a
                href={githubLink}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub profile"
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--pub-border)] bg-[var(--pub-surface)] px-4 py-2 text-sm text-[var(--pub-ink-2)] transition-colors hover:border-[var(--pub-primary)] hover:text-[var(--pub-primary)]"
              >
                <GithubIcon className="size-4" /> GitHub
              </a>
            )}
            {extraSocials.map((link) => (
              <a
                key={link.id}
                href={cleanSocialUrl(link.url)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${link.label || link.platform} profile`}
                className="rounded-full border border-[var(--pub-border)] bg-[var(--pub-surface)] px-4 py-2 text-sm text-[var(--pub-ink-2)] transition-colors hover:border-[var(--pub-primary)] hover:text-[var(--pub-primary)]"
              >
                {link.label || link.platform}
              </a>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-[0.08em] text-[var(--pub-ink)]">
            Explore
          </h2>
          <div className="mt-4 grid gap-2.5 text-sm text-[var(--pub-muted)] sm:text-base">
            {navItems.map(([label, to]) => (
              <Link
                key={to}
                className="transition-colors hover:text-[var(--pub-primary)]"
                to={to}
              >
                {label}
              </Link>
            ))}
            <Link
              className="transition-colors hover:text-[var(--pub-primary)]"
              to="/resume"
            >
              Resume
            </Link>
            <Link
              className="font-semibold text-[var(--pub-primary)] transition-colors hover:text-[var(--pub-primary-hover)]"
              to="/quote"
            >
              Hire Me
            </Link>
          </div>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-[0.08em] text-[var(--pub-ink)]">
            Get in touch
          </h2>
          <div className="mt-4 grid gap-2.5 text-sm text-[var(--pub-muted)] sm:text-base">
            {contactEmail && (
              <a
                className="break-all text-[var(--pub-ink-2)] transition-colors hover:text-[var(--pub-primary)]"
                href={`mailto:${contactEmail}`}
                onClick={() => trackConversionEvent("EMAIL_CLICK", { label: "footer_email" })}
              >
                {contactEmail}
              </a>
            )}
            <a
              className="text-[var(--pub-ink-2)] transition-colors hover:text-[var(--pub-ok)]"
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackConversionEvent("WHATSAPP_CLICK", { label: "footer_whatsapp" })}
            >
              WhatsApp me
            </a>
            {location && <span>{location}</span>}
            <Link
              className="mt-1 transition-colors hover:text-[var(--pub-primary)]"
              to="/privacy"
            >
              Privacy policy
            </Link>
            <Link
              className="transition-colors hover:text-[var(--pub-primary)]"
              to="/terms"
            >
              Terms &amp; conditions
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-[var(--pub-border)]">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 pb-24 pt-5 text-sm text-[var(--pub-muted)] sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:pb-6">
          <span>© {new Date().getFullYear()} {brand}</span>
          <span>{FOOTER_BOTTOM_NOTE}</span>
        </div>
      </div>
    </footer>
  );
}
