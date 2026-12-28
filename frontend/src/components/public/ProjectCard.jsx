import { ArrowRight, ArrowUpRight, ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";
import { getProjectStatus } from "../../lib/projectMeta.js";
import TiltCard from "../TiltCard.jsx";
import { GithubIcon } from "../layout/SocialIcons.jsx";
import Badge from "./Badge.jsx";
import MediaImage from "./MediaImage.jsx";

export default function ProjectCard({ project }) {
  const isGithub = project.projectUrl && project.projectUrl.includes("github.com");
  const status = getProjectStatus(project);

  return (
    <TiltCard>
      <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--pub-border)] bg-[var(--pub-surface)] shadow-[var(--pub-shadow-card)] transition-all duration-200 motion-reduce:transition-none hover:-translate-y-1 hover:border-[var(--pub-primary)]/45">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[2px] opacity-60 transition-opacity duration-200 group-hover:opacity-100"
          style={{ background: "var(--pub-btn-gradient)" }}
        />

        {project.coverMediaId && (
          <Link
            to={`/portfolio/${project.slug}`}
            className="relative block aspect-[16/10] overflow-hidden border-b border-[var(--pub-border)] bg-[var(--pub-surface-alt)]"
          >
            <MediaImage
              id={project.coverMediaId}
              alt={project.title}
              width={640}
              height={400}
              className="size-full object-cover transition-transform duration-500 ease-out motion-reduce:transition-none group-hover:scale-[1.04]"
            />
          </Link>
        )}

        <div className="flex flex-1 flex-col p-6">
          <div className="mb-3.5 flex flex-wrap gap-2">
            {project.projectType && <Badge tone="neutral">{project.projectType}</Badge>}
            <Badge tone={status.tone}>{status.label}</Badge>
          </div>

          <div className="flex items-start justify-between gap-3">
            <Link to={`/portfolio/${project.slug}`}>
              <h3 className="text-lg font-semibold leading-snug tracking-tight text-[var(--pub-ink)] transition-colors group-hover:text-[var(--pub-primary)]">
                {project.title}
              </h3>
            </Link>
            <Link
              to={`/portfolio/${project.slug}`}
              aria-label={`View case study for ${project.title}`}
              className="grid size-8 shrink-0 place-items-center rounded-full border border-[var(--pub-border)] bg-[var(--pub-surface-subtle)] text-[var(--pub-muted)] transition-colors hover:border-[var(--pub-primary)] hover:text-[var(--pub-primary)]"
            >
              <ArrowUpRight size={15} />
            </Link>
          </div>

          <p className="mt-2.5 line-clamp-2 flex-1 text-sm leading-6 text-[var(--pub-muted)]">
            {project.shortDescription}
          </p>

          {project.technologies?.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {project.technologies.slice(0, 4).map((technology) => (
                <span
                  key={technology.id}
                  className="rounded-lg border border-[var(--pub-border)] bg-[var(--pub-surface-subtle)] px-2.5 py-0.5 font-mono text-xs text-[var(--pub-ink-2)]"
                >
                  {technology.name}
                </span>
              ))}
            </div>
          )}

          <div className="mt-5 flex items-center justify-between border-t border-[var(--pub-border)] pt-4">
            <Link
              to={`/portfolio/${project.slug}`}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--pub-primary)] transition-colors hover:text-[var(--pub-primary-hover)]"
            >
              Case study
              <ArrowRight
                size={14}
                className="transition-transform duration-200 motion-reduce:transition-none group-hover:translate-x-1"
              />
            </Link>
            {project.projectUrl && (
              <a
                href={project.projectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--pub-muted)] transition-colors hover:text-[var(--pub-ink)]"
              >
                {isGithub ? (
                  <>
                    <GithubIcon className="size-3.5" /> Source code
                  </>
                ) : (
                  <>
                    <ExternalLink size={13} /> Live demo
                  </>
                )}
              </a>
            )}
          </div>
        </div>
      </article>
    </TiltCard>
  );
}
