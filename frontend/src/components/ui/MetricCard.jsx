export function MetricCard({
  label,
  value,
  trend,
  trendDirection = "up",
  icon: Icon,
  subtitle,
  className = "",
}) {
  const isPositive = trendDirection === "up";
  const isNegative = trendDirection === "down";

  return (
    <div
      className={`rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--card-shadow)] transition-[border-color,background-color] ${className}`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-[var(--text-secondary)]">{label}</span>
        {Icon && (
          <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-amber-400">
            <Icon size={17} aria-hidden="true" />
          </span>
        )}
      </div>

      <div className="mt-3 flex items-baseline gap-2">
        <span className="text-2xl font-bold tracking-tight text-[var(--text-primary)] tabular-nums">
          {value}
        </span>
        {trend && (
          <span
            className={`inline-flex items-center gap-0.5 text-xs font-semibold tabular-nums ${
              isPositive
                ? "text-emerald-500"
                : isNegative
                  ? "text-rose-500"
                  : "text-[var(--text-muted)]"
            }`}
            aria-label={`Trend: ${trend}`}
          >
            {isPositive ? "↑" : isNegative ? "↓" : "→"} {trend}
          </span>
        )}
      </div>

      {subtitle && <p className="mt-1 text-xs text-[var(--text-muted)]">{subtitle}</p>}
    </div>
  );
}

export default MetricCard;
