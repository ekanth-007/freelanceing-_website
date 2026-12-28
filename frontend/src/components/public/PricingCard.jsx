import { ArrowUpRight, Check } from "lucide-react";
import { Link } from "react-router-dom";
import {
  extractPackageMeta,
  formatPackageTitle,
  shouldHidePackageFeature,
} from "../../lib/siteConfig.js";
import TiltCard from "../TiltCard.jsx";
import Badge from "./Badge.jsx";
import Button from "./Button.jsx";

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

export default function PricingCard({ pkg, currency }) {
  const price = pkg.prices?.find((entry) => entry.currency === currency);
  const pkgMeta = extractPackageMeta(pkg);
  const displayTitle = formatPackageTitle(pkg);
  const visibleFeatures = (pkg.features || []).filter(
    (feature) =>
      !shouldHidePackageFeature(pkg, feature.featureText) &&
      !pkgMeta.usedFeatureTexts.has((feature.featureText || "").trim().toLowerCase()),
  );

  return (
    <TiltCard>
      <article
        className={`group relative flex h-full flex-col overflow-hidden rounded-2xl border p-6 transition-all duration-200 motion-reduce:transition-none hover:-translate-y-1 sm:p-7 ${
          pkg.featured
            ? "border-[var(--pub-primary)]/60 bg-[var(--pub-surface)] shadow-[0_0_0_1px_var(--pub-primary-soft),var(--pub-shadow-card)]"
            : "border-[var(--pub-border)] bg-[var(--pub-surface)] shadow-[var(--pub-shadow-card)] hover:border-[var(--pub-border-strong)]"
        }`}
      >
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 top-0 ${
            pkg.featured ? "h-[3px]" : "h-[2px] opacity-65 transition-opacity group-hover:opacity-100"
          }`}
          style={{ background: "var(--pub-btn-gradient)" }}
        />

        {/* Header zone aligned across all cards */}
        <div className="flex flex-col md:min-h-[152px]">
          <div className="mb-3 flex h-6 items-center">
            {pkg.featured && <Badge tone="primary">Recommended</Badge>}
          </div>
          <h2 className="text-xl font-semibold leading-tight tracking-tight text-[var(--pub-ink)]">
            {displayTitle}
          </h2>
          <p className="mt-2 text-sm leading-6 text-[var(--pub-muted)]">{pkg.summary}</p>
        </div>

        {/* Price block */}
        <div className="mt-5 flex min-h-[84px] flex-col justify-center border-y border-[var(--pub-border)] py-4">
          {pkg.customQuote ? (
            <>
              <p className="font-mono text-2xl font-semibold tabular-nums text-[var(--pub-ink)]">
                Custom
              </p>
              <p className="mt-1 text-sm text-[var(--pub-muted)]">Tailored to your scope</p>
            </>
          ) : price ? (
            <>
              <p className="font-mono text-xl font-semibold tabular-nums text-[var(--pub-ink)] sm:text-2xl">
                Starting at {formatAmount(price.amount, currency)}
              </p>
              <p className="mt-1 text-sm text-[var(--pub-muted)]">
                {price.billingLabel || price.billingType}
              </p>
            </>
          ) : (
            <>
              <p className="text-lg font-semibold text-[var(--pub-ink)]">
                Request a Custom Quote
              </p>
              <p className="mt-1 text-sm text-[var(--pub-muted)]">
                {currency} pricing is not listed.{" "}
                <Link
                  to="/quote"
                  className="font-semibold text-[var(--pub-primary)] underline underline-offset-2 hover:text-[var(--pub-primary-hover)]"
                >
                  Request {currency} quote
                </Link>
              </p>
            </>
          )}
        </div>

        {/* Confirmed details box (only confirmed fields — no invented timelines) */}
        {pkgMeta.rows.length > 0 && (
          <dl className="mt-4 grid gap-3 rounded-xl border border-[var(--pub-border)] bg-[var(--pub-surface-alt)] p-4 text-sm">
            {pkgMeta.rows.map((row) => (
              <div key={row.label}>
                <dt className="text-xs font-medium text-[var(--pub-muted)]">{row.label}</dt>
                <dd className="mt-0.5 font-semibold text-[var(--pub-ink)]">{row.value}</dd>
              </div>
            ))}
          </dl>
        )}

        {/* Deduplicated feature list */}
        {visibleFeatures.length > 0 ? (
          <ul className="mt-5 flex-1 space-y-2.5">
            {visibleFeatures.map((feature) => (
              <li
                key={feature.id}
                className={`flex items-start gap-2.5 text-sm leading-6 ${
                  feature.included
                    ? "text-[var(--pub-ink-2)]"
                    : "text-[var(--pub-muted)] opacity-60"
                }`}
              >
                <Check
                  size={16}
                  aria-hidden="true"
                  className={`mt-1 shrink-0 ${
                    feature.included ? "text-[var(--pub-ok)]" : "text-[var(--pub-muted)]"
                  }`}
                />
                <span>{feature.featureText}</span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex-1" />
        )}

        <Button
          as={Link}
          to="/quote"
          variant={pkg.featured ? "primary" : "secondary"}
          className="mt-6 w-full"
        >
          Get a free quote <ArrowUpRight size={16} />
        </Button>
      </article>
    </TiltCard>
  );
}
