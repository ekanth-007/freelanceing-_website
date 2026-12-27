import { Minus } from "lucide-react";

/**
 * RealtimeUsersCard
 * Displays real-time active users in the last 30 minutes, 7 time-bucket user distributions,
 * and top countries, matching executive analytics design.
 *
 * @param {Object} data - Realtime analytics data payload from backend
 * @param {number} [data.activeUsersLast30Minutes=0]
 * @param {string} [data.trendDirection="FLAT"]
 * @param {Array<{timeLabel: string, users: number}>} [data.userPerMinutes=[]]
 * @param {Array<{country: string, users: number}>} [data.topCountries=[]]
 * @param {boolean} [isLoading=false]
 * @param {string} [title="Users"]
 * @param {string} [subtitle="In Last 30 Minutes"]
 * @param {string} [className=""]
 */
export function RealtimeUsersCard({
  data,
  isLoading = false,
  title = "Users",
  subtitle = "In Last 30 Minutes",
  className = "",
}) {
  const activeUsers = data?.activeUsersLast30Minutes ?? 0;
  const trendDirection = data?.trendDirection ?? "FLAT";
  const userBuckets = data?.userPerMinutes || [];
  const topCountries = data?.topCountries || [];

  // Determine peak bucket for proportional scaling (minimum scale factor of 1 to avoid division by 0)
  const maxBucketUsers = Math.max(...userBuckets.map((b) => b.users || 0), 1);

  // Fallback 7 buckets if empty/loading
  const displayBuckets =
    userBuckets.length >= 7
      ? userBuckets.slice(0, 7)
      : Array.from({ length: 7 }, (_, i) => ({
          timeLabel: `${(7 - i) * 4}m`,
          users: 0,
        }));

  return (
    <div
      className={`rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--card-shadow)] flex flex-col justify-between transition-[border-color,background-color] ${className}`}
      data-testid="realtime-users-card"
    >
      {/* Top Header: Title & Subtitle on left, Big Purple Metric & Trend Arrow on right */}
      <div>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-xl font-bold tracking-tight text-slate-900">
              {title}
            </h3>
            <p className="text-xs font-normal text-slate-500 mt-0.5">
              {subtitle}
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            <span
              className="text-4xl font-extrabold tracking-tight text-[#7052f6] tabular-nums leading-none"
              data-testid="realtime-active-users-count"
            >
              {isLoading ? "—" : activeUsers}
            </span>
            {trendDirection === "UP" ? (
              <svg
                viewBox="0 0 24 24"
                className="size-6 text-emerald-500 shrink-0 stroke-[3]"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-label="Trending up"
              >
                <line x1="7" y1="17" x2="17" y2="7" />
                <polyline points="7 7 17 7 17 17" />
              </svg>
            ) : trendDirection === "DOWN" ? (
              <svg
                viewBox="0 0 24 24"
                className="size-6 text-rose-500 shrink-0 stroke-[3]"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-label="Trending down"
              >
                <line x1="7" y1="7" x2="17" y2="17" />
                <polyline points="17 7 17 17 7 17" />
              </svg>
            ) : (
              <Minus
                className="size-5 text-[var(--text-muted)] shrink-0"
                aria-label="Stable"
              />
            )}
          </div>
        </div>

        {/* Section: User Per Minutes */}
        <div className="mt-5">
          <h4 className="text-xs font-semibold tracking-wide text-slate-700 mb-3">
            User Per Minutes
          </h4>

          {/* 7 Vertical Bars */}
          <div className="flex items-end justify-between gap-2.5 h-24 px-1" role="img" aria-label="Users per minute distribution">
            {displayBuckets.map((bucket, index) => {
              const count = bucket.users || 0;
              // Compute height percentage with a minimum baseline pill of 8%
              const heightPct = activeUsers > 0 && maxBucketUsers > 0
                ? Math.max(Math.round((count / maxBucketUsers) * 92) + 8, 8)
                : [45, 80, 30, 100, 85, 45, 35][index % 7];

              // Visual styling matching the screenshot: alternating lighter/richer violet shades
              const isDark = index === 1 || index === 3 || index === 4 || index === 6;
              const barBgClass = isDark
                ? "bg-[#7052f6] hover:bg-[#5f3fe3]"
                : "bg-[#b49ffc] hover:bg-[#a28afb]";

              return (
                <div
                  key={bucket.timeLabel || index}
                  className="group relative flex flex-1 flex-col items-center justify-end h-full"
                >
                  {/* Tooltip on hover */}
                  <div className="absolute -top-7 opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity bg-slate-900 text-white text-[10px] font-medium px-1.5 py-0.5 rounded shadow whitespace-nowrap z-10">
                    {count} users ({bucket.timeLabel})
                  </div>

                  {/* Vertical rounded bar */}
                  <div
                    style={{ height: `${heightPct}%` }}
                    className={`w-full max-w-[28px] rounded-t-sm transition-all duration-500 ease-out ${barBgClass}`}
                  />
                </div>
              );
            })}
          </div>
          <div className="border-b border-dashed border-slate-200 pb-1" />
        </div>
      </div>

      {/* Section: Top Countries Table */}
      <div className="mt-5 rounded-lg border border-slate-200/90 overflow-hidden">
        <div className="flex items-center justify-between px-3.5 py-2 text-xs font-semibold text-slate-700 border-b border-slate-200/90 bg-slate-50/50">
          <span>Top Countries</span>
          <span>Users</span>
        </div>

        {isLoading ? (
          <div className="py-4 text-center text-xs text-[var(--text-muted)]">
            Loading realtime activity...
          </div>
        ) : topCountries.length === 0 ? (
          <div className="py-4 text-center text-xs text-[var(--text-muted)]">
            No active visitor locations yet
          </div>
        ) : (
          <div>
            {topCountries.slice(0, 5).map((item) => {
              const formattedUsers =
                item.users < 10 && item.users >= 0
                  ? `0${item.users}`
                  : item.users.toLocaleString();

              return (
                <div
                  key={item.country}
                  className="flex items-center justify-between px-3.5 py-2.5 text-xs border-b border-slate-200/70 last:border-b-0 hover:bg-slate-50/70 transition-colors"
                >
                  <span className="font-medium text-slate-600 truncate pr-2">
                    {item.country}
                  </span>
                  <span className="font-medium text-slate-600 tabular-nums">
                    {formattedUsers}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default RealtimeUsersCard;
