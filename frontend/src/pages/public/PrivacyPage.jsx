import { useMemo } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { sanitizeHtml } from "../../lib/sanitizeHtml.js";
import { breadcrumbSchema } from "../../lib/schemaBuilders.js";
import {
  GTM_CONTAINER_ID,
  SITE_NAME,
  resolveContactEmail,
} from "../../lib/siteConfig.js";
import {
  PublicBreadcrumbs,
  PublicCard,
  PublicPageHeading,
  SeoHead,
} from "../../components/public/index.js";

export default function PrivacyPage() {
  const { settings } = useOutletContext() || {};
  const contactEmail = resolveContactEmail(settings, undefined);
  const safeCustomHtml = useMemo(
    () => (settings?.privacyPolicyHtml ? sanitizeHtml(settings.privacyPolicyHtml) : ""),
    [settings?.privacyPolicyHtml],
  );
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Privacy Policy", path: "/privacy" },
  ];

  return (
    <>
      <SeoHead
        title={`Privacy Policy | ${SITE_NAME}`}
        description="How this website handles contact and quote forms, file attachments, Google Tag Manager, analytics, cookies, and spam protection."
        jsonLd={[breadcrumbSchema(crumbs, settings)].filter(Boolean)}
      />

      <main className="mx-auto w-full max-w-5xl px-5 pb-20 pt-10 sm:px-8 sm:pt-14 lg:pb-24">
        <PublicBreadcrumbs items={crumbs} />
        <PublicPageHeading
          eyebrow="Legal"
          title="Privacy policy."
          description="Clear information about what this website collects, the tools it loads, and how your files and messages are handled."
        />

        <div className="mt-8 space-y-6">
          {safeCustomHtml ? (
            <PublicCard className="p-6 sm:p-8">
              <div
                className="rich-content"
                dangerouslySetInnerHTML={{ __html: safeCustomHtml }}
              />
            </PublicCard>
          ) : (
            <PublicCard className="p-6 sm:p-8">
              <div className="rich-content">
                <h2>Contact &amp; quote forms</h2>
                <p>
                  When you submit the Contact or Quote form, this website collects the details you
                  enter — such as your name, email address, phone number, company, project type,
                  optional budget or timeline, privacy consent confirmation, and message — so I can
                  respond to your inquiry and prepare a quote. Your contact information is never
                  sold or shared for third-party marketing.
                </p>

                <h2>File attachments</h2>
                <p>
                  The Quote form allows optional file attachments (up to 5 files: PNG, JPEG, GIF,
                  WebP images up to 5 MB each, or PDF documents up to 10 MB each). Attached files
                  are uploaded over HTTPS and used only to review your project request. Please avoid
                  uploading passwords, government IDs, or payment details. Email{" "}
                  <a href={`mailto:${contactEmail}`}>{contactEmail}</a> if you want submitted
                  inquiry data or attachments deleted.
                </p>

                <h2>Google Tag Manager, analytics &amp; cookies</h2>
                <p>
                  This website loads Google Tag Manager (container ID{" "}
                  <code className="font-mono text-xs">{GTM_CONTAINER_ID}</code>) and{" "}
                  <code className="font-mono text-xs">gtag.js</code> to measure page views and site
                  usage. Tags configured inside Google Tag Manager (such as Google Analytics) may
                  set cookies in your browser (for example,{" "}
                  <code className="font-mono text-xs">_ga</code> and{" "}
                  <code className="font-mono text-xs">_ga_*</code>) and send technical request data
                  such as the page URL, page title, referrer, browser type, and approximate location
                  to Google.
                </p>
                <p>
                  This site also sends basic first-party pageview events (page path, page title, and
                  referrer) to its own analytics endpoint (
                  <code className="font-mono text-xs">/api/v1/public/analytics/track</code>) to
                  understand which pages are visited.
                </p>
                <p>
                  You can block or clear cookies at any time using your browser settings or a
                  content blocker extension.
                </p>

                <h2>Spam protection</h2>
                <p>
                  When enabled on the server, forms use Cloudflare Turnstile to prevent automated
                  spam. Turnstile may inspect basic browser signals to verify that a submission is
                  made by a person.
                </p>

                <h2>Your choices &amp; contact</h2>
                <p>
                  For questions about this privacy policy or to request access or deletion of your
                  inquiry details or attachments, contact{" "}
                  <a href={`mailto:${contactEmail}`}>{contactEmail}</a>. Please also review the{" "}
                  <Link to="/terms">Terms &amp; Conditions</Link>.
                </p>
              </div>
            </PublicCard>
          )}
        </div>
      </main>
    </>
  );
}
