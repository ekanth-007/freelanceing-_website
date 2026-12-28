import { ArrowUpRight } from "lucide-react";
import { useOutletContext } from "react-router-dom";
import { breadcrumbSchema } from "../../lib/schemaBuilders.js";
import { resolveContactEmail } from "../../lib/siteConfig.js";
import {
  InquiryForm,
  PublicBreadcrumbs,
  PublicCard,
  PublicPageHeading,
  SeoHead,
} from "../../components/public/index.js";

export default function QuotePage() {
  const { settings, profile } = useOutletContext() || {};
  const contactEmail = resolveContactEmail(settings, profile);
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Get a Quote", path: "/quote" },
  ];

  return (
    <>
      <SeoHead
        title="Request a Project Quote | Eknath Changade"
        description="Share your software requirements and request a tailored quote for Java, Spring Boot, or full stack web development from Eknath Changade."
        jsonLd={[breadcrumbSchema(crumbs, settings)].filter(Boolean)}
      />

      <main className="mx-auto w-full max-w-7xl px-5 pb-20 pt-10 sm:px-8 sm:pt-14 lg:pb-24">
        <PublicBreadcrumbs items={crumbs} />

        <div className="grid gap-10 lg:grid-cols-[0.78fr_1.22fr] lg:gap-14">
          <section className="space-y-6">
            <PublicPageHeading
              eyebrow="Project Quote"
              title="Tell me about the work."
              description="A few details help shape a useful first conversation and a realistic project plan."
            />

            <PublicCard className="p-6">
              <p className="text-base font-semibold text-[var(--pub-ink)]">What happens next</p>
              <ol className="mt-3 space-y-2 text-sm leading-6 text-[var(--pub-muted)]">
                <li>1. I review your requirements and optional references.</li>
                <li>2. We clarify any questions over email or WhatsApp.</li>
                <li>3. You receive a written quote with clear scope and milestones.</li>
              </ol>
              {contactEmail && (
                <a
                  href={`mailto:${contactEmail}`}
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--pub-primary)] hover:text-[var(--pub-primary-hover)]"
                >
                  Email directly <ArrowUpRight size={15} />
                </a>
              )}
            </PublicCard>
          </section>

          <PublicCard className="p-6 sm:p-8">
            <h2 className="mb-5 text-xl font-semibold text-[var(--pub-ink)]">Project details</h2>
            <InquiryForm quote />
          </PublicCard>
        </div>
      </main>
    </>
  );
}
