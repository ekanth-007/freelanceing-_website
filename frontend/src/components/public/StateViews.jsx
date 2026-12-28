import { AlertCircle, Inbox } from "lucide-react";
import Button from "./Button.jsx";

export function PublicLoadingState({ label = "Loading content" }) {
  return (
    <div
      className="grid gap-4 py-6"
      role="status"
      aria-live="polite"
      aria-label={label}
    >
      <div className="h-44 w-full animate-pulse rounded-2xl bg-[var(--pub-surface-subtle)]" />
      <div className="h-5 w-1/2 animate-pulse rounded-lg bg-[var(--pub-surface-subtle)]" />
      <div className="h-4 w-3/4 animate-pulse rounded-lg bg-[var(--pub-surface-subtle)]" />
    </div>
  );
}

export function PublicEmptyState({ icon: Icon = Inbox, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-[var(--pub-border)] bg-[var(--pub-surface-alt)] px-6 py-12 text-center">
      <span className="mb-3 grid size-12 place-items-center rounded-2xl border border-[var(--pub-border)] bg-[var(--pub-surface)] text-[var(--pub-muted)]">
        <Icon size={20} aria-hidden="true" />
      </span>
      <h3 className="text-lg font-semibold text-[var(--pub-ink)]">{title}</h3>
      {description && (
        <p className="mt-1.5 max-w-md text-sm leading-6 text-[var(--pub-muted)]">
          {description}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function PublicErrorState({
  title = "Something went wrong",
  description = "We could not load this content right now. Please try again in a moment.",
  onRetry,
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-2xl border border-[var(--pub-bad)]/30 bg-[var(--pub-bad-soft)] px-6 py-10 text-center"
    >
      <span className="mb-3 grid size-11 place-items-center rounded-2xl bg-[var(--pub-surface)] text-[var(--pub-bad)]">
        <AlertCircle size={20} aria-hidden="true" />
      </span>
      <h3 className="text-base font-semibold text-[var(--pub-ink)]">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm leading-6 text-[var(--pub-muted)]">{description}</p>
      {onRetry && (
        <Button type="button" variant="secondary" size="sm" className="mt-4" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
