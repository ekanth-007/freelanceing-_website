import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "./ThemeContext.jsx";

export function ThemeToggle({ className = "", compact = false }) {
  const { theme, setTheme } = useTheme();

  const options = [
    { value: "light", label: "Light", icon: Sun },
    { value: "dark", label: "Dark", icon: Moon },
    { value: "system", label: "System", icon: Monitor },
  ];

  if (compact) {
    const nextTheme = theme === "dark" ? "light" : theme === "light" ? "system" : "dark";
    const CurrentIcon = theme === "light" ? Sun : theme === "dark" ? Moon : Monitor;

    return (
      <button
        type="button"
        onClick={() => setTheme(nextTheme)}
        aria-label={`Current theme: ${theme}. Click to switch to ${nextTheme}.`}
        title={`Theme: ${theme}`}
        className={`grid size-9 place-items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] transition hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus)] ${className}`}
      >
        <CurrentIcon size={16} />
      </button>
    );
  }

  return (
    <div
      role="radiogroup"
      aria-label="Theme mode"
      className={`inline-flex items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-0.5 ${className}`}
    >
      {options.map(({ value, label, icon: Icon }) => {
        const isSelected = theme === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={isSelected}
            aria-label={`${label} theme`}
            title={`${label} theme`}
            onClick={() => setTheme(value)}
            className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus)] ${
              isSelected
                ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm"
                : "text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
            }`}
          >
            <Icon size={13} className={isSelected ? "text-[var(--color-accent)]" : ""} />
            <span className="hidden sm:inline">{label}</span>
          </button>
        );
      })}
    </div>
  );
}

export default ThemeToggle;
