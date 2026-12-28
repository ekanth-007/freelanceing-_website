import { ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";

export default function Breadcrumbs({ items = [], className = "" }) {
  if (!items.length) return null;
  return (
    <nav aria-label="Breadcrumb" className={`mb-6 ${className}`}>
      <ol className="flex flex-wrap items-center gap-1.5 text-sm text-[var(--pub-muted)]">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={`${item.path || item.name}-${index}`} className="inline-flex items-center gap-1.5">
              {index > 0 && <ChevronRight size={14} aria-hidden="true" className="opacity-60" />}
              {isLast || !item.path ? (
                <span aria-current={isLast ? "page" : undefined} className="font-medium text-[var(--pub-ink)]">
                  {item.name}
                </span>
              ) : (
                <Link
                  to={item.path}
                  className="transition-colors hover:text-[var(--pub-primary)]"
                >
                  {item.name}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
