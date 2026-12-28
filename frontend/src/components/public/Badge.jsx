const TONE_CLASSES = {
  neutral:
    "border-[var(--pub-border)] bg-[var(--pub-surface-subtle)] text-[var(--pub-ink-2)]",
  primary:
    "border-[var(--pub-primary)]/25 bg-[var(--pub-primary-soft)] text-[var(--pub-primary)]",
  cyan:
    "border-[var(--pub-accent-cyan)]/30 bg-[var(--pub-accent-cyan-soft)] text-[var(--pub-accent-cyan)]",
  success:
    "border-[var(--pub-ok)]/30 bg-[var(--pub-ok-soft)] text-[var(--pub-ok)]",
  danger:
    "border-[var(--pub-bad)]/30 bg-[var(--pub-bad-soft)] text-[var(--pub-bad)]",
};

export default function Badge({ tone = "neutral", className = "", children }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-xs font-medium ${TONE_CLASSES[tone] || TONE_CLASSES.neutral} ${className}`}
    >
      {children}
    </span>
  );
}
