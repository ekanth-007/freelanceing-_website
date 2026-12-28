import { Link, useOutletContext } from "react-router-dom";
import { breadcrumbSchema } from "../../lib/schemaBuilders.js";
import { SITE_NAME, resolveContactEmail } from "../../lib/siteConfig.js";
import {
  PublicBreadcrumbs,
  PublicCard,
  PublicPageHeading,
  SeoHead,
} from "../../components/public/index.js";

export default function TermsPage() {
  const { settings, profile } = useOutletContext() || {};
  const contactEmail = resolveContactEmail(settings, profile);
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Terms & Conditions", path: "/terms" },
  ];

  return (
    <>
      <SeoHead
        title={`Terms & Conditions | ${SITE_NAME}`}
        description="General terms for website inquiries, project scope, revisions, payment schedules, source handover, and support for freelance development services."
        jsonLd={[breadcrumbSchema(crumbs, settings)].filter(Boolean)}
      />

      <main className="mx-auto w-full max-w-5xl px-5 pb-20 pt-10 sm:px-8 sm:pt-14 lg:pb-24">
        <PublicBreadcrumbs items={crumbs} />
        <PublicPageHeading
          eyebrow="Legal"
          title="Terms & conditions."
          description="Straightforward engagement guidelines for inquiries and freelance software development projects. Final project terms are always confirmed in writing before work begins."
        />

        <div className="mt-8 space-y-6">
          <PublicCard className="p-6 sm:p-8">
            <div className="rich-content">
              <h2>1. Website use &amp; inquiries</h2>
              <p>
                Submitting a contact or quote form requests information only and does not create a
                binding service agreement until both parties confirm the written scope, pricing, and
                start date.
              </p>

              <h2>2. Scope, quotes &amp; timelines</h2>
              <p>
                Starting prices listed on the <Link to="/pricing">Pricing page</Link> are baseline
                estimates. Final pricing, deliverables, milestones, and estimated timelines depend
                on the agreed project scope and are shared in a written quote before work begins.
              </p>

              <h2>3. Revisions</h2>
              <p>
                Each package includes the revision rounds specified in the written quote, limited to
                adjustments within the agreed scope. Requests outside the original scope are quoted
                separately before implementation.
              </p>

              <h2>4. Payment terms</h2>
              <p>
                Payment milestones, currency (INR or USD), and due dates are agreed in writing prior
                to starting each project. Third-party costs such as domains, hosting, paid APIs, or
                external subscriptions are separate unless explicitly included in the quote.
              </p>

              <h2>5. Source code &amp; handover</h2>
              <p>
                Upon completion and receipt of agreed final payment, project-specific source code
                and assets created for the client are handed over as outlined in the project
                agreement.
              </p>

              <h2>6. Support &amp; maintenance</h2>
              <p>
                Basic deployment and handover guidance are included when specified in the quote.
                Ongoing maintenance, bug fixes after handover, security updates, and new features
                are scoped separately upon request.
              </p>

              <h2>7. Portfolio &amp; demo content</h2>
              <p>
                Demo and concept projects shown on this website illustrate technical capabilities
                and workflows and are clearly labeled. They are not represented as completed client
                engagements unless explicitly verified.
              </p>

              <h2>8. Contact</h2>
              <p>
                Questions about these terms can be sent to{" "}
                <a href={`mailto:${contactEmail}`}>{contactEmail}</a>. See also the{" "}
                <Link to="/privacy">Privacy Policy</Link>.
              </p>
            </div>
          </PublicCard>

          <p className="text-xs text-[var(--pub-muted)]">
            Note: These general terms are provided as a clear starting policy for freelance
            inquiries and should be reviewed by the site owner prior to binding legal reliance.
          </p>
        </div>
      </main>
    </>
  );
}
