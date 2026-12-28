import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  Database,
  ExternalLink,
  Layers,
  Monitor,
  Server,
} from "lucide-react";
import { Link, useOutletContext, useParams } from "react-router-dom";
import { apiClient } from "../../lib/api.js";
import { getProjectStatus, splitTechnologiesByLayer } from "../../lib/projectMeta.js";
import { sanitizeHtml } from "../../lib/sanitizeHtml.js";
import {
  breadcrumbSchema,
  resolveSeoImageUrl,
  siteOrigin,
} from "../../lib/schemaBuilders.js";
import { SITE_NAME } from "../../lib/siteConfig.js";
import { GithubIcon } from "../../components/layout/SocialIcons.jsx";
import {
  MediaImage,
  ProjectCard,
  PublicBadge,
  PublicBreadcrumbs,
  PublicButton,
  PublicCard,
  PublicEmptyState,
  PublicErrorState,
  PublicLoadingState,
  PublicPageHeading,
  PublicSectionHeading,
  SeoHead,
} from "../../components/public/index.js";

const readPublic = (path) => apiClient.get(path).then(({ data }) => data.data);

function formatDate(value) {
  if (!value) return "";
  return new Intl.DateTimeFormat(undefined, {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}

function TechLayerCard({ icon: Icon, title, items }) {
  return (
    <PublicCard className="p-5">
      <div className="flex items-center gap-2.5">
        <span className="grid size-9 place-items-center rounded-xl bg-[var(--pub-primary-soft)] text-[var(--pub-primary)]">
          <Icon size={17} aria-hidden="true" />
        </span>
        <h3 className="text-sm font-semibold text-[var(--pub-ink)]">{title}</h3>
      </div>
      {items.length > 0 ? (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {items.map((name) => (
            <span
              key={name}
              className="rounded-lg border border-[var(--pub-border)] bg-[var(--pub-surface-subtle)] px-2.5 py-1 font-mono text-xs text-[var(--pub-ink-2)]"
            >
              {name}
            </span>
          ))}
        </div>
      ) : (
        <p className="mt-3 text-xs leading-5 text-[var(--pub-muted)]">
          Pending confirmation from project owner.
        </p>
      )}
    </PublicCard>
  );
}

export default function PortfolioDetailPage() {
  const { slug } = useParams();
  const { settings } = useOutletContext() || {};

  const query = useQuery({
    queryKey: ["public", "portfolio-project", slug],
    queryFn: () => readPublic(`/public/portfolio/${encodeURIComponent(slug || "")}`),
    enabled: Boolean(slug),
  });

  const allProjectsQuery = useQuery({
    queryKey: ["public", "portfolio"],
    queryFn: () => readPublic("/public/portfolio"),
  });

  const project = query.data;
  const status = getProjectStatus(project);
  const techLayers = useMemo(
    () => splitTechnologiesByLayer(project?.technologies),
    [project?.technologies],
  );
  const safeHtml = useMemo(
    () => (project?.descriptionHtml ? sanitizeHtml(project.descriptionHtml) : ""),
    [project?.descriptionHtml],
  );
  const relatedProjects = useMemo(() => {
    const list = Array.isArray(allProjectsQuery.data) ? allProjectsQuery.data : [];
    return list.filter((item) => item?.slug && item.slug !== slug).slice(0, 3);
  }, [allProjectsQuery.data, slug]);

  const gallery = project?.images || [];
  const featureList = Array.isArray(project?.features) ? project.features : [];
  const isGithub = project?.projectUrl && project.projectUrl.includes("github.com");

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Portfolio", path: "/portfolio" },
    { name: project?.title || "Case study", path: `/portfolio/${slug}` },
  ];

  const schema = project
    ? {
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        name: project.title,
        description: project.shortDescription,
        applicationCategory: "WebApplication",
        operatingSystem: "Web",
        image: resolveSeoImageUrl(project.coverMediaId || "/profile.jpg", siteOrigin(settings)),
        dateCreated: project.completedAt || undefined,
        url: `${siteOrigin(settings).replace(/\/$/, "")}/portfolio/${project.slug}`,
        author: { "@type": "Person", name: SITE_NAME },
      }
    : null;

  return (
    <>
      <SeoHead
        title={
          project?.seoTitle ||
          (project?.title ? `${project.title} | ${SITE_NAME}` : `Project Not Found | ${SITE_NAME}`)
        }
        description={
          project?.seoDescription ||
          project?.shortDescription ||
          "Project case study by Eknath Changade."
        }
        imageId={project?.coverMediaId}
        noIndex={!query.isPending && !project}
        jsonLd={[breadcrumbSchema(crumbs, settings), schema].filter(Boolean)}
      />

      <main className="mx-auto w-full max-w-7xl px-5 pb-20 pt-10 sm:px-8 sm:pt-14 lg:pb-24">
        <PublicBreadcrumbs items={crumbs} />
        <Link
          to="/portfolio"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--pub-muted)] transition-colors hover:text-[var(--pub-primary)]"
        >
          <ArrowLeft size={14} /> All projects
        </Link>

        {query.isPending && <PublicLoadingState label="Loading project case study" />}
        {query.isError && (
          <PublicErrorState title="Project unavailable" onRetry={() => query.refetch()} />
        )}

        {!query.isPending && !query.isError && (
          project ? (
            <article className="space-y-10">
              {/* 1. Project Overview */}
              <header>
                <div className="mb-4 flex flex-wrap items-center gap-2">
                  <PublicBadge tone="neutral">{project.projectType || "Web Application"}</PublicBadge>
                  <PublicBadge tone={status.tone}>{status.label}</PublicBadge>
                  {project.clientName && (
                    <span className="text-xs font-medium text-[var(--pub-muted)]">
                      {project.clientName}
                    </span>
                  )}
                </div>

                <PublicPageHeading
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
              </header>

              {/* Cover Screenshot / Concept Mockup */}
              {project.coverMediaId && (
                <figure>
                  <div className="aspect-[16/9] overflow-hidden rounded-2xl border border-[var(--pub-border)] bg-[var(--pub-surface-alt)] shadow-[var(--pub-shadow-card)]">
                    <MediaImage
                      id={project.coverMediaId}
                      alt={`${project.title} interface preview`}
                      priority
                      width={1280}
                      height={720}
                      className="size-full object-cover"
                    />
                  </div>
                  {status.isDemo && (
                    <figcaption className="mt-2.5 text-xs text-[var(--pub-muted)]">
                      Concept UI preview mockup — replace with live screenshots when available.
                    </figcaption>
                  )}
                </figure>
              )}

              <div className="grid gap-10 lg:grid-cols-[1fr_21rem]">
                <div className="space-y-6">
                  {/* 2. Project Objective */}
                  <PublicCard className="p-6 sm:p-7">
                    <h2 className="text-lg font-semibold text-[var(--pub-ink)]">
                      Project objective
                    </h2>
                    <p className="mt-2.5 text-sm leading-7 text-[var(--pub-muted)] sm:text-base">
                      {project.objective ||
                        "Detailed project objective is pending owner confirmation and will be added once verified."}
                    </p>
                  </PublicCard>

                  {/* 3. Problem Statement */}
                  <PublicCard className="p-6 sm:p-7">
                    <h2 className="text-lg font-semibold text-[var(--pub-ink)]">Problem</h2>
                    <p className="mt-2.5 text-sm leading-7 text-[var(--pub-muted)] sm:text-base">
                      {project.problem ||
                        "Detailed problem statement is pending owner confirmation and will be added once verified."}
                    </p>
                  </PublicCard>

                  {/* 4. Solution */}
                  <PublicCard className="p-6 sm:p-7">
                    <h2 className="text-lg font-semibold text-[var(--pub-ink)]">Solution</h2>
                    <div className="mt-2.5 space-y-3 text-sm leading-7 text-[var(--pub-muted)] sm:text-base">
                      {project.solution && <p>{project.solution}</p>}
                      {safeHtml && (
                        <div
                          className="rich-content"
                          dangerouslySetInnerHTML={{ __html: safeHtml }}
                        />
                      )}
                      {!project.solution && !safeHtml && (
                        <p>Solution summary is pending owner confirmation.</p>
                      )}
                    </div>
                  </PublicCard>

                  {/* 5. Main Features */}
                  <PublicCard className="p-6 sm:p-7">
                    <h2 className="text-lg font-semibold text-[var(--pub-ink)]">Features</h2>
                    {featureList.length > 0 ? (
                      <ul className="mt-4 grid gap-2.5 text-sm text-[var(--pub-ink-2)] sm:grid-cols-2 sm:text-base">
                        {featureList.map((feature, index) => (
                          <li key={index} className="flex items-start gap-2.5">
                            <CheckCircle2
                              size={16}
                              className="mt-1 shrink-0 text-[var(--pub-ok)]"
                              aria-hidden="true"
                            />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-2.5 text-sm leading-7 text-[var(--pub-muted)] sm:text-base">
                        Feature breakdown is pending owner confirmation.
                      </p>
                    )}
                  </PublicCard>

                  {/* 6–8. Frontend / Backend / Database Technologies */}
                  <section className="space-y-4">
                    <h2 className="text-lg font-semibold text-[var(--pub-ink)]">
                      Technology stack
                    </h2>
                    <div className="grid gap-4 sm:grid-cols-3">
                      <TechLayerCard icon={Monitor} title="Frontend" items={techLayers.frontend} />
                      <TechLayerCard icon={Server} title="Backend" items={techLayers.backend} />
                      <TechLayerCard icon={Database} title="Database" items={techLayers.database} />
                    </div>
                  </section>

                  {/* 9. Architecture */}
                  <PublicCard className="p-6 sm:p-7">
                    <div className="flex items-center gap-2.5">
                      <Layers size={18} className="text-[var(--pub-accent-cyan)]" aria-hidden="true" />
                      <h2 className="text-lg font-semibold text-[var(--pub-ink)]">Architecture</h2>
                    </div>
                    <p className="mt-2.5 text-sm leading-7 text-[var(--pub-muted)] sm:text-base">
                      {project.architecture ||
                        "Architecture notes are pending owner confirmation so no technical details are assumed."}
                    </p>
                  </PublicCard>

                  {/* 10. Screenshots */}
                  <PublicCard className="p-6 sm:p-7">
                    <h2 className="text-lg font-semibold text-[var(--pub-ink)]">Screenshots</h2>
                    {gallery.length > 0 ? (
                      <div className="mt-4 grid gap-4 sm:grid-cols-2">
                        {gallery.map((item) => (
                          <figure
                            key={item.mediaFileId}
                            className="overflow-hidden rounded-xl border border-[var(--pub-border)] bg-[var(--pub-surface-alt)]"
                          >
                            <MediaImage
                              id={item.mediaFileId}
                              alt={item.altText || project.title}
                              className="aspect-[1.45/1] w-full object-cover"
                            />
                            {item.caption && (
                              <figcaption className="px-4 py-3 text-xs text-[var(--pub-muted)]">
                                {item.caption}
                              </figcaption>
                            )}
                          </figure>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-2.5 text-sm leading-7 text-[var(--pub-muted)] sm:text-base">
                        Additional real application screenshots are pending upload by the owner.
                      </p>
                    )}
                  </PublicCard>

                  {/* 11. Challenges */}
                  <PublicCard className="p-6 sm:p-7">
                    <h2 className="text-lg font-semibold text-[var(--pub-ink)]">Challenges</h2>
                    <p className="mt-2.5 text-sm leading-7 text-[var(--pub-muted)] sm:text-base">
                      {project.challenges ||
                        "Challenges and lessons learned are pending owner confirmation."}
                    </p>
                  </PublicCard>

                  {/* 12. Implementation Details */}
                  <PublicCard className="p-6 sm:p-7">
                    <h2 className="text-lg font-semibold text-[var(--pub-ink)]">
                      Implementation details
                    </h2>
                    {Array.isArray(project.responsibilities) && project.responsibilities.length > 0 ? (
                      <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-6 text-[var(--pub-ink-2)] sm:text-base">
                        {project.responsibilities.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-2.5 text-sm leading-7 text-[var(--pub-muted)] sm:text-base">
                        {project.implementationDetails ||
                          "Detailed implementation notes are pending owner confirmation."}
                      </p>
                    )}
                  </PublicCard>

                  {/* 15. Contact CTA */}
                  <section
                    className="rounded-3xl p-7 text-white shadow-[0_20px_48px_-22px_rgba(11,18,32,0.45)] sm:p-8"
                    style={{
                      background: "linear-gradient(135deg, #0b1220 0%, #172554 62%, #0e7490 100%)",
                    }}
                  >
                    <h3 className="text-xl font-bold text-white sm:text-2xl">
                      Need something like this for your business?
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-slate-200 sm:text-base">
                      I build tailored business websites, admin panels, booking/order systems, and REST APIs with clear scope and written quotes.
                    </p>
                    <div className="mt-5 flex flex-wrap gap-3">
                      <PublicButton as={Link} to="/quote">
                        Get a free quote <ArrowUpRight size={16} />
                      </PublicButton>
                      <Link
                        to="/contact"
                        className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/25 bg-white/10 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-white/20"
                      >
                        Send a message
                      </Link>
                    </div>
                  </section>
                </div>

                {/* 13. Sticky Project Details & Demo Link Sidebar */}
                <aside className="h-fit space-y-6 lg:sticky lg:top-24">
                  <PublicCard className="p-6">
                    <h2 className="text-sm font-semibold text-[var(--pub-ink)]">Project details</h2>
                    <dl className="mt-4 divide-y divide-[var(--pub-border)] text-sm">
                      <div className="py-3 first:pt-0">
                        <dt className="text-xs text-[var(--pub-muted)]">Status</dt>
                        <dd className="mt-1 font-semibold text-[var(--pub-ink)]">{status.label}</dd>
                      </div>
                      {project.clientName && (
                        <div className="py-3">
                          <dt className="text-xs text-[var(--pub-muted)]">Project label</dt>
                          <dd className="mt-0.5 font-medium text-[var(--pub-ink)]">
                            {project.clientName}
                          </dd>
                        </div>
                      )}
                      {project.completedAt && (
                        <div className="py-3">
                          <dt className="text-xs text-[var(--pub-muted)]">Completed date</dt>
                          <dd className="mt-0.5 font-medium text-[var(--pub-ink)]">
                            {formatDate(project.completedAt)}
                          </dd>
                        </div>
                      )}
                      <div className="py-3">
                        <dt className="text-xs text-[var(--pub-muted)]">Live demo</dt>
                        <dd className="mt-2">
                          {project.projectUrl ? (
                            <PublicButton
                              as="a"
                              href={project.projectUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              variant="secondary"
                              size="sm"
                              className="w-full"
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
                            </PublicButton>
                          ) : (
                            <p className="text-xs text-[var(--pub-muted)]">
                              No public live demo link yet. Available on request.
                            </p>
                          )}
                        </dd>
                      </div>
                    </dl>
                  </PublicCard>
                </aside>
              </div>

              {/* 14. Related Projects */}
              {relatedProjects.length > 0 && (
                <section className="border-t border-[var(--pub-border)] pt-12">
                  <PublicSectionHeading
                    eyebrow="More Work"
                    title="Related projects"
                    linkTo="/portfolio"
                    linkLabel="View all"
                  />
                  <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {relatedProjects.map((item) => (
                      <ProjectCard key={item.id} project={item} />
                    ))}
                  </div>
                </section>
              )}
            </article>
          ) : (
            <PublicEmptyState
              title="Project not found"
              description="This project may have been unpublished or moved."
              action={
                <PublicButton as={Link} to="/portfolio" variant="secondary" size="sm">
                  Browse projects
                </PublicButton>
              }
            />
          )
        )}
      </main>
    </>
  );
}
