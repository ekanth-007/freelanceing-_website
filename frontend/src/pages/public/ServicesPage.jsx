import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Link, useOutletContext } from "react-router-dom";
import { trackConversionEvent } from "../../lib/trackEvent.js";
import {
  LAST_UPDATED_DATE,
  breadcrumbSchema,
  faqPageSchema,
  howToProcessSchema,
  professionalServiceSchema,
  siteOrigin,
} from "../../lib/schemaBuilders.js";
import {
  SERVICE_CATALOG,
  SERVICE_FAQS,
  SERVICE_PROCESS_STEPS,
  SITE_NAME,
} from "../../lib/siteConfig.js";
import TiltCard from "../../components/TiltCard.jsx";
import {
  FaqAccordion,
  ProcessSteps,
  PublicBreadcrumbs,
  PublicButton,
  PublicPageHeading,
  PublicSectionHeading,
  ScrollReveal,
  SeoHead,
  getServiceIcon,
} from "../../components/public/index.js";

const SPECIALIZED_SLUGS = new Set([
  "ecommerce-development",
  "website-maintenance-and-optimization",
]);

const PROCESS_ITEMS = SERVICE_PROCESS_STEPS.map((title, idx) => ({
  title,
  description: [
    "Tell me how your business works and what needs to change.",
    "Get a clear written quote, deliverables, and milestone plan.",
    "Review working demos step by step before launch.",
    "Testing, live deployment help, and clean handover.",
  ][idx],
}));

export default function ServicesPage() {
  const { settings, profile } = useOutletContext() || {};
  const primaryServices = SERVICE_CATALOG.filter((s) => s.featured);
  const specializedServices = SERVICE_CATALOG.filter((s) => SPECIALIZED_SLUGS.has(s.slug));
  const visibleCatalog = [...primaryServices, ...specializedServices];

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Services", path: "/services" },
  ];

  const serviceListSchema = visibleCatalog.map((item) => ({
    "@context": "https://schema.org",
    "@type": "Service",
    name: item.title,
    description: item.shortDescription,
    url: `${siteOrigin(settings).replace(/\/$/, "")}/services/${item.slug}`,
  }));

  const renderCard = (service, index, ctaLabel) => {
    const Icon = getServiceIcon(service);
    return (
      <ScrollReveal key={service.id} delayMs={Math.min(index, 4) * 50} className="h-full">
        <TiltCard>
          <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--pub-border)] bg-[var(--pub-surface)] p-6 shadow-[var(--pub-shadow-card)] transition-all duration-200 motion-reduce:transition-none hover:-translate-y-1 hover:border-[var(--pub-primary)]/45">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[2px] opacity-65 transition-opacity group-hover:opacity-100"
              style={{ background: "var(--pub-btn-gradient)" }}
            />
            <div className="flex items-start justify-between gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-[var(--pub-primary)]/20 bg-[var(--pub-primary-soft)] text-[var(--pub-primary)] transition-transform duration-200 group-hover:scale-105">
                <Icon size={20} aria-hidden="true" />
              </span>
              <span className="font-mono text-xs font-medium text-[var(--pub-muted)]">
                {String(index + 1).padStart(2, "0")}
              </span>
            </div>
            <h2 className="mt-4 text-lg font-semibold leading-snug tracking-tight text-[var(--pub-ink)]">
              {service.title}
            </h2>
            <p className="mt-2 text-sm leading-6 text-[var(--pub-muted)]">
              {service.shortDescription}
            </p>
            <p className="mt-4 flex-1 text-xs leading-5 text-[var(--pub-ink-2)]">
              <span className="font-semibold text-[var(--pub-ink)]">Includes:</span>{" "}
              {service.includesText}
            </p>
            <div className="mt-5 flex flex-col items-center gap-2.5 border-t border-[var(--pub-border)] pt-4">
              <PublicButton
                as={Link}
                to="/quote"
                size="sm"
                className="w-full"
                onClick={() => trackConversionEvent("CTA_CLICK", { label: `service_${service.slug}` })}
              >
                {ctaLabel} <ArrowUpRight size={15} />
              </PublicButton>
              <Link
                to={`/services/${service.slug}`}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--pub-primary)] transition-colors hover:text-[var(--pub-primary-hover)]"
              >
                View details <ArrowRight size={13} aria-hidden="true" />
              </Link>
            </div>
          </article>
        </TiltCard>
      </ScrollReveal>
    );
  };

  return (
    <>
      <SeoHead
        title={`Services | ${SITE_NAME}`}
        description="Full stack web development, Java & Spring Boot, React frontends, REST APIs, admin panels, e-commerce, database design, and maintenance services by Eknath Changade."
        jsonLd={[
          breadcrumbSchema(crumbs, settings),
          professionalServiceSchema(settings, profile),
          howToProcessSchema(PROCESS_ITEMS, settings),
          faqPageSchema(SERVICE_FAQS),
          ...serviceListSchema,
        ].filter(Boolean)}
      />

      <main className="mx-auto w-full max-w-7xl space-y-16 px-5 pb-20 pt-10 sm:px-8 sm:pt-14 lg:space-y-20 lg:pb-24">
        <section>
          <PublicBreadcrumbs items={crumbs} />
          <PublicPageHeading
            eyebrow="Services"
            title="What can I build for your business?"
            description="Websites and software that save you time and help customers reach you."
          />
          <p className="mt-3 max-w-3xl text-sm leading-6 text-[var(--pub-muted)]">
            Direct answer: I offer six core freelance development services from Pune—business
            websites, admin panels, booking/ordering systems, Spring Boot REST APIs, e-commerce
            storefronts, and website maintenance.{" "}
            <span className="text-xs">
              Updated <time dateTime={LAST_UPDATED_DATE}>{LAST_UPDATED_DATE}</time>.
            </span>
          </p>
          <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {primaryServices.map((service, index) =>
              renderCard(service, index, "Discuss your project"),
            )}
          </div>
        </section>

        {specializedServices.length > 0 && (
          <section>
            <ScrollReveal>
              <PublicSectionHeading
                eyebrow="More Options"
                title="Specialized services"
                description="Online stores and ongoing maintenance for existing React or Spring Boot projects."
              />
            </ScrollReveal>
            <div className="grid gap-5 sm:grid-cols-2">
              {specializedServices.map((service, idx) =>
                renderCard(service, primaryServices.length + idx, "Request a quote"),
              )}
            </div>
          </section>
        )}

        <section>
          <ScrollReveal>
            <PublicSectionHeading
              eyebrow="Process"
              title="How it works"
              description="Clear milestones from first conversation to launch and handover."
            />
          </ScrollReveal>
          <ProcessSteps steps={PROCESS_ITEMS} />
        </section>

        <section className="max-w-4xl">
          <ScrollReveal>
            <PublicSectionHeading eyebrow="Answers" title="FAQ" />
          </ScrollReveal>
          <FaqAccordion items={SERVICE_FAQS} />
        </section>

        <ScrollReveal>
          <section
            className="relative overflow-hidden rounded-3xl p-8 text-white shadow-[0_24px_56px_-22px_rgba(11,18,32,0.45)] sm:p-10"
            style={{
              background: "linear-gradient(135deg, #0b1220 0%, #172554 62%, #0e7490 100%)",
            }}
          >
            <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
              <div className="max-w-xl">
                <h2 className="text-[26px] font-bold leading-tight text-white sm:text-[32px]">
                  Not sure which service fits your idea?
                </h2>
                <p className="mt-2.5 text-sm leading-6 text-slate-200 sm:text-base">
                  Explain how your business works—I&apos;ll recommend the simplest phase-one scope and send a written quote.
                </p>
              </div>
              <PublicButton as={Link} to="/quote" size="lg" className="shrink-0">
                Request a quote <ArrowUpRight size={17} />
              </PublicButton>
            </div>
          </section>
        </ScrollReveal>
      </main>
    </>
  );
}
