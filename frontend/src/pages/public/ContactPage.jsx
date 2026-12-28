import { ExternalLink, Mail, MapPin } from "lucide-react";
import { useOutletContext } from "react-router-dom";
import { breadcrumbSchema } from "../../lib/schemaBuilders.js";
import {
  resolveContactEmail,
  resolveLinkedInUrl,
  resolveWhatsAppUrl,
} from "../../lib/siteConfig.js";
import { trackConversionEvent } from "../../lib/trackEvent.js";
import { WhatsAppIcon } from "../../components/layout/SocialIcons.jsx";
import {
  InquiryForm,
  PublicBreadcrumbs,
  PublicCard,
  PublicPageHeading,
  SeoHead,
} from "../../components/public/index.js";

export default function ContactPage() {
  const { settings, profile } = useOutletContext() || {};
  const contactEmail = resolveContactEmail(settings, profile);
  const whatsappUrl = resolveWhatsAppUrl(profile);
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Contact", path: "/contact" },
  ];

  return (
    <>
      <SeoHead
        title="Contact Eknath Changade | Freelance Java & React Developer"
        description="Get in touch with Eknath Changade in Pune for business websites, admin panels, booking/order systems, and REST APIs."
        jsonLd={[breadcrumbSchema(crumbs, settings)].filter(Boolean)}
      />

      <main className="mx-auto w-full max-w-7xl px-5 pb-20 pt-10 sm:px-8 sm:pt-14 lg:pb-24">
        <PublicBreadcrumbs items={crumbs} />

        <div className="grid gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:gap-14">
          <section>
            <PublicPageHeading
              eyebrow="Contact"
              title="Start with a conversation."
              description="Tell me about your business website, admin panel, or app idea. You can email, WhatsApp, or use the form."
            />

            <div className="mt-8 space-y-3">
              {contactEmail && (
                <a
                  href={`mailto:${contactEmail}`}
                  onClick={() =>
                    trackConversionEvent("EMAIL_CLICK", { label: "contact_page_email" })
                  }
                  className="flex items-center gap-3.5 rounded-2xl border border-[var(--pub-border)] bg-[var(--pub-surface)] p-4 shadow-[var(--pub-shadow-card)] transition-colors hover:border-[var(--pub-primary)]/45"
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[var(--pub-primary-soft)] text-[var(--pub-primary)]">
                    <Mail size={18} />
                  </span>
                  <span>
                    <span className="block text-xs text-[var(--pub-muted)]">Email</span>
                    <span className="mt-0.5 block break-all text-sm font-semibold text-[var(--pub-ink)] sm:text-base">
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
                  onClick={() =>
                    trackConversionEvent("WHATSAPP_CLICK", { label: "contact_page_whatsapp" })
                  }
                  className="flex items-center gap-3.5 rounded-2xl border border-[var(--pub-border)] bg-[var(--pub-surface)] p-4 shadow-[var(--pub-shadow-card)] transition-colors hover:border-[var(--pub-ok)]/50"
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[var(--pub-ok-soft)] text-[var(--pub-ok)]">
                    <WhatsAppIcon className="size-5" />
                  </span>
                  <span>
                    <span className="block text-xs text-[var(--pub-muted)]">WhatsApp</span>
                    <span className="mt-0.5 block text-sm font-semibold text-[var(--pub-ink)] sm:text-base">
                      Chat on WhatsApp
                    </span>
                  </span>
                </a>
              )}

              <a
                href={resolveLinkedInUrl(profile)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackConversionEvent("CTA_CLICK", { label: "contact_page_linkedin" })
                }
                className="flex items-center gap-3.5 rounded-2xl border border-[var(--pub-border)] bg-[var(--pub-surface)] p-4 shadow-[var(--pub-shadow-card)] transition-colors hover:border-[var(--pub-primary)]/45"
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[var(--pub-accent-cyan-soft)] text-[var(--pub-accent-cyan)]">
                  <ExternalLink size={18} />
                </span>
                <span>
                  <span className="block text-xs text-[var(--pub-muted)]">LinkedIn</span>
                  <span className="mt-0.5 block text-sm font-semibold text-[var(--pub-ink)] sm:text-base">
                    Connect on LinkedIn
                  </span>
                </span>
              </a>

              <p className="flex items-center gap-2 px-1 pt-2 text-sm text-[var(--pub-muted)]">
                <MapPin size={15} className="text-[var(--pub-primary)]" />
                {profile?.location || "Pune, Maharashtra, India"}
                {profile?.timezone ? `, ${profile.timezone}` : ""}
              </p>
            </div>
          </section>

          <PublicCard className="p-6 sm:p-8">
            <h2 className="mb-5 text-xl font-semibold text-[var(--pub-ink)]">Send a note</h2>
            <InquiryForm />
          </PublicCard>
        </div>
      </main>
    </>
  );
}
