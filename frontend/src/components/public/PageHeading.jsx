export default function PageHeading({ eyebrow, title, description, align = "left", className = "" }) {
  return (
    <div className={`max-w-3xl ${align === "center" ? "mx-auto text-center" : ""} ${className}`}>
      {eyebrow && (
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--pub-accent-cyan)]">
          {eyebrow}
        </p>
      )}
      <h1 className="text-[32px] font-bold leading-[1.12] tracking-tight text-[var(--pub-ink)] lg:text-[46px] lg:leading-[1.08]">
        {title}
      </h1>
      {description && (
        <p className={`mt-4 max-w-2xl text-base leading-7 text-[var(--pub-muted)] sm:text-lg ${align === "center" ? "mx-auto" : ""}`}>
          {description}
        </p>
      )}
    </div>
  );
}
