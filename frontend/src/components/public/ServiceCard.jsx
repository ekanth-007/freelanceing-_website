import {
  ArrowRight,
  CalendarCheck,
  Code2,
  Database,
  Globe,
  Layers,
  LayoutDashboard,
  Server,
  ShoppingBag,
  Wrench,
} from "lucide-react";
import { Link } from "react-router-dom";
import TiltCard from "../TiltCard.jsx";
import MediaImage from "./MediaImage.jsx";

export function getServiceIcon(service) {
  if (service?.iconKey === "globe") return Globe;
  if (service?.iconKey === "layout-dashboard") return LayoutDashboard;
  if (service?.iconKey === "calendar-check") return CalendarCheck;
  if (service?.iconKey === "server") return Server;
  if (service?.iconKey === "layers") return Layers;
  if (service?.iconKey === "code") return Code2;
  if (service?.iconKey === "shopping-bag") return ShoppingBag;
  if (service?.iconKey === "database") return Database;
  if (service?.iconKey === "wrench") return Wrench;
  const text = `${service?.slug || ""} ${service?.title || ""}`.toLowerCase();
  if (text.includes("booking") || text.includes("order")) return CalendarCheck;
  if (text.includes("admin") || text.includes("management")) return LayoutDashboard;
  if (text.includes("api") || text.includes("backend")) return Server;
  if (text.includes("commerce") || text.includes("shop")) return ShoppingBag;
  if (text.includes("database") || text.includes("sql")) return Database;
  if (text.includes("maintenance") || text.includes("bug")) return Wrench;
  return Globe;
}

export default function ServiceCard({ service, index = 0 }) {
  const Icon = getServiceIcon(service);
  const bullets = Array.isArray(service?.includes) ? service.includes.slice(0, 3) : [];

  return (
    <TiltCard>
      <Link
        to={`/services/${service.slug}`}
        className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--pub-border)] bg-[var(--pub-surface)] p-6 shadow-[var(--pub-shadow-card)] transition-all duration-200 motion-reduce:transition-none hover:-translate-y-1 hover:border-[var(--pub-primary)]/45 focus-visible:outline-2 focus-visible:outline-[var(--pub-primary)]"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[2px] opacity-60 transition-opacity duration-200 group-hover:opacity-100"
          style={{ background: "var(--pub-btn-gradient)" }}
        />

        {service.coverMediaId && (
          <div className="mb-4 aspect-[16/9] overflow-hidden rounded-xl border border-[var(--pub-border)]">
            <MediaImage
              id={service.coverMediaId}
              alt={service.title}
              className="size-full object-cover transition-transform duration-500 motion-reduce:transition-none group-hover:scale-[1.03]"
            />
          </div>
        )}

        <div className="flex items-start justify-between gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-[var(--pub-primary)]/20 bg-[var(--pub-primary-soft)] text-[var(--pub-primary)] transition-transform duration-200 motion-reduce:transition-none group-hover:scale-105">
            <Icon size={20} aria-hidden="true" />
          </span>
          <span className="font-mono text-xs font-medium text-[var(--pub-muted)]">
            {String(index + 1).padStart(2, "0")}
          </span>
        </div>

        <h3 className="mt-4 text-lg font-semibold leading-snug tracking-tight text-[var(--pub-ink)]">
          {service.title}
        </h3>
        <p className="mt-2 text-sm leading-6 text-[var(--pub-muted)]">
          {service.shortDescription}
        </p>

        {bullets.length > 0 && (
          <ul className="mt-4 flex-1 space-y-1.5 text-xs text-[var(--pub-ink-2)]">
            {bullets.map((item, idx) => (
              <li key={idx} className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="size-1.5 shrink-0 rounded-full bg-[var(--pub-accent-cyan)]"
                />
                <span className="leading-snug">{item}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-5 flex items-center gap-1.5 pt-2 text-sm font-semibold text-[var(--pub-primary)]">
          View details
          <ArrowRight
            size={14}
            aria-hidden="true"
            className="transition-transform duration-200 motion-reduce:transition-none group-hover:translate-x-1"
          />
        </div>
      </Link>
    </TiltCard>
  );
}
