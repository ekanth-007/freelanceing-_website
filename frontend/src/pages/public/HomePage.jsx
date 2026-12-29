import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarCheck,
  Check,
  ClipboardCheck,
  Code2,
  Eye,
  Globe,
  Layers,
  LayoutDashboard,
  MessageCircle,
  Quote,
  Server,
  ShoppingBag,
  UserCheck,
} from "lucide-react";
import { Link, useOutletContext } from "react-router-dom";
import { apiClient } from "../../lib/api.js";
import { sanitizeHtml } from "../../lib/sanitizeHtml.js";
import { trackConversionEvent } from "../../lib/trackEvent.js";
import {
  LAST_UPDATED_DATE,
  faqPageSchema,
  howToProcessSchema,
  professionalServiceSchema,
  siteOrigin,
  socialSchema,
  websiteSchema,
} from "../../lib/schemaBuilders.js";
import {
  DEFAULT_SEO_TITLE,
  SERVICE_CATALOG,
  SERVICE_FAQS,
  SERVICE_PROCESS_STEPS,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TAGLINE,
  resolveWhatsAppUrl,
} from "../../lib/siteConfig.js";
import { WhatsAppIcon } from "../../components/layout/SocialIcons.jsx";
import {
  FaqAccordion,
  MediaImage,
  ProcessSteps,
  ProjectCard,
  PublicBadge,
  PublicButton,
  PublicCard,
  PublicEmptyState,
  PublicErrorState,
  PublicLoadingState,
  PublicSectionHeading,
  ScrollReveal,
  SeoHead,
  ServiceCard,
  TechIcon,
} from "../../components/public/index.js";

const readPublic = (path) => apiClient.get(path).then(({ data }) => data.data);
const SHOW_REVIEWS = false;

function dedupeSkills(rawList) {
  const source =
    Array.isArray(rawList) && rawList.length > 0
      ? rawList.map((item) => item?.name).filter(Boolean)
      : [
          "Java",
          "Spring Boot",
          "React.js",
          "JavaScript (ES6+)",
          "MySQL",
          "MongoDB",
          "Git",
          "REST APIs",
          "HTML5",
          "CSS3",
        ];

  const canonical = (name) => {
    const trimmed = name.trim().replace(/\s+/g, " ");
    const lower = trimmed.toLowerCase();
    if (lower === "core java" || lower === "advanced java") return "Java";
    if (lower === "sql" || lower === "my sql" || lower === "mysql") return "MySQL";
    if (lower === "github") return "Git";
    return trimmed;
  };

  const priorityOrder = [
    "java",
    "spring boot",
    "react.js",
    "javascript (es6+)",
    "mysql",
    "mongodb",
    "git",
    "rest apis",
  ];

  const seen = new Set();
  const unique = [];
  for (const raw of source) {
    const label = canonical(raw);
    const key = label.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(label);
    }
  }
  unique.sort((a, b) => {
    const ai = priorityOrder.indexOf(a.toLowerCase());
    const bi = priorityOrder.indexOf(b.toLowerCase());
    if (ai === -1 && bi === -1) return 0;
    if (ai === -1) return 1;
    if (bi === -1) return -1;
    return ai - bi;
  });
  return unique;
}

const HERO_LEFT_TILES = [
  { label: "Business Sites", icon: Globe },
  { label: "Admin Panels", icon: LayoutDashboard },
  { label: "Booking Apps", icon: CalendarCheck },
];

const HERO_RIGHT_TILES = [
  { label: "Clear Scope", icon: ClipboardCheck },
  { label: "Live Demos", icon: Eye },
  { label: "Direct Chat", icon: MessageCircle },
];

const WHY_WORK_WITH_ME = [
  {
    title: "Direct Communication",
    description: "You talk directly to the developer writing your code—no middle layers.",
    icon: MessageCircle,
  },
  {
    title: "Clear Project Scope",
    description: "Features, starting price, and milestones are agreed upfront before coding.",
    icon: ClipboardCheck,
  },
  {
    title: "Visible Progress",
    description: "See working demo updates at each stage so nothing feels like a black box.",
    icon: Eye,
  },
  {
    title: "Proper Handover",
    description: "Clean code, live deployment support, and guidance so you can run it confidently.",
    icon: UserCheck,
  },
];

const PROJECT_HIGHLIGHTS = [
  {
    title: "Role-Based Portals",
    description: "Dedicated JWT-protected views for admins, staff, recruiters, and end users.",
    icon: Layers,
    linkTo: "/portfolio/career-connect-portal",
    linkLabel: "Career Connect Portal",
  },
  {
    title: "Operations & REST APIs",
    description: "Structured Spring Boot APIs and MySQL workflows built for records and scheduling.",
    icon: Server,
    linkTo: "/portfolio/hospital-management-system",
    linkLabel: "Hospital Management",
  },
  {
    title: "Online Product Ordering",
    description: "Responsive storefront concepts designed around browsing, carts, and clear ordering.",
    icon: ShoppingBag,
    linkTo: "/portfolio/sacred-spiritual-ecommerce-platform",
    linkLabel: "E-commerce Platform",
  },
];

const PROCESS_WITH_DESCRIPTIONS = [
  {
    title: SERVICE_PROCESS_STEPS[0] || "Talk",
    description: "Share how your business works and what you want to build or improve.",
  },
  {
    title: SERVICE_PROCESS_STEPS[1] || "Scope & price",
    description: "Receive a clear written quote, deliverables list, and milestone plan.",
  },
  {
    title: SERVICE_PROCESS_STEPS[2] || "Build in milestones",
    description: "Review working demos step by step with direct feedback along the way.",
  },
  {
    title: SERVICE_PROCESS_STEPS[3] || "Launch & handover",
    description: "Thorough testing, live deployment help, and straightforward handover.",
  },
];

export default function HomePage() {
  const { settings, profile } = useOutletContext() || {};
  const services = useQuery({
    queryKey: ["public", "services"],
    queryFn: () => readPublic("/public/services"),
  });
  const projects = useQuery({
    queryKey: ["public", "portfolio"],
    queryFn: () => readPublic("/public/portfolio"),
  });
  const technologies = useQuery({
    queryKey: ["public", "technologies"],
    queryFn: () => readPublic("/public/technologies"),
  });
  const testimonials = useQuery({
    queryKey: ["public", "testimonials"],
    queryFn: () => readPublic("/public/testimonials"),
  });

  const [showAllSkills, setShowAllSkills] = useState(false);

  const rawServices =
    Array.isArray(services.data) && services.data.length > 0
      ? services.data
      : SERVICE_CATALOG;
  const featuredServices = rawServices.filter((s) => s.featured);
  const serviceItems = (featuredServices.length > 0 ? featuredServices : rawServices).slice(0, 4);
  const projectItems = (projects.data || []).slice(0, 3);

  const topSkills = useMemo(
    () => dedupeSkills(technologies.data?.length ? technologies.data : profile?.skills),
    [technologies.data, profile?.skills],
  );
  const visibleSkills = showAllSkills ? topSkills : topSkills.slice(0, 8);

  const validTestimonials = (testimonials.data || []).filter((item) => {
    const name = (item.clientName || "").toLowerCase();
    const company = (item.company || "").toLowerCase();
    return !name.includes("rahul") && !company.includes("demo tech");
  });

  const whatsappUrl = resolveWhatsAppUrl(profile);
  const photoId = profile?.profileImageId || "/profile.jpg";

  const serviceSchema = (services.data || []).slice(0, 12).map((service) => ({
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title,
    description: service.shortDescription,
    url: `${siteOrigin(settings).replace(/\/$/, "")}/services/${service.slug}`,
    provider: {
      "@type": "Person",
      name: profile?.fullName || SITE_NAME,
    },
  }));

  return (
    <>
      <SeoHead
        title={DEFAULT_SEO_TITLE}
        description={SITE_DESCRIPTION}
        imageId={profile?.profileImageId}
        jsonLd={[
          socialSchema(profile, settings),
          websiteSchema(settings),
          professionalServiceSchema(settings, profile),
          howToProcessSchema(PROCESS_WITH_DESCRIPTIONS, settings),
          faqPageSchema(SERVICE_FAQS),
          ...serviceSchema,
        ].filter(Boolean)}
      />

      <main>
        {/* 1. Hero Section + CTAs */}
        <section className="relative isolate overflow-hidden border-b border-[var(--pub-border)] bg-[var(--pub-bg)]">
          <div
            aria-hidden="true"
            className="hero-blob-glow pointer-events-none absolute -right-24 -top-16 h-[560px] w-[560px] rounded-full blur-3xl"
          />
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 pb-12 pt-14 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-10 lg:pb-0 lg:pt-16">
            <div className="flex flex-col justify-center lg:pb-16">
              <PublicBadge tone="primary" className="mb-6 w-fit px-4 py-1.5 text-sm font-medium">
                <span className="size-2 rounded-full bg-[var(--pub-ok)]" />
                {SITE_TAGLINE}
              </PublicBadge>
              <h1 className="text-balance text-[32px] font-bold leading-[1.12] tracking-tight text-[var(--pub-ink)] sm:text-[44px] lg:text-[52px] lg:leading-[1.06]">
                Websites and web apps that{" "}
                <span className="public-gradient-text">make your business easier to run.</span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-[var(--pub-ink-2)] sm:text-lg">
                I&apos;m Eknath, a freelance Java &amp; React developer in Pune. I build business
                websites, admin panels and booking systems, with clear scope and pricing agreed
                upfront.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <PublicButton
                  as={Link}
                  to="/quote"
                  size="lg"
                  onClick={() => trackConversionEvent("CTA_CLICK", { label: "hero_start_project" })}
                >
                  Start a Project <ArrowUpRight size={18} aria-hidden="true" />
                </PublicButton>
                <PublicButton
                  as={Link}
                  to="/portfolio"
                  variant="secondary"
                  size="lg"
                  onClick={() => trackConversionEvent("CTA_CLICK", { label: "hero_view_work" })}
                >
                  View My Work <ArrowRight size={17} aria-hidden="true" />
                </PublicButton>
                <PublicButton
                  as="a"
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="ghost"
                  size="lg"
                  onClick={() => trackConversionEvent("WHATSAPP_CLICK", { label: "hero_whatsapp" })}
                >
                  <WhatsAppIcon className="size-5 text-[var(--pub-ok)]" /> WhatsApp me
                </PublicButton>
              </div>
            </div>

            {/* Portrait + business outcome tiles */}
            <div className="relative mx-auto flex min-h-[380px] w-full max-w-[540px] items-end justify-center sm:min-h-[450px] lg:min-h-[500px]">
              <div
                aria-hidden="true"
                className="hero-dot-grid pointer-events-none absolute right-2 top-6 hidden h-24 w-28 opacity-65 sm:block"
              />
              <div
                aria-hidden="true"
                className="hero-blob-glow pointer-events-none absolute bottom-4 left-1/2 h-[min(370px,95vw)] w-[min(370px,95vw)] -translate-x-1/2 rounded-full blur-2xl sm:h-[430px] sm:w-[430px]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-12 left-1/2 h-[290px] w-[260px] -translate-x-1/2 rounded-[42%_58%_54%_46%/44%_46%_54%_56%] opacity-90 sm:h-[340px] sm:w-[300px]"
                style={{
                  background: "var(--pub-brand-gradient)",
                }}
              />

              {/* Left outcome tiles */}
              <div className="pointer-events-none absolute left-0 top-10 z-20 hidden flex-col gap-4 sm:flex lg:-left-4 lg:top-12 lg:gap-5">
                {HERO_LEFT_TILES.map(({ label, icon: Icon }, idx) => (
                  <div
                    key={label}
                    className={`flex w-[96px] flex-col items-center gap-1.5 rounded-2xl border border-[var(--pub-border)] bg-[var(--pub-surface)]/95 px-2.5 py-2.5 text-center shadow-[var(--pub-shadow-card)] backdrop-blur-md lg:w-[108px] lg:p-3 ${
                      idx === 1
                        ? "lg:ml-4 hero-tile-float-alt"
                        : idx === 2
                          ? "lg:ml-2 hero-tile-float"
                          : "hero-tile-float"
                    }`}
                  >
                    <span className="grid size-8 place-items-center rounded-xl bg-[var(--pub-primary-soft)] text-[var(--pub-primary)]">
                      <Icon size={17} aria-hidden="true" />
                    </span>
                    <span className="text-[11px] font-semibold leading-tight text-[var(--pub-ink)] lg:text-xs">
                      {label}
                    </span>
                  </div>
                ))}
              </div>

              {/* Right trust tiles */}
              <div className="pointer-events-none absolute right-0 top-14 z-20 hidden flex-col gap-4 sm:flex lg:-right-4 lg:top-16 lg:gap-5">
                {HERO_RIGHT_TILES.map(({ label, icon: Icon }, idx) => (
                  <div
                    key={label}
                    className={`flex w-[96px] flex-col items-center gap-1.5 rounded-2xl border border-[var(--pub-border)] bg-[var(--pub-surface)]/95 px-2.5 py-2.5 text-center shadow-[var(--pub-shadow-card)] backdrop-blur-md lg:w-[108px] lg:p-3 ${
                      idx === 1 ? "lg:mr-1 hero-tile-float" : "hero-tile-float-alt"
                    }`}
                  >
                    <span className="grid size-8 place-items-center rounded-xl bg-[var(--pub-accent-cyan-soft)] text-[var(--pub-accent-cyan)]">
                      <Icon size={17} aria-hidden="true" />
                    </span>
                    <span className="text-[11px] font-semibold leading-tight text-[var(--pub-ink)] lg:text-xs">
                      {label}
                    </span>
                  </div>
                ))}
              </div>

              <div className="relative z-10 flex w-full max-w-[290px] items-end justify-center sm:max-w-[300px] lg:max-w-[350px]">
                <MediaImage
                  id={photoId}
                  alt="Eknath Changade, freelance Java and React developer in Pune"
                  priority
                  width={350}
                  height={403}
                  className="hero-photo-mask aspect-[4/4.6] w-full rounded-t-[160px] object-cover object-top"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 2. Professional Introduction */}
        <section className="border-b border-[var(--pub-border)] bg-[var(--pub-surface-alt)]">
          <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-12 sm:px-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--pub-accent-cyan)]">
                About {SITE_NAME}
              </p>
              <p className="mt-2.5 text-lg leading-8 text-[var(--pub-ink)] sm:text-xl">
                I&apos;m a freelance Java &amp; React developer based in Pune, Maharashtra. I help
                small businesses and startups replace manual spreadsheets and outdated pages with
                reliable, mobile-friendly software.
              </p>
              <p className="mt-2 text-xs text-[var(--pub-muted)]">
                Direct freelance service · Pune, IST · Last updated{" "}
                <time dateTime={LAST_UPDATED_DATE}>{LAST_UPDATED_DATE}</time>
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-4">
              <Link
                to="/about"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--pub-primary)] transition-colors hover:text-[var(--pub-primary-hover)]"
              >
                More about me <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <Link
                to="/pricing"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--pub-ink-2)] transition-colors hover:text-[var(--pub-primary)]"
              >
                Starting prices <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        {/* 3. Services Overview */}
        <section
          id="services-preview"
          className="scroll-mt-24 border-b border-[var(--pub-border)] bg-[var(--pub-bg)]"
        >
          <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
            <ScrollReveal>
              <PublicSectionHeading
                eyebrow="Services"
                title="My Services"
                description="Focused web development services designed to help your business capture leads and simplify daily work."
                linkTo="/services"
                linkLabel="View all services"
              />
            </ScrollReveal>
            {services.isPending && <PublicLoadingState label="Loading services" />}
            {services.isError && (
              <PublicErrorState title="Services unavailable" onRetry={() => services.refetch()} />
            )}
            {!services.isPending && !services.isError && (
              serviceItems.length ? (
                <div className="grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {serviceItems.map((service, index) => (
                    <ScrollReveal key={service.id} delayMs={index * 55} className="h-full">
                      <ServiceCard service={service} index={index} />
                    </ScrollReveal>
                  ))}
                </div>
              ) : (
                <PublicEmptyState
                  title="Services are being prepared"
                  description="Please check back soon."
                />
              )
            )}
          </div>
        </section>

        {/* 4. Featured Portfolio */}
        {(projects.isPending || projectItems.length > 0) && (
          <section className="scroll-mt-24 border-b border-[var(--pub-border)] bg-[var(--pub-surface-alt)]">
            <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
              <ScrollReveal>
                <PublicSectionHeading
                  eyebrow="Selected Work"
                  title="Featured Projects"
                  description="Web applications and concept/demo projects showcasing clean interfaces and structured backends."
                  linkTo="/portfolio"
                  linkLabel="See all projects"
                />
              </ScrollReveal>
              {projects.isPending && <PublicLoadingState label="Loading projects" />}
              {projects.isError && (
                <PublicErrorState title="Projects unavailable" onRetry={() => projects.refetch()} />
              )}
              {!projects.isPending && !projects.isError && projectItems.length > 0 && (
                <div className="grid items-stretch gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {projectItems.map((project, index) => (
                    <ScrollReveal key={project.id} delayMs={index * 60} className="h-full">
                      <ProjectCard project={project} />
                    </ScrollReveal>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* 5. Why Work With Me */}
        <section className="border-b border-[var(--pub-border)] bg-[var(--pub-bg)]">
          <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
            <ScrollReveal>
              <PublicSectionHeading
                eyebrow="Benefits"
                title="Why Work With Me"
                description="Built around straightforward communication, predictable scope, and clean engineering."
              />
            </ScrollReveal>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {WHY_WORK_WITH_ME.map(({ title, description, icon: Icon }, idx) => (
                <ScrollReveal key={title} delayMs={idx * 55} className="h-full">
                  <PublicCard className="flex h-full flex-col p-6">
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-[var(--pub-primary)]/20 bg-[var(--pub-primary-soft)] text-[var(--pub-primary)]">
                      <Icon size={20} aria-hidden="true" />
                    </span>
                    <h3 className="mt-4 text-lg font-semibold text-[var(--pub-ink)]">{title}</h3>
                    <p className="mt-2 text-sm leading-6 text-[var(--pub-muted)]">{description}</p>
                  </PublicCard>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* 6. My Development Process */}
        <section className="border-b border-[var(--pub-border)] bg-[var(--pub-surface-alt)]">
          <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
            <ScrollReveal>
              <PublicSectionHeading
                eyebrow="Process"
                title="My Development Process"
                description="Simple, transparent milestones from first conversation to launch and handover."
              />
            </ScrollReveal>
            <ProcessSteps steps={PROCESS_WITH_DESCRIPTIONS} />
          </div>
        </section>

        {/* 7. Project Highlights & 8. Technologies and Skills */}
        <section className="border-b border-[var(--pub-border)] bg-[var(--pub-bg)]">
          <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-start lg:py-20">
            {/* Project Highlights */}
            <ScrollReveal>
              <PublicSectionHeading
                eyebrow="Capabilities"
                title="Project Highlights"
                description="Real patterns implemented across my demo and full-stack web projects."
                className="mb-6"
              />
              <div className="grid gap-4">
                {PROJECT_HIGHLIGHTS.map(({ title, description, icon: Icon, linkTo, linkLabel }) => (
                  <PublicCard key={title} className="flex items-start gap-4 p-5">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[var(--pub-accent-cyan-soft)] text-[var(--pub-accent-cyan)]">
                      <Icon size={19} aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-base font-semibold text-[var(--pub-ink)]">{title}</h3>
                      <p className="mt-1 text-sm leading-6 text-[var(--pub-muted)]">{description}</p>
                      <Link
                        to={linkTo}
                        className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[var(--pub-primary)] hover:text-[var(--pub-primary-hover)]"
                      >
                        {linkLabel} <ArrowRight size={13} aria-hidden="true" />
                      </Link>
                    </div>
                  </PublicCard>
                ))}
              </div>
            </ScrollReveal>

            {/* Technologies & Skills */}
            <ScrollReveal delayMs={80}>
              <PublicCard className="p-6 sm:p-7">
                <div className="flex items-center gap-3.5">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[var(--pub-primary-soft)] text-[var(--pub-primary)]">
                    <Code2 size={20} aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="text-2xl font-semibold tracking-tight text-[var(--pub-ink)]">
                      My Skills
                    </h2>
                    <p className="text-sm text-[var(--pub-muted)]">
                      Tools &amp; technologies behind your project
                    </p>
                  </div>
                </div>
                {technologies.isPending && <PublicLoadingState label="Loading skills" />}
                <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {visibleSkills.map((skill) => (
                    <div
                      key={skill}
                      className="flex flex-col items-center justify-center gap-2 rounded-xl border border-[var(--pub-border)] bg-[var(--pub-surface-alt)] px-2 py-3.5 text-center transition-colors hover:border-[var(--pub-primary)]/40"
                    >
                      <TechIcon name={skill} className="size-7" />
                      <span className="text-xs font-medium leading-tight text-[var(--pub-ink)]">
                        {skill.replace(" (ES6+)", "")}
                      </span>
                    </div>
                  ))}
                </div>
                {topSkills.length > 8 && (
                  <div className="mt-6 flex justify-center">
                    <PublicButton
                      type="button"
                      size="sm"
                      variant="secondary"
                      aria-expanded={showAllSkills}
                      onClick={() => setShowAllSkills((open) => !open)}
                    >
                      {showAllSkills ? "Show Fewer Skills" : "View All Skills"}
                      <ArrowRight size={15} aria-hidden="true" />
                    </PublicButton>
                  </div>
                )}
              </PublicCard>

              <ul className="mt-5 grid gap-2.5 text-sm text-[var(--pub-ink-2)] sm:grid-cols-2">
                <li className="flex items-center gap-2">
                  <Check size={16} className="shrink-0 text-[var(--pub-ok)]" aria-hidden="true" />
                  Freelance Web &amp; App Developer
                </li>
                <li className="flex items-center gap-2">
                  <Check size={16} className="shrink-0 text-[var(--pub-ok)]" aria-hidden="true" />
                  Available for Freelance Projects
                </li>
              </ul>
            </ScrollReveal>
          </div>
        </section>

        {/* 9. Genuine Testimonials (hidden when empty) */}
        {SHOW_REVIEWS && validTestimonials.length > 0 && (
          <section className="border-b border-[var(--pub-border)] bg-[var(--pub-surface-alt)]">
            <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
              <PublicSectionHeading eyebrow="Testimonials" title="Client feedback" />
              <div className="grid items-stretch gap-6 md:grid-cols-2">
                {validTestimonials
                  .filter((item) => item.featured)
                  .slice(0, 2)
                  .map((item) => (
                    <PublicCard key={item.id} as="figure" className="flex h-full flex-col p-7">
                      <Quote size={20} className="text-[var(--pub-accent-cyan)]" />
                      <blockquote
                        className="rich-content mt-4 flex-1 text-base leading-7 text-[var(--pub-ink-2)]"
                        dangerouslySetInnerHTML={{ __html: sanitizeHtml(item.quoteHtml) }}
                      />
                      <figcaption className="mt-5 border-t border-[var(--pub-border)] pt-4 text-sm font-semibold text-[var(--pub-ink)]">
                        {item.clientName}
                      </figcaption>
                    </PublicCard>
                  ))}
              </div>
            </div>
          </section>
        )}

        {/* 10. FAQ */}
        <section className="border-b border-[var(--pub-border)] bg-[var(--pub-surface-alt)]">
          <div className="mx-auto max-w-4xl px-5 py-16 sm:px-8 lg:py-20">
            <ScrollReveal>
              <PublicSectionHeading
                eyebrow="FAQ"
                title="Common Questions"
                description="Quick answers before we start a conversation."
                linkTo="/pricing"
                linkLabel="View starting prices"
              />
            </ScrollReveal>
            <FaqAccordion items={SERVICE_FAQS} />
          </div>
        </section>

        {/* 11. Closing Contact CTA */}
        <section className="bg-[var(--pub-bg)]">
          <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
            <ScrollReveal>
              <div
                className="relative overflow-hidden rounded-3xl p-8 text-white shadow-[0_24px_56px_-22px_rgba(11,18,32,0.45)] sm:p-10 lg:p-12"
                style={{
                  background: "linear-gradient(135deg, #0b1220 0%, #172554 62%, #0e7490 100%)",
                }}
              >
                <div
                  aria-hidden="true"
                  className="hero-dot-grid pointer-events-none absolute right-6 top-6 hidden h-20 w-24 opacity-40 md:block"
                />
                <div className="relative z-10 flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
                  <div className="max-w-2xl">
                    <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-medium text-white">
                      <span className="size-2 rounded-full bg-[#4ade80]" />
                      Free first conversation
                    </span>
                    <h2 className="mt-4 text-[26px] font-bold leading-tight tracking-tight text-white sm:text-[34px]">
                      Ready to build your website, admin panel, or custom app?
                    </h2>
                    <p className="mt-3 max-w-xl text-base leading-7 text-slate-200">
                      Tell me what you need and I&apos;ll reply with a clear plan and written quote.
                    </p>
                  </div>
                  <div className="flex w-full shrink-0 flex-col gap-3 sm:w-auto sm:flex-row lg:flex-col">
                    <PublicButton
                      as={Link}
                      to="/quote"
                      size="lg"
                      onClick={() => trackConversionEvent("CTA_CLICK", { label: "cta_start_project" })}
                    >
                      Start a Project <ArrowUpRight size={17} />
                    </PublicButton>
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackConversionEvent("WHATSAPP_CLICK", { label: "cta_whatsapp" })}
                      className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 px-7 py-3.5 text-base font-medium text-white backdrop-blur-sm transition-colors hover:border-[#4ade80]/70 hover:bg-[#15803d]/30"
                    >
                      <WhatsAppIcon className="size-5 text-[#4ade80]" />
                      WhatsApp me
                    </a>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </section>
      </main>
    </>
  );
}
