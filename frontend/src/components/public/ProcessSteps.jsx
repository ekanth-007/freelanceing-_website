import { ArrowRight } from "lucide-react";

export default function ProcessSteps({ steps = [], className = "" }) {
  if (!steps.length) return null;
  return (
    <ol className={`grid gap-4 sm:grid-cols-2 lg:grid-cols-4 ${className}`}>
      {steps.map((step, index) => {
        const title = typeof step === "string" ? step : step.title;
        const description = typeof step === "string" ? null : step.description;
        return (
          <li
            key={title}
            className="relative flex flex-col gap-3 rounded-2xl border border-[var(--pub-border)] bg-[var(--pub-surface)] p-5 shadow-[var(--pub-shadow-card)]"
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className="grid size-9 shrink-0 place-items-center rounded-xl font-mono text-xs font-bold text-white"
                style={{ background: "var(--pub-btn-gradient)" }}
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              {index < steps.length - 1 && (
                <ArrowRight
                  size={15}
                  aria-hidden="true"
                  className="hidden text-[var(--pub-muted)] lg:inline"
                />
              )}
            </div>
            <p className="text-base font-semibold text-[var(--pub-ink)]">{title}</p>
            {description && (
              <p className="text-sm leading-6 text-[var(--pub-muted)]">{description}</p>
            )}
          </li>
        );
      })}
    </ol>
  );
}
