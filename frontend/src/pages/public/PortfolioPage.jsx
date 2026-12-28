import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, Search, X } from "lucide-react";
import { Link, useOutletContext } from "react-router-dom";
import { apiClient } from "../../lib/api.js";
import { getProjectStatus } from "../../lib/projectMeta.js";
import { breadcrumbSchema } from "../../lib/schemaBuilders.js";
import {
  ProjectCard,
  PublicBreadcrumbs,
  PublicButton,
  PublicEmptyState,
  PublicErrorState,
  PublicLoadingState,
  PublicPageHeading,
  ScrollReveal,
  SeoHead,
} from "../../components/public/index.js";

const readPublic = (path) => apiClient.get(path).then(({ data }) => data.data);

export default function PortfolioPage() {
  const { settings } = useOutletContext() || {};
  const query = useQuery({
    queryKey: ["public", "portfolio"],
    queryFn: () => readPublic("/public/portfolio"),
  });

  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [activeStatus, setActiveStatus] = useState("All");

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

  const statuses = useMemo(() => {
    const unique = new Set(["All"]);
    for (const p of projects) {
      unique.add(getProjectStatus(p).label);
    }
    return Array.from(unique);
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return projects.filter((p) => {
      const catOk = activeCategory === "All" || p.projectType === activeCategory;
      const statusOk = activeStatus === "All" || getProjectStatus(p).label === activeStatus;
      if (!catOk || !statusOk) return false;
      if (!q) return true;
      const haystack = [
        p.title,
        p.shortDescription,
        p.projectType,
        getProjectStatus(p).label,
        ...(p.technologies || []).map((t) => t.name),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [projects, searchTerm, activeCategory, activeStatus]);

  const hasActiveFilters =
    activeCategory !== "All" || activeStatus !== "All" || searchTerm.trim().length > 0;

  const clearFilters = () => {
    setActiveCategory("All");
    setActiveStatus("All");
    setSearchTerm("");
  };

  const metaDescription = projects.length
    ? `Explore demo, personal, and concept web projects by Eknath Changade, including ${projects
        .slice(0, 3)
        .map((p) => p.title)
        .join(", ")}${projects.length > 3 ? ", and more" : ""}.`
    : "Web application, demo, and concept projects built by Eknath Changade.";

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Portfolio", path: "/portfolio" },
  ];

  return (
    <>
      <SeoHead
        title="Projects & Work | Eknath Changade"
        description={metaDescription}
        jsonLd={[breadcrumbSchema(crumbs, settings)].filter(Boolean)}
      />

      <main className="mx-auto w-full max-w-7xl space-y-12 px-5 pb-20 pt-10 sm:px-8 sm:pt-14 lg:pb-24">
        <section>
          <PublicBreadcrumbs items={crumbs} />
          <PublicPageHeading
            eyebrow="Portfolio"
            title="My work"
            description="Selected projects, what each one solves, its honest status, and the technologies behind it."
          />

          {projects.length > 0 && (
            <div className="mt-8 space-y-4 rounded-2xl border border-[var(--pub-border)] bg-[var(--pub-surface-alt)] p-4 sm:p-5">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div
                  className="flex flex-wrap gap-2"
                  role="group"
                  aria-label="Filter projects by category"
                >
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setActiveCategory(cat)}
                      aria-pressed={activeCategory === cat}
                      className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-[var(--pub-primary)] ${
                        activeCategory === cat
                          ? "bg-[var(--pub-primary)] text-white"
                          : "border border-[var(--pub-border)] bg-[var(--pub-surface)] text-[var(--pub-ink-2)] hover:border-[var(--pub-primary)] hover:text-[var(--pub-primary)]"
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
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--pub-muted)]"
                  />
                  <input
                    type="search"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search projects or tech…"
                    className="w-full rounded-full border border-[var(--pub-border)] bg-[var(--pub-surface)] py-2 pl-9 pr-4 text-base text-[var(--pub-ink)] outline-none placeholder:text-[var(--pub-muted)] focus:border-[var(--pub-primary)] sm:text-sm"
                  />
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--pub-border)] pt-3">
                <div
                  className="flex flex-wrap items-center gap-2"
                  role="group"
                  aria-label="Filter projects by status"
                >
                  <span className="text-xs font-medium text-[var(--pub-muted)]">Status:</span>
                  {statuses.map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setActiveStatus(st)}
                      aria-pressed={activeStatus === st}
                      className={`rounded-full px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[var(--pub-primary)] ${
                        activeStatus === st
                          ? "bg-[var(--pub-navy)] text-white"
                          : "border border-[var(--pub-border)] bg-[var(--pub-surface)] text-[var(--pub-muted)] hover:border-[var(--pub-border-strong)] hover:text-[var(--pub-ink)]"
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-3 text-xs text-[var(--pub-muted)]">
                  <span>
                    Showing <strong className="text-[var(--pub-ink)]">{filteredProjects.length}</strong> of{" "}
                    {projects.length}
                  </span>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="inline-flex items-center gap-1 font-semibold text-[var(--pub-primary)] hover:text-[var(--pub-primary-hover)]"
                    >
                      <X size={13} /> Clear
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </section>

        <section>
          {query.isPending && <PublicLoadingState label="Loading portfolio" />}
          {query.isError && (
            <PublicErrorState
              title="Portfolio unavailable"
              onRetry={() => query.refetch()}
            />
          )}
          {!query.isPending && !query.isError && (
            filteredProjects.length ? (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filteredProjects.map((project, idx) => (
                  <ScrollReveal key={project.id} delayMs={Math.min(idx, 5) * 45} className="h-full">
                    <ProjectCard project={project} />
                  </ScrollReveal>
                ))}
              </div>
            ) : (
              <PublicEmptyState
                title={hasActiveFilters ? "No projects match your filters" : "Projects are being prepared"}
                description={
                  hasActiveFilters
                    ? "Try a different search keyword, category, or status."
                    : "Case studies will be published here soon."
                }
                action={
                  hasActiveFilters ? (
                    <PublicButton type="button" variant="secondary" size="sm" onClick={clearFilters}>
                      Reset filters
                    </PublicButton>
                  ) : undefined
                }
              />
            )
          )}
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
                  Need a website, dashboard, or custom app built like these?
                </h2>
                <p className="mt-2.5 text-sm leading-6 text-slate-200 sm:text-base">
                  Share your requirements and I&apos;ll send a clear plan and written quote.
                </p>
              </div>
              <PublicButton as={Link} to="/quote" size="lg" className="shrink-0">
                Start a Project <ArrowUpRight size={17} />
              </PublicButton>
            </div>
          </section>
        </ScrollReveal>
      </main>
    </>
  );
}
