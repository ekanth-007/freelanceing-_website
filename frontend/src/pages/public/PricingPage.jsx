import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, RefreshCw, ShieldCheck, Wrench } from "lucide-react";
import { Link, Navigate, useOutletContext } from "react-router-dom";
import { apiClient } from "../../lib/api.js";
import {
  LAST_UPDATED_DATE,
  breadcrumbSchema,
  faqPageSchema,
} from "../../lib/schemaBuilders.js";
import {
  SITE_NAME,
  extractPackageMeta,
  formatPackageTitle,
} from "../../lib/siteConfig.js";
import {
  FaqAccordion,
  PricingCard,
  PublicBadge,
  PublicBreadcrumbs,
  PublicButton,
  PublicCard,
  PublicEmptyState,
  PublicErrorState,
  PublicLoadingState,
  PublicPageHeading,
  PublicSectionHeading,
  ScrollReveal,
  SeoHead,
} from "../../components/public/index.js";

const readPublic = (path) => apiClient.get(path).then(({ data }) => data.data);

function formatAmount(amount, code) {
  const num = Number(amount);
  const hasDecimals = !Number.isInteger(num);
  return new Intl.NumberFormat(code === "INR" ? "en-IN" : "en-US", {
    style: "currency",
    currency: code,
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: hasDecimals ? 2 : 0,
  }).format(num);
}

const PRICING_FAQS = [
  {
    question: "How much does a freelance business website cost in Pune?",
    answer:
      "The Business Website starting package is ₹8,000 for up to 5 responsive pages, a contact form, WhatsApp button, basic SEO, and 1 revision round. Final pricing depends on agreed scope.",
  },
  {
    question: "What is included in the ₹25,000 Web Application package?",
    answer:
      "It starts with a custom React.js frontend, Java Spring Boot backend, REST API integration, MySQL database, admin dashboard, authentication, deployment support, and 2 revision rounds.",
  },
  {
    question: "Are delivery timelines and payment terms fixed?",
    answer:
      "No. Final pricing, payment milestones, and estimated timelines depend on project scope and content readiness, and are confirmed in your written quote before work begins.",
  },
  {
    question: "Do you offer USD pricing for international clients?",
    answer:
      "Yes. Custom USD quotes are prepared upon request via the Quote form based on your project requirements.",
  },
];

export default function PricingPage() {
  const { settings } = useOutletContext() || {};
  const query = useQuery({
    queryKey: ["public", "pricing"],
    queryFn: () => readPublic("/public/pricing/packages"),
  });
  const [currency, setCurrency] = useState(
    settings?.defaultCurrency === "USD" ? "USD" : "INR",
  );

  useEffect(() => {
    if (settings?.defaultCurrency === "USD" || settings?.defaultCurrency === "INR") {
      setCurrency(settings.defaultCurrency);
    }
  }, [settings?.defaultCurrency]);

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

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Pricing", path: "/pricing" },
  ];
  const gridCols = packages.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4";

  return (
    <>
      <SeoHead
        title={`Pricing & Packages | ${SITE_NAME}`}
        description="Simple starting prices for business websites, admin panels, and custom web applications by Eknath Changade. Final pricing and timelines depend on project scope."
        jsonLd={[breadcrumbSchema(crumbs, settings), faqPageSchema(PRICING_FAQS)].filter(Boolean)}
      />

      <main className="mx-auto w-full max-w-7xl space-y-14 px-5 pb-20 pt-10 sm:px-8 sm:pt-14 lg:pb-24">
        <section>
          <PublicBreadcrumbs items={crumbs} />
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <PublicPageHeading
              eyebrow="Pricing"
              title="Simple starting prices"
              description="Pick a starting package or ask for a custom quote based on what your project needs. Final pricing and timelines depend on scope."
            />

            <div
              className="flex w-fit shrink-0 items-center gap-1 rounded-full border border-[var(--pub-border)] bg-[var(--pub-surface-alt)] p-1"
              aria-label="Choose display currency"
            >
              {["INR", "USD"].map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setCurrency(code)}
                  aria-pressed={currency === code}
                  className={`rounded-full px-5 py-1.5 text-sm font-semibold transition-all focus-visible:outline-2 focus-visible:outline-[var(--pub-primary)] ${
                    currency === code
                      ? "bg-[var(--pub-primary)] text-white shadow-sm"
                      : "text-[var(--pub-muted)] hover:text-[var(--pub-ink)]"
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-9">
            {query.isPending && <PublicLoadingState label="Loading pricing" />}
            {query.isError && (
              <PublicErrorState title="Pricing unavailable" onRetry={() => query.refetch()} />
            )}
            {!query.isPending && !query.isError && (
              packages.length ? (
                <>
                  <div className={`grid grid-cols-1 items-stretch gap-6 md:grid-cols-2 ${gridCols}`}>
                    {packages.map((item) => (
                      <ScrollReveal key={item.id} delayMs={0} className="h-full">
                        <PricingCard pkg={item} currency={currency} />
                      </ScrollReveal>
                    ))}
                  </div>
                  <p className="mt-6 text-center text-sm text-[var(--pub-muted)]">
                    Timeline and payment terms are confirmed in your quote.{" "}
                    <span className="text-xs">
                      Last updated <time dateTime={LAST_UPDATED_DATE}>{LAST_UPDATED_DATE}</time>.
                    </span>
                  </p>
                </>
              ) : (
                <PublicEmptyState
                  title="Pricing is being prepared"
                  description="Custom project scopes and estimates are prepared upon inquiry."
                  action={
                    <PublicButton as={Link} to="/contact" variant="secondary" size="sm">
                      Contact me
                    </PublicButton>
                  }
                />
              )
            )}
          </div>
        </section>

        {!query.isPending && !query.isError && packages.length > 0 && (
          <>
            {/* Comparison Table */}
            <section>
              <PublicSectionHeading
                eyebrow="Comparison"
                title="Compare packages"
                description="Side-by-side summary of starting packages. Custom features are quoted transparently before work starts."
              />
              <div className="overflow-x-auto rounded-2xl border border-[var(--pub-border)] bg-[var(--pub-surface)] shadow-[var(--pub-shadow-card)]">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead className="border-b border-[var(--pub-border)] bg-[var(--pub-surface-alt)]">
                    <tr>
                      <th className="px-5 py-3.5 font-semibold text-[var(--pub-ink)]">Package</th>
                      <th className="px-5 py-3.5 font-semibold text-[var(--pub-ink)]">
                        Starting ({currency})
                      </th>
                      <th className="px-5 py-3.5 font-semibold text-[var(--pub-ink)]">Revisions</th>
                      <th className="px-5 py-3.5 font-semibold text-[var(--pub-ink)]">Timeline</th>
                      <th className="px-5 py-3.5 font-semibold text-[var(--pub-ink)]">Best for</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--pub-border)]">
                    {packages.map((item) => {
                      const p = item.prices?.find((e) => e.currency === currency);
                      const meta = extractPackageMeta(item);
                      return (
                        <tr key={item.id}>
                          <td className="px-5 py-3.5 font-semibold text-[var(--pub-ink)]">
                            {formatPackageTitle(item)}
                          </td>
                          <td className="px-5 py-3.5 font-mono tabular-nums text-[var(--pub-ink-2)]">
                            {item.customQuote
                              ? "Custom"
                              : p
                                ? formatAmount(p.amount, currency)
                                : "Ask for quote"}
                          </td>
                          <td className="px-5 py-3.5 text-[var(--pub-ink-2)]">
                            {meta.revisions === "Confirmed with quote" ? "—" : meta.revisions}
                          </td>
                          <td className="px-5 py-3.5 text-[var(--pub-muted)]">
                            {meta.timeline === "Confirmed with quote"
                              ? "Based on scope"
                              : meta.timeline}
                          </td>
                          <td className="px-5 py-3.5 text-[var(--pub-muted)]">{item.summary}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Revision & Support Policy */}
            <section className="grid gap-5 md:grid-cols-2">
              <PublicCard className="p-6 sm:p-7">
                <span className="grid size-10 place-items-center rounded-xl bg-[var(--pub-primary-soft)] text-[var(--pub-primary)]">
                  <RefreshCw size={19} aria-hidden="true" />
                </span>
                <h2 className="mt-4 text-lg font-semibold text-[var(--pub-ink)]">
                  Revision policy
                </h2>
                <p className="mt-2 text-sm leading-6 text-[var(--pub-muted)]">
                  Each package includes the defined revision rounds listed above covering feedback
                  within the agreed scope. No misleading &ldquo;unlimited&rdquo; promises—extra
                  changes or new features are quoted clearly before building.
                </p>
              </PublicCard>

              <PublicCard className="p-6 sm:p-7">
                <span className="grid size-10 place-items-center rounded-xl bg-[var(--pub-accent-cyan-soft)] text-[var(--pub-accent-cyan)]">
                  <ShieldCheck size={19} aria-hidden="true" />
                </span>
                <h2 className="mt-4 text-lg font-semibold text-[var(--pub-ink)]">
                  Support &amp; handover policy
                </h2>
                <p className="mt-2 text-sm leading-6 text-[var(--pub-muted)]">
                  Every project includes deployment help and a clear handover walkthrough. Ongoing
                  maintenance, feature additions, or long-term support are scoped separately on a
                  written quote.
                </p>
              </PublicCard>
            </section>

            {/* Maintenance & Technical Support */}
            <PublicCard className="p-6 sm:p-8">
              <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                <div className="max-w-2xl">
                  <PublicBadge tone="cyan">
                    <Wrench size={12} aria-hidden="true" /> Quotation-based
                  </PublicBadge>
                  <h2 className="mt-3 text-xl font-semibold text-[var(--pub-ink)]">
                    Maintenance &amp; Technical Support
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-[var(--pub-muted)]">
                    Bug fixes, security updates, dependency maintenance, performance checks, and
                    technical support scoped to your existing React or Spring Boot application.
                  </p>
                </div>
                <PublicButton as={Link} to="/quote" variant="secondary" className="w-fit shrink-0">
                  Request maintenance quote <ArrowUpRight size={16} />
                </PublicButton>
              </div>
            </PublicCard>

            {/* Pricing FAQ (AEO/GEO direct answers) */}
            <section className="max-w-4xl">
              <PublicSectionHeading eyebrow="Answers" title="Pricing FAQ" />
              <FaqAccordion items={PRICING_FAQS} />
            </section>

            {/* Custom Quote CTA */}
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
                      Need a custom quote for your project scope?
                    </h2>
                    <p className="mt-2.5 text-sm leading-6 text-slate-200 sm:text-base">
                      Share your feature list and goals. You&apos;ll receive a tailored quote and
                      realistic timeline before any commitment.
                    </p>
                  </div>
                  <PublicButton as={Link} to="/quote" size="lg" className="shrink-0">
                    Get a custom quote <ArrowUpRight size={17} />
                  </PublicButton>
                </div>
              </section>
            </ScrollReveal>
          </>
        )}
      </main>
    </>
  );
}
