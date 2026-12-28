# CHANGELOG.md — Freelancer Website 2.0

## [Phase 01] — 2026-12-29 — Global Layout & Design System
### Added
- `frontend/src/components/layout/SocialIcons.jsx` — Shared LinkedIn, GitHub, and WhatsApp SVG icons.
- `frontend/src/components/layout/PublicHeader.jsx` — Semantic sticky header, desktop nav, prefetching, mobile drawer with Escape handling.
- `frontend/src/components/layout/PublicFooter.jsx` — Semantic 3-column footer with Explore, Resume, Get in touch, and floating-button clearance (`pb-24`).
- `frontend/src/components/layout/FloatingWhatsApp.jsx` — Mobile-safe floating WhatsApp button.
- `frontend/src/components/public/Badge.jsx` — Semantic status/tag pills (`neutral`, `primary`, `cyan`, `success`, `danger`).
- `frontend/src/components/public/Breadcrumbs.jsx` — Accessible breadcrumb navigation component.
- `frontend/src/components/public/PageHeading.jsx` — Shared eyebrow + H1 + lead heading component.
- `frontend/src/components/public/StateViews.jsx` — Reusable `PublicLoadingState`, `PublicEmptyState`, and `PublicErrorState` components.

### Changed
- `frontend/src/styles.css` — Defined `--pub-*` semantic light & dark tokens (Deep Navy, Professional Blue, White, Light Gray, Subtle Cyan). Removed purple accent from public theme; kept a scoped transition bridge for unmigrated `PublicPages.jsx` dark mode until Phase 08 completes.
- `frontend/src/base.css` — Removed unused grayscale duotone `[data-slot]` rules.
- `frontend/src/theme/ThemeContext.jsx` — Defaulted SSR/fallback to `light` and synced `<meta name="theme-color">` (`#ffffff` / `#0b1220`).
- `frontend/src/theme/ThemeToggle.jsx` — Replaced leftover amber focus rings and active icons with semantic tokens.
- `frontend/src/components/PublicLayout.jsx` — Refactored into a clean orchestrator composing `PublicHeader`, `Outlet`, `PublicFooter`, and `FloatingWhatsApp`.
- `frontend/src/components/public/Button.jsx`, `Card.jsx`, `SectionHeading.jsx`, `index.js` — Migrated to semantic `--pub-*` tokens.
- `frontend/src/AppRoutes.jsx` — Upgraded `RouteFallback` loading skeleton to semantic `--pub-*` tokens.
- `frontend/src/pages/PublicPages.jsx` — Upgraded `PublicNotFoundPage` (404) to semantic `--pub-*` tokens.

### Verification
- `eslint .`: Pass (0 errors, 0 warnings)
- `vitest --run`: 7/7 test files, 51/51 tests passed
- `vite build` + SSR build + `prerender.mjs`: Pass (26 public routes prerendered)
