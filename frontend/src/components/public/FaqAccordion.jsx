import { ChevronDown } from "lucide-react";

export default function FaqAccordion({ items = [], className = "" }) {
  if (!items.length) return null;
  return (
    <div className={`grid gap-3 ${className}`}>
      {items.map((faq) => (
        <details
          key={faq.question}
          className="group rounded-2xl border border-[var(--pub-border)] bg-[var(--pub-surface)] px-5 py-3.5 transition-colors hover:border-[var(--pub-border-strong)] open:border-[var(--pub-primary)]/40"
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-sm font-semibold text-[var(--pub-ink)] marker:content-none focus-visible:outline-2 focus-visible:outline-[var(--pub-primary)] sm:text-base">
            <span>{faq.question}</span>
            <span className="grid size-7 shrink-0 place-items-center rounded-full border border-[var(--pub-border)] bg-[var(--pub-surface-subtle)] text-[var(--pub-muted)] transition-transform duration-200 motion-reduce:transition-none group-open:rotate-180 group-open:border-[var(--pub-primary)]/40 group-open:text-[var(--pub-primary)]">
              <ChevronDown size={15} />
            </span>
          </summary>
          <p className="mt-3 border-t border-[var(--pub-border)] pt-3 text-sm leading-6 text-[var(--pub-muted)]">
            {faq.answer}
          </p>
        </details>
      ))}
    </div>
  );
}
