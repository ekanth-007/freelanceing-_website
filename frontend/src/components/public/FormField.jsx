export default function FormField({
  label,
  error,
  hint,
  as: Tag = "input",
  className = "",
  children,
  ...props
}) {
  const id = props.id || props.name;
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-xs font-semibold text-[var(--pub-ink)]">
        {label}
      </label>
      <Tag
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        className={`w-full min-w-0 max-w-full rounded-xl border bg-[var(--pub-surface)] px-4 py-3 text-base text-[var(--pub-ink)] outline-none placeholder:text-[var(--pub-muted)] transition-colors motion-reduce:transition-none file:mr-3 file:rounded-full file:border-0 file:bg-[var(--pub-primary)] file:px-4 file:py-1.5 file:text-sm file:font-medium file:text-white hover:file:bg-[var(--pub-primary-hover)] focus:border-[var(--pub-primary)] focus-visible:outline-2 focus-visible:outline-[var(--pub-primary)] disabled:cursor-not-allowed disabled:opacity-50 ${
          error
            ? "border-[var(--pub-bad)] focus:border-[var(--pub-bad)] focus-visible:outline-[var(--pub-bad)]"
            : "border-[var(--pub-border)]"
        } ${className}`}
        {...props}
      >
        {children}
      </Tag>
      {error && (
        <span id={`${id}-error`} role="alert" className="block text-xs text-[var(--pub-bad)]">
          {error}
        </span>
      )}
      {hint && !error && (
        <span id={`${id}-hint`} className="block text-xs text-[var(--pub-muted)]">
          {hint}
        </span>
      )}
    </div>
  );
}
