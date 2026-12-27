const STATUS_STYLES = {
  emerald: "border-emerald-500/20 bg-emerald-500/10 text-emerald-400",
  sky: "border-zinc-500/20 bg-zinc-500/10 text-zinc-500",
  amber: "border-amber-500/20 bg-amber-500/10 text-amber-500",
  rose: "border-rose-500/20 bg-rose-500/10 text-rose-500",
  slate: "border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)]",
};

const STATUS_MAP = {
  // Positive / Finished
  PAID: { tone: "emerald", label: "Paid" },
  WON: { tone: "emerald", label: "Won" },
  COMPLETED: { tone: "emerald", label: "Completed" },
  DONE: { tone: "emerald", label: "Done" },
  ACTIVE: { tone: "emerald", label: "Active" },
  PUBLISHED: { tone: "emerald", label: "Published" },

  // In Progress / Active
  SENT: { tone: "sky", label: "Sent" },
  IN_PROGRESS: { tone: "sky", label: "In Progress" },
  QUALIFIED: { tone: "sky", label: "Qualified" },
  CONTACTED: { tone: "sky", label: "Contacted" },
  MEDIUM: { tone: "sky", label: "Medium" },

  // Attention / Waiting
  PROPOSAL_SENT: { tone: "amber", label: "Proposal Sent" },
  NEGOTIATION: { tone: "amber", label: "Negotiation" },
  PARTIALLY_PAID: { tone: "amber", label: "Partially Paid" },
  ON_HOLD: { tone: "amber", label: "On Hold" },
  PENDING: { tone: "amber", label: "Pending" },
  HIGH: { tone: "amber", label: "High" },
  IN_REVIEW: { tone: "amber", label: "In Review" },

  // Danger / Terminated
  OVERDUE: { tone: "rose", label: "Overdue" },
  LOST: { tone: "rose", label: "Lost" },
  CANCELLED: { tone: "rose", label: "Cancelled" },
  VOID: { tone: "rose", label: "Void" },
  URGENT: { tone: "rose", label: "Urgent" },
  BLOCKED: { tone: "rose", label: "Blocked" },

  // Neutral / Initial
  DRAFT: { tone: "slate", label: "Draft" },
  NEW: { tone: "slate", label: "New" },
  PLANNED: { tone: "slate", label: "Planned" },
  TODO: { tone: "slate", label: "To Do" },
  LOW: { tone: "slate", label: "Low" },
  ARCHIVED: { tone: "slate", label: "Archived" },
};

function formatStatus(raw) {
  if (!raw) return "Unknown";
  return raw
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function StatusBadge({ status, size = "md", className = "" }) {
  const normalizedKey = (status || "").toString().toUpperCase();
  const config = STATUS_MAP[normalizedKey] || {
    tone: "slate",
    label: formatStatus(status),
  };

  const style = STATUS_STYLES[config.tone] || STATUS_STYLES.slate;
  const sizeClasses = size === "sm" ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-xs";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold tabular-nums ${style} ${sizeClasses} ${className}`}
    >
      <span
        className={`size-1.5 rounded-full ${
          config.tone === "emerald"
            ? "bg-emerald-400"
            : config.tone === "sky"
              ? "bg-zinc-400"
              : config.tone === "amber"
                ? "bg-amber-400"
                : config.tone === "rose"
                  ? "bg-rose-400"
                  : "bg-slate-400"
        }`}
        aria-hidden="true"
      />
      <span>{config.label}</span>
    </span>
  );
}

export default StatusBadge;
