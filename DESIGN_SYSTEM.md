# DESIGN_SYSTEM.md — Freelancer Website 2.0 Visual System

**Inspiration:** Linear, Stripe, Vercel, Apple — calm, precise, high-contrast, modern engineering credibility without visual noise.  
**Palette Direction:** Deep Navy, Professional Blue, White, Light Gray, Subtle Cyan accent.

---

## 1. Current State Problems (Stage A Audit)
- `tokens.css` defines legacy **Console graphite/amber** colors (`--color-accent: oklch(82% 0.15 80)`).
- `Button.jsx` and `Card.jsx` hardcode pure black/white Tailwind utilities (`bg-black`, `text-white`, `border-black/12`).
- `ThemeToggle.jsx` hardcodes amber focus rings (`ring-amber-500`, `text-amber-400`).
- `styles.css` contains ~250 lines of `[data-theme="dark"] .public-theme ... !important` hacks converting monochrome classes into Navy/Blue/Purple.
- `base.css` contains unused grayscale duotone `[data-slot]` rules.

**Goal in Phase 01:** Replace all ad-hoc monochrome & `!important` overrides with clean semantic CSS custom properties shared identically across every public page and component.

---

## 2. Color Tokens (Semantic)

### Light Mode (Default — Crisp White & Deep Navy)
| Token | Value | Usage |
| --- | --- | --- |
| `--pub-bg` | `#FFFFFF` | Primary page background |
| `--pub-surface` | `#FFFFFF` | Cards, header, modals |
| `--pub-surface-alt` | `#F8FAFC` | Alternating section bands, inputs |
| `--pub-surface-subtle` | `#F1F5F9` | Pills, icon containers, muted fills |
| `--pub-ink` | `#0F172A` | Deep Navy primary headings & body ink |
| `--pub-ink-2` | `#334155` | Secondary body copy |
| `--pub-muted` | `#475569` | Captions, metadata, helper text (WCAG AA on white) |
| `--pub-border` | `rgba(15, 23, 42, 0.10)` | Hairline borders & section dividers |
| `--pub-border-strong` | `rgba(15, 23, 42, 0.20)` | Interactive hover borders |
| `--pub-primary` | `#1D4ED8` | Professional Blue primary CTA & active accents |
| `--pub-primary-hover` | `#1E40AF` | Primary CTA hover |
| `--pub-accent-cyan` | `#0891B2` | Subtle Cyan highlights, eyebrow accents, gradients |
| `--pub-navy` | `#0B1220` | Deep Navy anchor bands, logo mark, dark CTA |
| `--pub-ok` | `#15803D` | Success badges, checkmarks, WhatsApp semantic |
| `--pub-bad` | `#BE123C` | Validation & error states |

### Dark Mode (Deep Navy & Crisp White)
| Token | Value | Usage |
| --- | --- | --- |
| `--pub-bg` | `#0B1220` | Deep Navy page background |
| `--pub-surface` | `#111A2E` | Elevated cards & panels |
| `--pub-surface-alt` | `#0F172A` | Alternating section bands |
| `--pub-surface-subtle` | `#1E293B` | Pills, icon containers, chips |
| `--pub-ink` | `#F8FAFC` | Primary headings & ink |
| `--pub-ink-2` | `#CBD5E1` | Secondary body copy |
| `--pub-muted` | `#94A3B8` | Captions & metadata (WCAG AA on `#0B1220`) |
| `--pub-border` | `rgba(148, 163, 184, 0.18)` | Hairline rules |
| `--pub-border-strong` | `rgba(96, 165, 250, 0.45)` | Hover & focus emphasis |
| `--pub-primary` | `#3B82F6` | Professional Blue interactive |
| `--pub-primary-hover` | `#60A5FA` | Primary hover |
| `--pub-accent-cyan` | `#22D3EE` | Subtle Cyan accent |
| `--pub-ok` | `#4ADE80` | Success indicators |
| `--pub-bad` | `#FB7185` | Validation & error states |

*(Admin plane `.admin-plane` retains its existing warm-light tokens untouched.)*

---

## 3. Typography
- **Display & Body:** `Host Grotesk`, `ui-sans-serif`, `system-ui`, sans-serif (already loaded in `index.html`).
- **Monospace (prices, code tags, metrics, step indices):** `Atkinson Hyperlegible Mono`, `ui-monospace`, monospace (`tabular-nums` for currency & counters).
- **Scale:**
  - Hero H1: `clamp(2.125rem, 3.8vw + 0.5rem, 3.25rem)`, line-height `1.08`, tracking `-0.025em`, weight `700`.
  - Section H2: `clamp(1.75rem, 2vw + 0.75rem, 2.25rem)`, line-height `1.15`, weight `600`.
  - Card H3: `1.125rem`–`1.25rem`, line-height `1.3`, weight `600`.
  - Body: `1rem` (`16px`), line-height `1.65` (never below `16px` on form inputs to avoid iOS zoom).
  - Small/Meta: `0.8125rem`–`0.875rem` (`13px`–`14px`).

---

## 4. Layout, Spacing & Elevation
- **Max Container:** `max-w-7xl` (`1280px`), horizontal padding `px-5 sm:px-8`.
- **Section Rhythm:** `py-16 lg:py-20` with alternating `--pub-bg` and `--pub-surface-alt` bands + `1px` hairline dividers (`--pub-border`).
- **Card Radius:** `16px` (`rounded-2xl`) for cards/panels, `12px` (`rounded-xl`) for inputs/icon badges, `9999px` (`rounded-full`) for pills/CTAs.
- **Shadows:** Restrained soft elevation (`0 12px 32px -18px rgba(15, 23, 42, 0.14)` in light mode; subtle hairline borders in dark mode).
- **Motion:** Subtle `150ms–250ms` ease-out transitions; full `prefers-reduced-motion: reduce` support.

---

## 5. Core Reusable Component Standards
- **Buttons (`Button.jsx`):** Variants `primary` (Professional Blue / Deep Navy gradient), `secondary` (outlined surface), `ghost`. Min touch height `44px`–`48px` on mobile.
- **Cards (`Card.jsx`):** Hairline border + crisp surface + optional subtle hover lift. Never use harsh nested boxes.
- **Badges / Status Pills:** Accurate project status labels with distinct semantic tints (`Completed Project`, `Personal Project`, `Demo Project`, `Concept Project`).
- **Forms (`FormField.jsx`):** Visible labels, clear error messages (`role="alert"`), `aria-invalid`/`aria-describedby`, `16px` input text, required Privacy Consent checkbox.
- **Breakpoints Verified:** `360px` (mobile), `768px` (tablet), `1024px` (laptop), `1280px` / `1440px` (desktop).
