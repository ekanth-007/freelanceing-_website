import { User } from "lucide-react";

function formatCount(val) {
  if (val === null || val === undefined) return "0";
  if (typeof val === "string") return val;
  if (typeof val === "number") {
    if (val >= 1000000) return (val / 1000000).toFixed(1).replace(/\.0$/, "") + "M";
    if (val >= 1000) return (val / 1000).toFixed(1).replace(/\.0$/, "") + "K";
    return String(val);
  }
  return String(val);
}

/**
 * VisitorGaugeCard
 * Displays a semi-circular radial gauge showing New vs. Returning Visitors.
 *
 * @param {string} [title="New vs Returning Visitors"] - Card header title
 * @param {number|string} [centerValue=0] - Value displayed in the center of the arc
 * @param {React.ComponentType} [centerIcon=User] - Icon component rendered above center value
 * @param {number|string} [newVisitors=0] - Count/formatted string of new visitors
 * @param {number|string} [returningVisitors=0] - Count/formatted string of returning visitors
 * @param {string} [newLabel="New"] - Legend label for new visitors
 * @param {string} [returningLabel="Returning"] - Legend label for returning visitors
 * @param {number} [returningPercentage] - Optional override for returning percentage (0-100)
 * @param {string} [className=""] - Additional CSS classes
 */
export function VisitorGaugeCard({
  title = "New vs Returning Visitors",
  centerValue = 0,
  centerIcon: CenterIcon = User,
  newVisitors = 0,
  returningVisitors = 0,
  newLabel = "New",
  returningLabel = "Returning",
  returningPercentage,
  className = "",
}) {
  // Parse numeric values to calculate gauge arc percentage if not provided
  let ratio = 0;
  if (typeof returningPercentage === "number") {
    ratio = Math.min(Math.max(returningPercentage / 100, 0), 1);
  } else {
    const parseCount = (v) => {
      if (typeof v === "number") return v;
      if (typeof v === "string") {
        const cleaned = v.trim().toUpperCase();
        if (cleaned.endsWith("K")) return parseFloat(cleaned) * 1000;
        if (cleaned.endsWith("M")) return parseFloat(cleaned) * 1000000;
        const n = parseFloat(cleaned);
        return isNaN(n) ? 0 : n;
      }
      return 0;
    };
    const retNum = parseCount(returningVisitors);
    const newNum = parseCount(newVisitors);
    const total = retNum + newNum;
    if (total > 0) {
      ratio = retNum / total;
    }
  }

  // Geometry:
  // Sweep from 210° (bottom-left) to -30° (bottom-right) clockwise across top (90°) = 240°
  // Arc length = (240 / 360) * 2 * PI * r
  // For r = 65: arcLength ≈ 272.27
  const r = 65;
  const strokeWidth = 15;
  const totalAngle = 240;
  const arcLength = (totalAngle / 360) * 2 * Math.PI * r;
  const filledLength = Number((ratio * arcLength).toFixed(2));

  // Arc path: starts at 210° (x=43.71, y=124.5) and sweeps clockwise to -30° (x=156.29, y=124.5)
  const arcPath = "M 43.71 124.5 A 65 65 0 1 1 156.29 124.5";

  return (
    <div
      className={`rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--card-shadow)] flex flex-col justify-between transition-[border-color,background-color] ${className}`}
      data-testid="visitor-gauge-card"
    >
      <h3 className="text-base font-bold tracking-tight text-slate-800">
        {title}
      </h3>

      <div className="relative mx-auto mt-4 mb-2 flex items-center justify-center" style={{ maxWidth: 220 }}>
        <svg
          viewBox="0 0 200 150"
          className="w-full overflow-visible"
          role="img"
          aria-label={`${title}: ${returningLabel} ${formatCount(returningVisitors)}, ${newLabel} ${formatCount(newVisitors)}`}
        >
          {/* Background track (New / Total baseline) */}
          <path
            d={arcPath}
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            className="text-[#f1f3f9]"
          />

          {/* Active arc (Returning visitors) */}
          <path
            d={arcPath}
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={`${filledLength} ${arcLength.toFixed(2)}`}
            className="text-[#7052f6] transition-all duration-700 ease-out"
          />
        </svg>

        {/* Center Badge & Count */}
        <div className="absolute inset-0 flex flex-col items-center justify-center -translate-y-1 pointer-events-none">
          {CenterIcon && (
            <div className="flex size-12 items-center justify-center rounded-full bg-[#f4f3ff] text-[#7052f6] mb-1">
              <CenterIcon size={20} className="fill-[#7052f6] text-[#7052f6]" aria-hidden="true" />
            </div>
          )}
          <span className="text-3xl font-extrabold tracking-tight text-slate-900 tabular-nums">
            {centerValue}
          </span>
        </div>
      </div>

      {/* Legend Row */}
      <div className="mt-5 flex items-center justify-center gap-6 text-xs font-semibold text-slate-600">
        <div className="flex items-center gap-2">
          <span className="size-2.5 rounded-full bg-[#eef2f6] border border-slate-200" aria-hidden="true" />
          <span>
            {newLabel} {formatCount(newVisitors)}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="size-2.5 rounded-full bg-[#7052f6]" aria-hidden="true" />
          <span>
            {returningLabel} {formatCount(returningVisitors)}
          </span>
        </div>
      </div>
    </div>
  );
}

export default VisitorGaugeCard;
