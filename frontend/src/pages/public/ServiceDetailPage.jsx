import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ArrowUpRight, Check, CheckCircle2, Lightbulb, AlertTriangle } from "lucide-react";
import { Link, Navigate, useOutletContext, useParams } from "react-router-dom";
import { apiClient } from "../../lib/api.js";
import { sanitizeHtml } from "../../lib/sanitizeHtml.js";
import { breadcrumbSchema, faqPageSchema, siteOrigin } from "../../lib/schemaBuilders.js";
import { getServiceSupplemental } from "../../lib/serviceContent.js";
import {
  SERVICE_CATALOG,
  SERVICE_PROCESS_STEPS,
  SERVICE_SLUG_REDIRECTS,
  SITE_NAME,
  resolveWhatsAppUrl,
} from "../../lib/siteConfig.js";
import { WhatsAppIcon } from "../../components/layout/SocialIcons.jsx";
import {
  FaqAccordion,
  MediaImage,
  ProcessSteps,
  ProjectCard,
  PublicBreadcrumbs,
  PublicButton,
  PublicCard,
  PublicEmptyState,
  PublicErrorState,
  PublicLoadingState,
  PublicPageHeading,
  PublicSectionHeading,
  SeoHead,
  getServiceIcon,
} from "../../components/public/index.js";

const readPublic = (path) => apiClient.get(path).then(({ data }) => data.data);

export default function ServiceDetailPage() {
  const { slug } = useParams();
  const redirectTarget = slug ? SERVICE_SLUG_REDIRECTS[slug] : null;
  const catalogService = useMemo(
    () => SERVICE_CATALOG.find((item) => item.slug === slug) || null,
    [slug],
  );
  const { settings, profile } = useOutletContext() || {};

  const query = useQuery({
    queryKey: ["public", "service", slug],
    queryFn: () => readPublic(`/public/services/${encodeURIComponent(slug || "")}`),
    enabled: Boolean(slug) && !redirectTarget,
  });

  const projectsQuery = useQuery({
    queryKey: ["public", "portfolio"],
    queryFn: () => readPublic("/public/portfolio"),
    enabled: !redirectTarget,
  });

  const service = catalogService || query.data || null;
  const supplemental = useMemo(() => getServiceSupplemental(service), [service]);
  const safeHtml = useMemo(
    () => (service?.descriptionHtml ? sanitizeHtml(service.descriptionHtml) : ""),
    [service?.descriptionHtml],
  );

  const relevantProjects = useMemo(() => {
    const all = Array.isArray(projectsQuery.data) ? projectsQuery.data : [];
    const targetSlugs = supplemental?.relatedProjectSlugs || [];
    const matched = all.filter((p) => targetSlugs.includes(p?.slug));
    return matched.length > 0 ? matched : all.slice(0, 2);
  }, [projectsQuery.data, supplemental]);

  if (redirectTarget) {
    return <Navigate to={`/services/${redirectTarget}`} replace />;
  }

  const Icon = getServiceIcon(service);
  const includesList =
    Array.isArray(service?.includes) && service.includes.length > 0 ? service.includes : null;
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Services", path: "/services" },
    { name: service?.title || "Service", path: `/services/${slug}` },
  ];

  return (
    <>
      <SeoHead
        title={
          service?.seoTitle ||
          (service?.title ? `${service.title} | ${SITE_NAME}` : `Service Not Found | ${SITE_NAME}`)
        }
        description={
          service?.seoDescription ||
          service?.shortDescription ||
          "Websites and software that save you time and help customers reach you."
        }
        imageId={service?.coverMediaId}
        noIndex={!query.isPending && !service}
        jsonLd={[
          breadcrumbSchema(crumbs, settings),
          service?.faqs?.length ? faqPageSchema(service.faqs) : null,
          service
            ? {
                "@context": "https://schema.org",
                "@type": "Service",
                name: service.title,
                description: service.shortDescription,
                provider: { "@type": "Person", name: profile?.fullName || SITE_NAME },
                url: `${siteOrigin(settings).replace(/\/$/, "")}/services/${service.slug}`,
              }
            : null,
        ].filter(Boolean)}
      />

      <main className="mx-auto w-full max-w-7xl px-5 pb-20 pt-10 sm:px-8 sm:pt-14 lg:pb-24">
        <PublicBreadcrumbs items={crumbs} />
        <Link
          to="/services"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--pub-muted)] transition-colors hover:text-[var(--pub-primary)]"
        >
          <ArrowLeft size={14} /> All services
        </Link>

        {!catalogService && query.isPending && <PublicLoadingState label="Loading service" />}
        {!catalogService && query.isError && (
          <PublicErrorState title="Service unavailable" onRetry={() => query.refetch()} />
        )}

        {(catalogService || (!query.isPending && !query.isError)) &&
          (service ? (
            <div className="space-y-12">
              <div>
                <PublicPageHeading
                  eyebrow="Service Overview"
                  title={service.title}
                  description={service.shortDescription}
                />
                {service.techNote && (
                  <p className="mt-3 font-mono text-xs text-[var(--pub-muted)]">
                    {service.techNote}
                  </p>
                )}
              </div>

              <div className="grid gap-10 lg:grid-cols-[1fr_21rem]">
                <div className="space-y-6">
                  {service.coverMediaId && (
                    <div className="aspect-[16/9] overflow-hidden rounded-2xl border border-[var(--pub-border)] bg-[var(--pub-surface-alt)]">
                      <MediaImage
                        id={service.coverMediaId}
                        alt={service.title}
                        className="size-full object-cover"
                      />
                    </div>
                  )}

                  {/* Business Problem & Proposed Solution */}
                  {supplemental && (
                    <div className="grid gap-5 sm:grid-cols-2">
                      <PublicCard className="p-6">
                        <span className="grid size-10 place-items-center rounded-xl bg-[var(--pub-bad-soft)] text-[var(--pub-bad)]">
                          <AlertTriangle size={18} aria-hidden="true" />
                        </span>
                        <h2 className="mt-4 text-lg font-semibold text-[var(--pub-ink)]">
                          Business problem
                        </h2>
                        <p className="mt-2 text-sm leading-6 text-[var(--pub-muted)]">
                          {supplemental.businessProblem}
                        </p>
                      </PublicCard>
                      <PublicCard className="p-6">
                        <span className="grid size-10 place-items-center rounded-xl bg-[var(--pub-ok-soft)] text-[var(--pub-ok)]">
                          <Lightbulb size={18} aria-hidden="true" />
                        </span>
                        <h2 className="mt-4 text-lg font-semibold text-[var(--pub-ink)]">
                          Proposed solution
                        </h2>
                        <p className="mt-2 text-sm leading-6 text-[var(--pub-muted)]">
                          {supplemental.proposedSolution}
                        </p>
                      </PublicCard>
                    </div>
                  )}

                  {service.shortDescription && (
                    <PublicCard className="p-6 sm:p-7">
                      <h2 className="text-xl font-semibold text-[var(--pub-ink)]">Who it is for</h2>
                      <p className="mt-3 text-base leading-7 text-[var(--pub-ink-2)]">
                        {service.shortDescription}
                      </p>
                    </PublicCard>
                  )}

                  {includesList && (
                    <PublicCard className="p-6 sm:p-7">
                      <h2 className="text-xl font-semibold text-[var(--pub-ink)]">
                        What is included
                      </h2>
                      <ul className="mt-4 grid gap-3 text-sm text-[var(--pub-ink-2)] sm:grid-cols-2 sm:text-base">
                        {includesList.map((item) => (
                          <li key={item} className="flex items-center gap-2.5">
                            <CheckCircle2
                              size={16}
                              className="shrink-0 text-[var(--pub-ok)]"
                              aria-hidden="true"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </PublicCard>
                  )}

                  {safeHtml && (
                    <PublicCard className="p-6 sm:p-7">
                      <div
                        className="rich-content"
                        dangerouslySetInnerHTML={{ __html: safeHtml }}
                      />
                    </PublicCard>
                  )}

                  {Array.isArray(service.benefits) && service.benefits.length > 0 && (
                    <PublicCard className="p-6 sm:p-7">
                      <h2 className="text-xl font-semibold text-[var(--pub-ink)]">
                        Business benefits
                      </h2>
                      <ul className="mt-3 space-y-2 text-sm text-[var(--pub-ink-2)] sm:text-base">
                        {service.benefits.map((b) => (
                          <li key={b} className="flex items-start gap-2.5">
                            <Check size={16} className="mt-1 shrink-0 text-[var(--pub-ok)]" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    </PublicCard>
                  )}

                  {Array.isArray(service.deliverables) && service.deliverables.length > 0 && (
                    <PublicCard className="p-6 sm:p-7">
                      <h2 className="text-xl font-semibold text-[var(--pub-ink)]">Deliverables</h2>
                      <ul className="mt-3 grid gap-2.5 text-sm text-[var(--pub-ink-2)] sm:grid-cols-2 sm:text-base">
                        {service.deliverables.map((d) => (
                          <li key={d} className="flex items-start gap-2.5">
                            <CheckCircle2
                              size={16}
                              className="mt-1 shrink-0 text-[var(--pub-accent-cyan)]"
                            />
                            <span>{d}</span>
                          </li>
                        ))}
                      </ul>
                    </PublicCard>
                  )}

                  {Array.isArray(service.technologies) && service.technologies.length > 0 && (
                    <PublicCard className="p-6 sm:p-7">
                      <h2 className="text-xl font-semibold text-[var(--pub-ink)]">
                        Technology stack
                      </h2>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {service.technologies.map((tech) => (
                          <span
                            key={tech}
                            className="rounded-lg border border-[var(--pub-border)] bg-[var(--pub-surface-subtle)] px-3 py-1 font-mono text-xs font-medium text-[var(--pub-ink-2)]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </PublicCard>
                  )}

                  {(service.timeline ||
                    (Array.isArray(service.requirements) && service.requirements.length > 0)) && (
                    <PublicCard className="space-y-4 p-6 sm:p-7">
                      {service.timeline && (
                        <div>
                          <h2 className="text-lg font-semibold text-[var(--pub-ink)]">
                            Estimated timeline
                          </h2>
                          <p className="mt-1.5 text-sm leading-6 text-[var(--pub-ink-2)] sm:text-base">
                            {service.timeline}
                          </p>
                        </div>
                      )}
                      {Array.isArray(service.requirements) && service.requirements.length > 0 && (
                        <div>
                          <h2 className="text-lg font-semibold text-[var(--pub-ink)]">
                            What I need to start
                          </h2>
                          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-6 text-[var(--pub-ink-2)] sm:text-base">
                            {service.requirements.map((req) => (
                              <li key={req}>{req}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </PublicCard>
                  )}

                  {Array.isArray(service.faqs) && service.faqs.length > 0 && (
                    <section className="space-y-3">
                      <h2 className="text-xl font-semibold text-[var(--pub-ink)]">Service FAQs</h2>
                      <FaqAccordion items={service.faqs} />
                    </section>
                  )}
                </div>

                {/* Sticky Quote Sidebar */}
                <aside className="h-fit space-y-6 lg:sticky lg:top-24">
                  <PublicCard highlighted className="p-6">
                    <span className="mb-4 grid size-11 place-items-center rounded-xl bg-[var(--pub-primary-soft)] text-[var(--pub-primary)]">
                      <Icon size={20} aria-hidden="true" />
                    </span>
                    <h2 className="text-xl font-semibold tracking-tight text-[var(--pub-ink)]">
                      Request a quote
                    </h2>
                    <p className="mt-2 text-sm leading-6 text-[var(--pub-muted)]">
                      Tell me how your business works. You get a written quote and milestone timeline before work starts.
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
                        <WhatsAppIcon className="size-4 text-[var(--pub-ok)]" /> WhatsApp me
                      </PublicButton>
                    </div>
                  </PublicCard>
                </aside>
              </div>

              {/* Development Process */}
              <section className="border-t border-[var(--pub-border)] pt-12">
                <PublicSectionHeading
                  eyebrow="Process"
                  title="Development process"
                  description="Four clear stages from initial conversation to launch."
                />
                <ProcessSteps steps={SERVICE_PROCESS_STEPS} />
              </section>

              {/* Relevant Project Examples */}
              {relevantProjects.length > 0 && (
                <section className="border-t border-[var(--pub-border)] pt-12">
                  <PublicSectionHeading
                    eyebrow="Examples"
                    title="Relevant project examples"
                    linkTo="/portfolio"
                    linkLabel="View all work"
                  />
                  <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {relevantProjects.map((project) => (
                      <ProjectCard key={project.id} project={project} />
                    ))}
                  </div>
                </section>
              )}
            </div>
          ) : (
            <PublicEmptyState
              title="Service not found"
              description="This service may have been unpublished or moved."
              action={
                <PublicButton as={Link} to="/services" variant="secondary" size="sm">
                  Browse services
                </PublicButton>
              }
            />
          ))}
      </main>
    </>
  );
}
