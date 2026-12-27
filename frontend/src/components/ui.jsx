import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AlertCircle, Check, Info, X } from "lucide-react";

export { MetricCard } from "./ui/MetricCard.jsx";
export { CurrencyDisplay } from "./ui/CurrencyDisplay.jsx";
export { StatusBadge } from "./ui/StatusBadge.jsx";
export { Drawer } from "./ui/Drawer.jsx";
export { Tabs } from "./ui/Tabs.jsx";
export { Breadcrumb } from "./ui/Breadcrumb.jsx";
export { VisitorGaugeCard } from "./ui/VisitorGaugeCard.jsx";
export { RealtimeUsersCard } from "./ui/RealtimeUsersCard.jsx";

const buttonStyles = {
  primary: "bg-[var(--color-accent)] text-[var(--color-accent-ink)] hover:opacity-90 shadow-sm active:opacity-80 focus-visible:ring-amber-400",
  secondary: "border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface)]",
  outline: "border border-[var(--border-subtle)] bg-transparent text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-subtle)]",
  ghost: "text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)]",
  danger: "border border-rose-500/20 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20",
};

export function Button({ variant = "primary", size = "md", className = "", as: Component = "button", ...props }) {
  const sizing = size === "sm" ? "px-3 py-1.5 text-xs" : "px-4 py-2.5 text-sm";
  return (
    <Component
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 disabled:pointer-events-none disabled:opacity-50 cursor-pointer ${buttonStyles[variant] || buttonStyles.primary} ${sizing} ${className}`}
      {...props}
    />
  );
}

export function Card({ className = "", ...props }) {
  return (
    <section
      className={`rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--card-shadow)] ${className}`}
      {...props}
    />
  );
}

export function Input({ label, error, hint, className = "", id, trailing, ...props }) {
  const inputId = id ?? props.name;
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="block text-xs font-medium text-[var(--text-secondary)]">
          {label}
        </label>
      )}
      <div className="relative">
        <input
          id={inputId}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
          className={`w-full rounded-xl border bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 ${error ? "border-rose-500" : "border-[var(--border-subtle)]"} ${trailing ? "pr-10" : ""} ${className}`}
          {...props}
        />
        {trailing && (
          <div className="absolute inset-y-0 right-0 flex items-center pr-3 text-[var(--text-muted)]">
            {trailing}
          </div>
        )}
      </div>
      {error && (
        <p id={`${inputId}-error`} className="text-xs text-rose-400" role="alert">
          {error}
        </p>
      )}
      {!error && hint && <p id={`${inputId}-hint`} className="text-xs text-[var(--text-muted)]">{hint}</p>}
    </div>
  );
}

export function Badge({ tone = "slate", children }) {
  const tones = {
    slate: "border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)]",
    violet: "border-amber-500/20 bg-amber-500/10 text-amber-400",
    green: "border-emerald-500/20 bg-emerald-500/10 text-emerald-400",
    amber: "border-amber-500/20 bg-amber-500/10 text-amber-400",
  };
  return <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tabular-nums ${tones[tone]}`}>{children}</span>;
}

export function Skeleton({ className = "h-4 w-full" }) {
  return <span aria-hidden="true" className={`block animate-pulse rounded-lg bg-[var(--bg-surface-subtle)] ${className}`} />;
}

export function EmptyState({ icon: Icon = Info, title, description, action }) {
  return (
    <div className="flex min-h-48 flex-col items-center justify-center px-6 py-10 text-center">
      <span className="mb-3 grid size-11 place-items-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-muted)]">
        <Icon size={19} aria-hidden="true" />
      </span>
      <h3 className="font-semibold text-[var(--text-primary)]">{title}</h3>
      {description && <p className="mt-1.5 max-w-md text-xs leading-5 text-[var(--text-muted)]">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Table({ columns, rows, rowKey = (row, index) => row.id ?? index, empty }) {
  if (!rows || !rows.length) return empty;
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="border-b border-[var(--border-subtle)] text-xs uppercase tracking-[0.1em] text-[var(--text-muted)] bg-[var(--bg-surface-subtle)]/40">
          <tr>{columns.map((column) => <th key={column.key} className="px-5 py-3 font-semibold">{column.label}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-[var(--border-subtle)]">
          {rows.map((row, index) => (
            <tr key={rowKey(row, index)} className="text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)]/60 transition-colors">
              {columns.map((column) => <td key={column.key} className="px-5 py-3.5 align-middle">{column.render ? column.render(row) : row[column.key]}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Modal({ open, onClose, title, children }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);
  if (!open || typeof document === "undefined") return null;
  return createPortal(
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 backdrop-blur-xs p-4" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section role="dialog" aria-modal="true" aria-labelledby="modal-title" className="admin-tokens w-full max-w-xl rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-6 shadow-2xl">
        <div className="mb-4 flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
          <h2 id="modal-title" className="text-base font-semibold text-[var(--text-primary)]">{title}</h2>
          <Button variant="ghost" size="sm" aria-label="Close dialog" onClick={onClose}><X size={16} /></Button>
        </div>
        {children}
      </section>
    </div>,
    document.body,
  );
}

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const dismiss = useCallback((id) => setItems((current) => current.filter((item) => item.id !== id)), []);
  const toast = useCallback((message, tone = "success") => {
    const id = `${Date.now()}-${Math.random()}`;
    setItems((current) => [...current, { id, message, tone }]);
    window.setTimeout(() => dismiss(id), 4500);
  }, [dismiss]);
  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="fixed right-4 top-4 z-[60] flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-2" aria-live="polite">
        {items.map((item) => {
          const Icon = item.tone === "error" ? AlertCircle : Check;
          return (
            <div key={item.id} role="status" className={`flex items-start gap-3 rounded-xl border p-4 shadow-xl backdrop-blur ${item.tone === "error" ? "border-rose-500/30 bg-rose-950/90 text-rose-100" : "border-emerald-500/30 bg-emerald-950/90 text-emerald-100"}`}>
              <Icon size={17} className="mt-0.5 shrink-0" /><p className="flex-1 text-sm">{item.message}</p>
              <button className="text-current opacity-70 hover:opacity-100" onClick={() => dismiss(item.id)} aria-label="Dismiss notification"><X size={15} /></button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function Avatar({ src, alt, size = "md", className = "" }) {
  const sizing = size === "sm" ? "h-8 w-8 text-xs" : size === "lg" ? "h-12 w-12 text-lg" : "h-10 w-10 text-sm";
  return (
    <span className={`inline-flex shrink-0 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] ${sizing} ${className}`}>
      {src ? <img src={src} alt={alt ?? "Avatar"} className="aspect-square rounded-full object-cover" /> : null}
      {!src && <span className="text-[var(--text-secondary)] font-semibold">AA</span>}
    </span>
  );
}

export function ProgressBar({ value = 0, className = "" }) {
  return (
    <div className={`w-full rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] ${className}`}>
      <div className={`flex items-center justify-center h-full rounded-full bg-[var(--color-accent)] text-[var(--color-accent-ink)] text-[10px] font-semibold transition-all duration-300 w-[${value}%]`} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
        {value > 0 ? `${Math.round(value)}%` : null}
      </div>
    </div>
  );
}

export function Separator({ orientation = "horizontal", className = "" }) {
  return orientation === "vertical" ? (
    <div className={`border-l border-[var(--border-subtle)] mx-[var(--space-xs)] ${className}`} />
  ) : (
    <div className={`border-t border-[var(--border-subtle)] my-[var(--space-xs)] ${className}`} />
  );
}

export function Kbd({ className = "", ...props }) {
  return (
    <kbd className={`inline-flex items-center rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-1.5 py-0.5 text-[10px] font-medium shadow-[0_0_0_1px_rgb(0,0,0,0.05)_inset] ${className}`} {...props} />
  );
}

export function useToast() {
  const toast = useContext(ToastContext);
  if (!toast) throw new Error("useToast must be used inside ToastProvider");
  return toast;
}
