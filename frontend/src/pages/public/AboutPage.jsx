import { useQuery } from "@tanstack/react-query";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  CalendarCheck,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  Compass,
  Eye,
  FileSpreadsheet,
  FileText,
  Globe,
  GraduationCap,
  Mail,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { Link, useOutletContext } from "react-router-dom";
import { apiClient, publicMediaUrl } from "../../lib/api.js";
import { breadcrumbSchema, socialSchema } from "../../lib/schemaBuilders.js";
import {
  SERVICE_PROCESS_STEPS,
  SITE_NAME,
  SITE_TAGLINE,
  VERIFIED_EDUCATION,
  VERIFIED_SKILL_GROUPS,
  VERIFIED_TRAINING,
  resolveContactEmail,
  resolveWhatsAppUrl,
} from "../../lib/siteConfig.js";
import { WhatsAppIcon } from "../../components/layout/SocialIcons.jsx";
import {
  MediaImage,
  ProcessSteps,
  ProjectCard,
  PublicBadge,
  PublicBreadcrumbs,
  PublicButton,
  PublicCard,
  PublicErrorState,
  PublicLoadingState,
  PublicSectionHeading,
  ScrollReveal,
  SeoHead,
} from "../../components/public/index.js";

const readPublic = (path) => apiClient.get(path).then(({ data }) => data.data);

const ABOUT_PROBLEMS = [
  {
    problem: "Customers can't find me online.",
    solution: "A clean business website",
    icon: Globe,
  },
  {
    problem: "I manage everything in Excel and WhatsApp.",
    solution: "A simple admin panel",
    icon: FileSpreadsheet,
  },
  {
    problem: "I need bookings or orders online.",
    solution: "A booking or ordering system",
    icon: CalendarCheck,
  },
];

const BUSINESS_CLIENT_BENEFITS = [
  {
    title: "Direct contact",
    description: "You talk to the person who writes your code—no middle layers.",
    icon: MessageCircle,
  },
  {
    title: "Clear scope",
    description: "We agree on features, price and timeline before I start.",
    icon: ClipboardCheck,
  },
  {
    title: "Transparent Pricing",
    description: "Clear starting packages and written quotes with no surprise charges.",
    icon: CheckCircle2,
  },
  {
    title: "Visible progress",
    description: "You see working demos along the way with regular updates.",
    icon: Eye,
  },
  {
    title: "Professional Development",
    description: "Structured React and Spring Boot builds tested across mobile and desktop.",
    icon: Code2,
  },
  {
    title: "Proper handover",
    description: "I show you how to use what I build and hand over clean source code.",
    icon: UserCheck,
  },
];

const CLIENT_PROJECT_BENEFITS = [
  {
    title: "Mobile-First Responsive UI",
    description: "Screens designed to stay fast and clear on phones, tablets, and desktops.",
  },
  {
    title: "Clean, Maintainable Codebase",
    description: "Modular components and layered REST APIs that stay easy to extend later.",
  },
  {
    title: "Secure Auth & Input Validation",
    description: "Server-side validation, protected endpoints, and sanitized user inputs.",
  },
  {
    title: "Organized Databases & APIs",
    description: "Structured MySQL/MongoDB schemas and well-documented REST endpoints.",
  },
  {
    title: "Performance & Basic SEO",
    description: "Semantic HTML, metadata, lazy loading, and fast asset delivery out of the box.",
  },
  {
    title: "Deployment & Launch Support",
    description: "Smooth deployment setup so your website or app goes live cleanly.",
  },
];

const JOURNEY_STEPS = [
  {
    period: "2019 – 2023",
    title: "B.E. in Information Technology",
    place: "Anuradha Engineering College, Chikhli",
    description:
      "Built strong foundations in software engineering, databases, web fundamentals, and problem solving.",
  },
  {
    period: "Specialized Training",
    title: "Full Stack Java Developer Program",
    place: "SEED Infotech, Pune",
    description:
      "Completed structured hands-on training across Core Java, Advanced Java, Spring Boot, Hibernate, SQL, and React.js.",
  },
  {
    period: "Current Focus",
    title: "Freelance Web & App Development",
    place: "Pune, Maharashtra · Remote Worldwide",
    description:
      "Helping small businesses and startups launch business websites, admin dashboards, booking/ordering workflows, and REST APIs.",
  },
];

const ENGINEERING_PRINCIPLES = [
  {
    title: "Clean Architecture",
    description:
      "Modular React components, layered REST APIs, and normalized schemas that stay easy to extend.",
    icon: Code2,
  },
  {
    title: "Security-First",
    description:
      "Server-side validation, strong auth, sanitized output, rate limiting, and least-privilege access.",
    icon: ShieldCheck,
  },
  {
    title: "Clear Communication",
    description:
      "Written scope before coding, working milestone demos, and straightforward handover.",
    icon: MessageCircle,
  },
];

const PROCESS_ITEMS = SERVICE_PROCESS_STEPS.map((title, idx) => ({
  title,
  description: [
    "We discuss your goals, workflows, and target customers.",
    "You receive a clear written quote, deliverables, and milestones.",
    "Development happens in stages with live demo check-ins.",
    "Testing, launch setup, and clear handover walkthrough.",
  ][idx],
}));

export default function AboutPage() {
  const { settings, profile } = useOutletContext() || {};
  const projectsQuery = useQuery({
    queryKey: ["public", "portfolio"],
    queryFn: () => readPublic("/public/portfolio"),
  });
  const showcaseProjects = (projectsQuery.data || []).slice(0, 3);
  const whatsappUrl = resolveWhatsAppUrl(profile);
  const contactEmail = resolveContactEmail(settings, profile);
  const photoId = profile?.profileImageId || "/profile.jpg";
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "About", path: "/about" },
  ];

  return (
    <>
      <SeoHead
        title={`About ${SITE_NAME} | Freelance Java & React Developer`}
        description="Hi, I'm Eknath, a freelance Java and React developer in Pune. I build clean business websites, simple admin panels, and booking or ordering systems."
        imageId={photoId}
        jsonLd={[socialSchema(profile, settings), breadcrumbSchema(crumbs, settings)].filter(
          Boolean,
        )}
      />

      <main className="mx-auto w-full max-w-7xl space-y-16 px-5 pb-20 pt-10 sm:px-8 sm:pt-14 lg:space-y-20 lg:pb-24">
        {/* 1. Breadcrumbs & Hero / Professional Introduction */}
        <section>
          <PublicBreadcrumbs items={crumbs} />
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-12">
            <div className="flex flex-col justify-center">
              <PublicBadge tone="primary" className="mb-6 w-fit px-4 py-1.5 text-sm font-medium">
                <span className="size-2 rounded-full bg-[var(--pub-ok)]" />
                {SITE_TAGLINE}
              </PublicBadge>
              <h1 className="text-[34px] font-bold leading-[1.12] tracking-tight text-[var(--pub-ink)] lg:text-[48px] lg:leading-[1.08]">
                You have a business to run. I&apos;ll build the software behind it.
              </h1>
              <p className="mt-5 text-base leading-7 text-[var(--pub-muted)] sm:text-lg">
                Hi, I&apos;m Eknath, a freelance Java and React developer in Pune.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <PublicButton as={Link} to="/quote" size="lg">
                  Get a free quote <ArrowUpRight size={17} />
                </PublicButton>
                <PublicButton
                  as="a"
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="secondary"
                  size="lg"
                >
                  <WhatsAppIcon className="size-5 text-[var(--pub-ok)]" /> WhatsApp me
                </PublicButton>
              </div>
            </div>

            <div className="group relative mx-auto w-full max-w-md">
              <div
                aria-hidden="true"
                className="hero-blob-glow pointer-events-none absolute -inset-6 rounded-full opacity-75 blur-2xl"
              />
              <div className="relative overflow-hidden rounded-3xl border border-[var(--pub-border)] bg-[var(--pub-surface)] p-2.5 shadow-[var(--pub-shadow-card)]">
                <div className="relative aspect-[4/4.2] overflow-hidden rounded-2xl bg-[var(--pub-surface-alt)] lg:aspect-[4/4.4]">
                  <MediaImage
                    id={photoId}
                    alt="Eknath Changade, freelance Java and React developer in Pune"
                    priority
                    width={448}
                    height={493}
                    className="size-full object-cover object-top transition-transform duration-500 ease-out motion-reduce:transition-none group-hover:scale-[1.03]"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b1220]/70 via-transparent to-transparent"
                  />
                  <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-[#0b1220]/80 px-3.5 py-1.5 text-sm font-medium text-white backdrop-blur-md">
                    <MapPin size={14} className="text-[#22d3ee]" />
                    {profile?.location || "Pune, Maharashtra, India"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Quick Facts (structured entity summary for visitors & AI answer engines) */}
        <section aria-labelledby="quick-facts-heading">
          <PublicCard className="p-6 sm:p-7">
            <h2
              id="quick-facts-heading"
              className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--pub-accent-cyan)]"
            >
              Quick Facts
            </h2>
            <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <dt className="text-xs text-[var(--pub-muted)]">Role</dt>
                <dd className="mt-0.5 font-semibold text-[var(--pub-ink)]">
                  Freelance Java &amp; React Developer
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--pub-muted)]">Location</dt>
                <dd className="mt-0.5 font-semibold text-[var(--pub-ink)]">
                  Pune, Maharashtra, India (IST)
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--pub-muted)]">Core Stack</dt>
                <dd className="mt-0.5 font-semibold text-[var(--pub-ink)]">
                  Java, Spring Boot, React.js, MySQL
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--pub-muted)]">Availability</dt>
                <dd className="mt-0.5 font-semibold text-[var(--pub-ink)]">
                  Remote &amp; Pune · Project-based
                </dd>
              </div>
            </dl>
          </PublicCard>
        </section>

        {/* 3. Sound familiar? */}
        <section>
          <ScrollReveal>
            <PublicSectionHeading
              eyebrow="Problems I Solve"
              title="Sound familiar?"
              description="Common business bottlenecks I turn into simple, reliable web tools."
            />
          </ScrollReveal>
          <div className="grid gap-5 md:grid-cols-3">
            {ABOUT_PROBLEMS.map((item, index) => {
              const Icon = item.icon;
              return (
                <ScrollReveal key={item.problem} delayMs={index * 70} className="h-full">
                  <PublicCard className="group flex h-full flex-col justify-between p-7">
                    <div>
                      <span className="grid size-12 place-items-center rounded-xl bg-[var(--pub-primary-soft)] text-[var(--pub-primary)]">
                        <Icon size={21} aria-hidden="true" />
                      </span>
                      <p className="mt-6 text-lg font-medium leading-7 text-[var(--pub-ink)]">
                        &ldquo;{item.problem}&rdquo;
                      </p>
                    </div>
                    <div className="mt-6 flex items-center gap-2 border-t border-[var(--pub-border)] pt-4 text-sm font-semibold text-[var(--pub-accent-cyan)]">
                      <ArrowRight size={15} aria-hidden="true" />
                      <span>{item.solution}</span>
                    </div>
                  </PublicCard>
                </ScrollReveal>
              );
            })}
          </div>
        </section>

        {/* 3. About Me & Development Philosophy */}
        <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <ScrollReveal className="h-full">
            <PublicCard className="relative flex h-full flex-col justify-between overflow-hidden p-7 sm:p-9">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-1"
                style={{ background: "var(--pub-btn-gradient)" }}
              />
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--pub-accent-cyan)]">
                  About Me
                </p>
                <p className="mt-3 text-lg leading-8 text-[var(--pub-ink)] sm:text-xl">
                  I studied Information Technology and trained in Full Stack Java. I enjoy turning
                  messy, manual work into simple screens that people can actually use.
                </p>
                <p className="mt-4 text-base leading-7 text-[var(--pub-muted)]">
                  Whether you are launching your first business website, organizing records in an
                  admin dashboard, or improving an existing Spring Boot &amp; React application, I
                  focus on clear communication, honest scope, and dependable handover.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--pub-border)] pt-6">
                <div className="flex flex-wrap items-center gap-5 text-sm text-[var(--pub-muted)]">
                  <span className="inline-flex items-center gap-2">
                    <MapPin size={15} className="text-[var(--pub-primary)]" />
                    {profile?.location || "Pune, Maharashtra, India"}
                  </span>
                  {contactEmail && (
                    <a
                      href={`mailto:${contactEmail}`}
                      className="inline-flex items-center gap-2 break-all transition-colors hover:text-[var(--pub-primary)]"
                    >
                      <Mail size={15} className="text-[var(--pub-primary)]" />
                      {contactEmail}
                    </a>
                  )}
                </div>
                <a
                  href={
                    profile?.resumeMediaId
                      ? publicMediaUrl(profile.resumeMediaId)
                      : "/resume.pdf"
                  }
                  download="Eknath_Changade_Resume.pdf"
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--pub-border)] bg-[var(--pub-surface-subtle)] px-5 py-2 text-sm font-medium text-[var(--pub-ink-2)] transition-colors hover:border-[var(--pub-primary)] hover:text-[var(--pub-primary)]"
                >
                  <ArrowDown size={15} aria-hidden="true" />
                  Download resume
                </a>
              </div>
            </PublicCard>
          </ScrollReveal>

          <ScrollReveal delayMs={70} className="h-full">
            <PublicCard className="flex h-full flex-col p-7 sm:p-8">
              <span className="grid size-11 place-items-center rounded-xl bg-[var(--pub-accent-cyan-soft)] text-[var(--pub-accent-cyan)]">
                <Compass size={20} aria-hidden="true" />
              </span>
              <h2 className="mt-5 text-xl font-semibold text-[var(--pub-ink)]">
                My Development Philosophy
              </h2>
              <p className="mt-3 text-sm leading-7 text-[var(--pub-muted)]">
                Good software should feel effortless for the people using it every day. I prefer
                practical, proven architecture over unnecessary complexity—shipping working
                features cleanly, validating every input, and leaving your codebase easy to grow.
              </p>
              <div className="mt-auto pt-5">
                <Link
                  to="/services"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--pub-primary)] hover:text-[var(--pub-primary-hover)]"
                >
                  Explore my services <ArrowRight size={14} />
                </Link>
              </div>
            </PublicCard>
          </ScrollReveal>
        </section>

        {/* 4. My Journey */}
        <section>
          <ScrollReveal>
            <PublicSectionHeading
              eyebrow="Background"
              title="My Journey"
              description="Verified education, focused full-stack training, and independent client work."
            />
          </ScrollReveal>
          <ol className="grid gap-5 md:grid-cols-3">
            {JOURNEY_STEPS.map((step, index) => (
              <ScrollReveal key={step.title} delayMs={index * 60} className="h-full">
                <PublicCard className="flex h-full flex-col p-6">
                  <span className="w-fit rounded-full border border-[var(--pub-primary)]/20 bg-[var(--pub-primary-soft)] px-3 py-0.5 font-mono text-xs font-semibold text-[var(--pub-primary)]">
                    {step.period}
                  </span>
                  <h3 className="mt-4 text-lg font-semibold text-[var(--pub-ink)]">{step.title}</h3>
                  <p className="mt-1 text-sm font-medium text-[var(--pub-accent-cyan)]">
                    {step.place}
                  </p>
                  <p className="mt-3 text-sm leading-6 text-[var(--pub-muted)]">
                    {step.description}
                  </p>
                </PublicCard>
              </ScrollReveal>
            ))}
          </ol>
        </section>

        {/* 5. Why work with me — TWO SEPARATE BENEFIT SECTIONS */}
        <section className="space-y-12">
          <div>
            <ScrollReveal>
              <PublicSectionHeading
                eyebrow="For Business Clients"
                title="Why work with me"
                description="What you can expect when hiring me directly for your business website or web app."
              />
            </ScrollReveal>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {BUSINESS_CLIENT_BENEFITS.map((item, index) => {
                const Icon = item.icon;
                return (
                  <ScrollReveal key={item.title} delayMs={index * 45} className="h-full">
                    <PublicCard className="flex h-full items-start gap-4 p-6">
                      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[var(--pub-primary-soft)] text-[var(--pub-primary)]">
                        <Icon size={20} aria-hidden="true" />
                      </span>
                      <div>
                        <h3 className="text-base font-semibold text-[var(--pub-ink)]">
                          {item.title}
                        </h3>
                        <p className="mt-1.5 text-sm leading-6 text-[var(--pub-muted)]">
                          {item.description}
                        </p>
                      </div>
                    </PublicCard>
                  </ScrollReveal>
                );
              })}
            </div>
          </div>

          <div>
            <ScrollReveal>
              <PublicSectionHeading
                eyebrow="For Client Projects"
                title="What Every Project Gets"
                description="Practical engineering standards applied to your websites, dashboards, booking flows, and APIs."
              />
            </ScrollReveal>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {CLIENT_PROJECT_BENEFITS.map((item) => (
                <PublicCard key={item.title} className="flex items-start gap-3 p-5">
                  <Sparkles
                    size={17}
                    aria-hidden="true"
                    className="mt-0.5 shrink-0 text-[var(--pub-accent-cyan)]"
                  />
                  <div>
                    <h3 className="text-sm font-semibold text-[var(--pub-ink)]">{item.title}</h3>
                    <p className="mt-1 text-sm leading-6 text-[var(--pub-muted)]">
                      {item.description}
                    </p>
                  </div>
                </PublicCard>
              ))}
            </div>
          </div>
        </section>

        {/* 6. My Working Process */}
        <section>
          <ScrollReveal>
            <PublicSectionHeading
              eyebrow="Process"
              title="My Working Process"
              description="Predictable steps from initial discussion to launch and handover."
            />
          </ScrollReveal>
          <ProcessSteps steps={PROCESS_ITEMS} />
        </section>

        {/* 7. Education & Training */}
        <section className="grid gap-6 lg:grid-cols-2">
          <ScrollReveal className="h-full">
            <PublicCard className="h-full p-6 sm:p-7">
              <div className="flex items-center gap-2.5">
                <GraduationCap size={19} className="text-[var(--pub-primary)]" aria-hidden="true" />
                <h2 className="text-lg font-semibold text-[var(--pub-ink)]">Education</h2>
              </div>
              {VERIFIED_EDUCATION.map((edu) => (
                <div key={edu.id} className="mt-4 space-y-1">
                  <p className="text-base font-semibold text-[var(--pub-ink)]">{edu.degree}</p>
                  <p className="text-sm font-medium text-[var(--pub-ink-2)]">{edu.institution}</p>
                  <p className="text-xs text-[var(--pub-muted)]">{edu.period}</p>
                  <p className="pt-1 text-sm leading-6 text-[var(--pub-muted)]">{edu.description}</p>
                </div>
              ))}
            </PublicCard>
          </ScrollReveal>
          <ScrollReveal delayMs={60} className="h-full">
            <PublicCard className="h-full p-6 sm:p-7">
              <div className="flex items-center gap-2.5">
                <FileText size={19} className="text-[var(--pub-primary)]" aria-hidden="true" />
                <h2 className="text-lg font-semibold text-[var(--pub-ink)]">
                  Professional Training
                </h2>
              </div>
              {VERIFIED_TRAINING.map((trn) => (
                <div key={trn.id} className="mt-4 space-y-1">
                  <p className="text-base font-semibold text-[var(--pub-ink)]">{trn.program}</p>
                  <p className="text-sm font-medium text-[var(--pub-ink-2)]">{trn.institution}</p>
                  <p className="pt-1 text-sm leading-6 text-[var(--pub-muted)]">{trn.description}</p>
                </div>
              ))}
            </PublicCard>
          </ScrollReveal>
        </section>

        {/* 8. Technical Skills */}
        <section>
          <ScrollReveal>
            <PublicSectionHeading
              eyebrow="Stack"
              title="Technical skills"
              linkTo="/resume"
              linkLabel="View resume page"
            />
          </ScrollReveal>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {VERIFIED_SKILL_GROUPS.map((group) => (
              <PublicCard key={group.category} className="p-5">
                <h3 className="text-sm font-semibold text-[var(--pub-ink)]">{group.category}</h3>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {group.items.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg border border-[var(--pub-border)] bg-[var(--pub-surface-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--pub-ink-2)]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </PublicCard>
            ))}
          </div>
        </section>

        {/* 9. Engineering Principles */}
        <section>
          <ScrollReveal>
            <PublicSectionHeading eyebrow="Standards" title="Engineering principles" />
          </ScrollReveal>
          <div className="grid gap-5 md:grid-cols-3">
            {ENGINEERING_PRINCIPLES.map(({ title, description, icon: Icon }) => (
              <PublicCard key={title} className="p-6">
                <span className="grid size-10 place-items-center rounded-xl bg-[var(--pub-primary-soft)] text-[var(--pub-primary)]">
                  <Icon size={19} aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-base font-semibold text-[var(--pub-ink)]">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-[var(--pub-muted)]">{description}</p>
              </PublicCard>
            ))}
          </div>
        </section>

        {/* 10. Portfolio Preview */}
        {(projectsQuery.isPending || showcaseProjects.length > 0) && (
          <section>
            <ScrollReveal>
              <PublicSectionHeading
                eyebrow="Portfolio Preview"
                title="See what I've built"
                linkTo="/portfolio"
                linkLabel="View my work"
              />
            </ScrollReveal>
            {projectsQuery.isPending && <PublicLoadingState label="Loading projects" />}
            {projectsQuery.isError && (
              <PublicErrorState
                title="Projects unavailable"
                onRetry={() => projectsQuery.refetch()}
              />
            )}
            {!projectsQuery.isPending && !projectsQuery.isError && showcaseProjects.length > 0 && (
              <div className="grid gap-6 md:grid-cols-3">
                {showcaseProjects.map((project, index) => (
                  <ScrollReveal key={project.id} delayMs={index * 60} className="h-full">
                    <ProjectCard project={project} />
                  </ScrollReveal>
                ))}
              </div>
            )}
          </section>
        )}

        {/* 11. Closing Contact CTA */}
        <ScrollReveal>
          <section
            className="relative overflow-hidden rounded-3xl p-8 text-white shadow-[0_24px_56px_-22px_rgba(11,18,32,0.45)] sm:p-10"
            style={{
              background: "linear-gradient(135deg, #0b1220 0%, #172554 62%, #0e7490 100%)",
            }}
          >
            <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
              <div className="max-w-xl">
                <h2 className="text-[26px] font-bold leading-tight tracking-tight text-white sm:text-[32px]">
                  Have an idea? Tell me about it. The first conversation is free.
                </h2>
                <p className="mt-2.5 text-sm leading-6 text-slate-200 sm:text-base">
                  Share your goals and I&apos;ll reply with a clear plan and written quote.
                </p>
              </div>
              <PublicButton as={Link} to="/quote" size="lg" className="shrink-0">
                Get a free quote <ArrowUpRight size={17} />
              </PublicButton>
            </div>
          </section>
        </ScrollReveal>
      </main>
    </>
  );
}
