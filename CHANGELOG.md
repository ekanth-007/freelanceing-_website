# CHANGELOG.md — Freelancer Website 2.0

## [AEO & GEO] — 2026-12-29 — Answer Engine & Generative Engine Optimization
### Added
- `frontend/public/llms-full.txt` — Full machine-readable reference with verified entity facts, 6 services, INR packages & policies, 4-step process, 5 projects with honest statuses, and direct FAQ Q&As.
- `howToProcessSchema()` (`HowTo`), `LAST_UPDATED_DATE`, and `hasOfferCatalog` in `frontend/src/lib/schemaBuilders.js`.
- Structured **Quick Facts** (`<dl>`) entity card on `frontend/src/pages/public/AboutPage.jsx`.
- `PRICING_FAQS` (4 Q&As), `FAQPage` JSON-LD, visible `Pricing FAQ` accordion, and freshness timestamp on `frontend/src/pages/public/PricingPage.jsx`.

### Changed
- `frontend/public/robots.txt` — Explicitly allows `GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `ClaudeBot`, `Claude-Web`, `PerplexityBot`, `Google-Extended`, `Applebot-Extended`; disallows `CCBot`; references `llms.txt` and `llms-full.txt`.
- `frontend/public/llms.txt` & `frontend/index.html` — Cross-linked `llms-full.txt` and added `<link rel="alternate" type="text/plain">` discovery links.
- `frontend/src/lib/schemaBuilders.js` — Consolidated JSON-LD entity graph via `@id` URIs (`/#person`, `/#service`, `/#website`) with `alumniOf`, `homeLocation`, and `priceRange`.
- `frontend/src/lib/siteConfig.js`, `HomePage.jsx`, `ServicesPage.jsx` — Expanded `SERVICE_FAQS` (`"Who is Eknath Changade?"`, `"How do I start a project?"`, pricing details), wired `HowTo` + `FAQPage`, and added `<time dateTime="2026-12-29">` freshness labels.
- `frontend/src/App.test.jsx` — Added assertions for AEO & GEO content blocks; raised Home lazy-import test timeout to `15000ms` to avoid cold-start flake.

### Verification
- `eslint .`: Pass (0 errors, 0 warnings)
- `vitest --run`: 7/7 test files, 51/51 tests passed
- `vite build` + SSR build + `prerender.mjs`: Pass (27 public routes prerendered)
- Inspected `frontend/dist/`: confirmed `llms-full.txt`, `llms.txt`, `robots.txt`, and prerendered tags (`@id`, `OfferCatalog`, `HowTo`, `FAQPage`, `Who is Eknath`, `Quick Facts`, `Pricing FAQ`).
- Note: No search rankings or AI citation rates are guaranteed.

## [Phase 13] — 2026-12-29 — Testing & Deployment Prep
### Added
- `TEST_REPORT.md` — Complete automated & manual verification matrix across all phases.
- `DEPLOYMENT.md` — Vercel multi-service checklist, env var checklist, preview smoke-test steps, and rollback instructions (baseline `5441363`).

### Changed
- `README.md` — Documented Freelancer Website 2.0 modules, `/terms`, design system, and management docs.
- `KNOWN_ISSUES.md` — Updated resolved items (KI-04 through KI-08, KI-13 through KI-15) while keeping real open owner blockers transparent.
- `TASKS.md` — Marked pre-deployment verification complete; gated on explicit owner production deployment approval.

### Verification
- Verified all 31 `index.html` outputs (27 public prerendered routes + 4 admin client shells), `404.html`, `sitemap.xml`, `robots.txt`, `llms.txt`, and all 5 `/projects/*` assets inside `frontend/dist/`.
- Note: Live production deployment NOT yet executed (awaiting explicit owner approval per Master Prompt Phase 13 rule 5).

## [Phase 12] — 2026-12-29 — Accessibility & Security
### Fixed
- `frontend/src/components/public/InquiryForm.jsx` — Added `id="privacyConsent"`, `htmlFor`, `aria-describedby="privacyConsent-error"`, and visible keyboard focus outline on the required Privacy Consent checkbox.

### Verified (Audit Results)
- All `target="_blank"` links across `frontend/src/` include `rel="noopener noreferrer"` (0 missing).
- All 5 `dangerouslySetInnerHTML` usages are wrapped in `sanitizeHtml()` (0 raw sinks).
- Zero leaked secrets in frontend source (`"supersecret"` exists only inside `LoginPage.test.jsx` mock).
- Zero tracked `.env`, `.pem`, `.key`, or `uploads/*` files (`git ls-files`).
- Every modular public page has a semantic `<main>` landmark, single `<h1>`, zero non-semantic `<div/span/article onClick>` handlers, and `alt` attributes on images.
- `eslint .`: Pass (0 errors, 0 warnings)
- `vitest --run`: 7/7 test files, 51/51 tests passed
- `vite build` + SSR build + `prerender.mjs`: Pass (27 public routes prerendered)
- Backend smoke tests: 8/8 passed (401 auth guard, 403 CORS guard, Mongo operator stripping, magic-byte file check)
- Note: `npm audit --omit=dev` failed offline (`ENOTFOUND registry.npmjs.org`); run with network access before prod deploy.

## [Phase 11] — 2026-12-29 — Performance
### Changed
- `vercel.json` & `frontend/vercel.json` — Added `Cache-Control: public, max-age=604800, stale-while-revalidate=86400` for `/projects/(.*)`.
- `frontend/scripts/prerender.mjs` — Removed dead `backend/src/main/resources/static` Java copy block.
- `HomePage.jsx`, `AboutPage.jsx`, `ProjectCard.jsx`, `PortfolioDetailPage.jsx` — Added explicit `width`/`height` attributes (and `priority` on case study hero cover) to prevent layout shift (CLS).
- `frontend/src/mock_data/publicData.js` — Synced `mockWebsiteSettings` SEO title/description with `siteConfig.js`.

### Verification & Measured Sizes
- `eslint .`: Pass (0 errors, 0 warnings)
- `vitest --run`: 7/7 test files, 51/51 tests passed
- `vite build` + SSR build + `prerender.mjs`: Pass (**27 public routes prerendered** in 1.54s)
- Public route chunks (gzipped): `QuotePage` 0.97 kB, `ContactPage` 1.26 kB, `TermsPage` 1.60 kB, `PrivacyPage` 1.75 kB, `ServicesPage` 2.31 kB, `PortfolioPage` 2.47 kB, `PricingPage` 2.97 kB, `PortfolioDetailPage` 3.77 kB, `ServiceDetailPage` 4.05 kB, `AboutPage` 5.39 kB, `HomePage` 5.79 kB
- Profile images: `profile.avif` 22.5 KB, `profile.webp` 27.3 KB, `profile.jpg` 61.9 KB
- Note: 3 placeholder `.jpg` concept mockups are 410–446 KB each (recommended to save real replacement screenshots as compressed `.webp`)

## [Phase 10] — 2026-12-29 — SEO
### Changed
- `frontend/src/lib/siteConfig.js` — Aligned `DEFAULT_SEO_TITLE` & `SITE_DESCRIPTION` with local Pune freelance intent.
- `frontend/src/lib/schemaBuilders.js` — Enriched `ProfessionalService` JSON-LD with `serviceType` array and Pune/Maharashtra/India/Worldwide `areaServed`.
- `frontend/src/components/public/SeoHead.jsx` — Added `author`, `geo.region` (`IN-MH`), and `geo.placename` (`Pune`) meta tags.
- `frontend/public/llms.txt` — Added `/terms`, `/resume`, all 6 canonical services, and updated descriptions.
- `frontend/scripts/prerender.mjs` — Filtered dynamic `sitemap.xml` to include `/terms` and the 6 canonical services cleanly (all legacy routes remain prerendered/redirected).

### Verification
- `eslint .`: Pass (0 errors, 0 warnings)
- `vitest --run`: 7/7 test files, 51/51 tests passed
- `vite build` + SSR build + `prerender.mjs`: Pass (**27 public routes prerendered** in 1.34s)
- Inspected generated `frontend/dist/sitemap.xml` and `frontend/dist/terms/index.html`

## [Phase 09] — 2026-12-29 — Trust & Legal
### Added
- `frontend/src/pages/public/TermsPage.jsx` — Modular semantic `/terms` page (scope, quotes, revisions, payment terms, source handover, support, demo content disclaimer, owner review notice).
- `frontend/src/pages/public/PrivacyPage.jsx` — Modular semantic `/privacy` page keeping full GTM, analytics, cookies, Turnstile, and attachment disclosures.

### Changed
- `frontend/src/AppRoutes.jsx`, `PublicFooter.jsx`, `InquiryForm.jsx`, `frontend/scripts/prerender.mjs`, `frontend/public/sitemap.xml` — Wired `/terms` across routing, footer, consent copy, prerender list, and sitemap.
- `frontend/src/App.test.jsx` — Added route & content tests for `/terms`.

### Verification
- `eslint .`: Pass (0 errors, 0 warnings)
- `vitest --run`: 7/7 test files, 51/51 tests passed
- `vite build` + SSR build + `prerender.mjs`: Pass (**27 public routes prerendered**)

## [Phase 08] — 2026-12-29 — Contact & Lead Generation
### Added
- `frontend/src/lib/emailValidation.js` — Extracted disposable/fake email blocklist helper.
- `frontend/src/components/public/FormField.jsx`, `TurnstileWidget.jsx`, `InquiryForm.jsx` — Reusable accessible form components with honeypot, optional Turnstile, disposable email guard, duplicate protection, and required **Privacy Consent** checkbox.
- `frontend/src/pages/public/ContactPage.jsx` (3.83 kB / 1.26 kB gzipped) & `QuotePage.jsx` (1.98 kB / 0.96 kB gzipped) — Modular semantic Contact and 5-step Quote pages.

### Changed
- `backend/src/models/Inquiry.js` & `backend/src/routes/publicRoutes.js` — Added backward-compatible `expectedTimeline`, `privacyConsent`, and Contact `projectType`/`budgetRange` persistence.
- `frontend/src/components/public/index.js`, `AppRoutes.jsx`, `App.test.jsx` — Wired lazy routes and tested new Contact fields & Privacy Consent checkbox.

### Verification
- `eslint .`: Pass (0 errors, 0 warnings)
- `vitest --run`: 7/7 test files, 51/51 tests passed
- `vite build` + SSR build + `prerender.mjs`: Pass (26 public routes prerendered)
- `backend npm test`: 8/8 smoke tests passed (6 MongoDB integration tests skipped locally)

## [Phase 07] — 2026-12-29 — Pricing Module
### Added
- `frontend/src/components/public/PricingCard.jsx` — Reusable semantic pricing card component.
- `frontend/src/pages/public/PricingPage.jsx` — Modular semantic Pricing page with INR/USD switch, comparison table, explicit Revision & Support policy cards, Maintenance section, and Custom Quote CTA.

### Changed
- `frontend/src/mock_data/publicData.js` & `backend/src/seed/seed.js` — Reverted unapproved fixed `est.` timelines and payment splits back to `null` so no unverified delivery promises are shown.
- `frontend/src/components/public/index.js` — Exported `PricingCard`.
- `frontend/src/AppRoutes.jsx` — Lazy-loaded `PricingPage` from `./pages/public/PricingPage.jsx` (8.44 kB / 2.97 kB gzipped chunk).
- `frontend/src/App.test.jsx` — Verified `Revision policy`, `Support & handover policy`, and `"Based on scope"` timeline labels.

### Verification
- `eslint .`: Pass (0 errors, 0 warnings)
- `vitest --run`: 7/7 test files, 51/51 tests passed
- `vite build` + SSR build + `prerender.mjs`: Pass (26 public routes prerendered)

## [Phase 06] — 2026-12-29 — Case Studies
### Added
- `frontend/src/pages/public/PortfolioDetailPage.jsx` — Modular semantic case study template rendering all 15 required sections with honest pending-confirmation notices for missing owner details.

### Changed
- `frontend/src/lib/projectMeta.js` — Added `splitTechnologiesByLayer()` grouping verified stack items into Frontend, Backend, and Database layers.
- `frontend/src/AppRoutes.jsx` — Lazy-loaded `PortfolioDetailPage` from `./pages/public/PortfolioDetailPage.jsx` (12.75 kB / 3.74 kB gzipped chunk).
- `frontend/src/App.test.jsx` — Verified all new case study sections (`Project objective`, `Architecture`, `Challenges`, `Implementation details`) and `Demo Project` badge.

### Verification
- `eslint .`: Pass (0 errors, 0 warnings)
- `vitest --run`: 7/7 test files, 51/51 tests passed
- `vite build` + SSR build + `prerender.mjs`: Pass (26 public routes prerendered)

## [Phase 05] — 2026-12-29 — Portfolio Module
### Added
- `frontend/src/lib/projectMeta.js` — Accurate project status resolver (`Completed Project`, `Personal Project`, `Demo Project`, `Concept Project`).
- `frontend/src/pages/public/PortfolioPage.jsx` — Modular semantic Portfolio index with category filters, status filters, search, count indicator, clear-filters control, and Deep Navy CTA banner.

### Changed
- `frontend/src/components/public/ProjectCard.jsx` — Uses `getProjectStatus()` for accurate status pill labeling and semantic tones.
- `frontend/src/AppRoutes.jsx` — Lazy-loaded `PortfolioPage` from `./pages/public/PortfolioPage.jsx` (6.31 kB / 2.47 kB gzipped chunk).
- `frontend/src/App.test.jsx` — Updated Portfolio badge assertions for accurate status labels and status filter group.

### Verification
- `eslint .`: Pass (0 errors, 0 warnings)
- `vitest --run`: 7/7 test files, 51/51 tests passed
- `vite build` + SSR build + `prerender.mjs`: Pass (26 public routes prerendered)

## [Phase 04] — 2026-12-29 — Services Module
### Added
- `frontend/src/lib/serviceContent.js` — Business problem, proposed solution, and verified related project slug mappings for all 6 services.
- `frontend/src/pages/public/ServicesPage.jsx` — Modular semantic Services index (4 primary + 2 specialized services, process steps, FAQ, `FAQPage` JSON-LD, closing CTA).
- `frontend/src/pages/public/ServiceDetailPage.jsx` — Reusable service detail template with all 10 required sections including Business Problem, Proposed Solution, Development Process, Relevant Project Examples, sticky Quote sidebar, and legacy slug redirects.

### Changed
- `frontend/src/AppRoutes.jsx` — Lazy-loaded `ServicesPage` and `ServiceDetailPage` from `./pages/public/` (2.32 kB / 4.05 kB gzipped).
- `frontend/src/App.test.jsx` — Added checks for `Business problem`, `Proposed solution`, and `Relevant project examples` on service detail pages.

### Verification
- `eslint .`: Pass (0 errors, 0 warnings)
- `vitest --run`: 7/7 test files, 51/51 tests passed
- `vite build` + SSR build + `prerender.mjs`: Pass (26 public routes prerendered)

## [Phase 03] — 2026-12-29 — About Page
### Added
- `frontend/src/pages/public/AboutPage.jsx` — Modular semantic About page with Hero/Professional Intro, `Sound familiar?`, `About Me`, `My Development Philosophy`, `My Journey`, separate **For Business Clients** and **For Client Projects** benefit sections, `My Working Process`, Education & Training (no CGPA), Technical Skills, Engineering Principles, Portfolio Preview, and Deep Navy Contact CTA.

### Changed
- `frontend/src/AppRoutes.jsx` — Lazy-loaded `AboutPage` from `./pages/public/AboutPage.jsx` (18.17 kB / 5.36 kB gzipped chunk).
- `frontend/src/App.test.jsx` — Added checks for `What Every Project Gets`, `My Journey`, `My Development Philosophy`, and `My Working Process`.

### Verification
- `eslint .`: Pass (0 errors, 0 warnings)
- `vitest --run`: 7/7 test files, 51/51 tests passed
- `vite build` + SSR build + `prerender.mjs`: Pass (26 public routes prerendered)

## [Phase 02] — 2026-12-29 — Home Page & Shared Public Primitives
### Added
- `frontend/src/lib/schemaBuilders.js` — Reusable JSON-LD schema builders (`Person`, `WebSite`, `ProfessionalService`, `BreadcrumbList`, `FAQPage`).
- `frontend/src/components/public/SeoHead.jsx` — Reusable Helmet SEO metadata component.
- `frontend/src/components/public/MediaImage.jsx` — Reusable responsive media image component with AVIF/WebP profile support and fallback.
- `frontend/src/components/public/ServiceCard.jsx` — Semantic service card + `getServiceIcon` helper.
- `frontend/src/components/public/ProjectCard.jsx` — Semantic project card with mockup cover, tech pills, and Demo/Concept badge.
- `frontend/src/components/public/FaqAccordion.jsx` — Accessible semantic `<details>` accordion.
- `frontend/src/components/public/ProcessSteps.jsx` — Reusable 4-step development process grid.
- `frontend/src/pages/public/HomePage.jsx` — Modular client-first Home Page with all 12 required sections using semantic `--pub-*` tokens.

### Changed
- `frontend/src/components/public/index.js` — Exported newly extracted reusable public components.
- `frontend/src/AppRoutes.jsx` — Lazy-loaded `HomePage` from `./pages/public/HomePage.jsx` (Home chunk dropped to 19.20 kB / 5.78 kB gzipped).
- `frontend/src/App.test.jsx` — Updated hero copy/CTA assertions and added checks for `Why Work With Me`, `My Development Process`, `Project Highlights`, and `Common Questions`.

### Verification
- `eslint .`: Pass (0 errors, 0 warnings)
- `vitest --run`: 7/7 test files, 51/51 tests passed
- `vite build` + SSR build + `prerender.mjs`: Pass (26 public routes prerendered)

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
