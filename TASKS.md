# TASKS.md — Single Source of Truth (Freelancer Website 2.0)

Status legend: `[ ]` Pending · `[~]` In Progress · `[x]` Completed · `[!]` Blocked

---

## STAGE A — Complete Existing Website Audit
- [x] Inspect repository structure, dependencies, routes, layouts, components, styles, assets, APIs, env hygiene, SEO, Vercel config, and tests
- [x] Verify baseline: frontend lint (pass), frontend tests (51/51 pass), frontend build + SSR prerender (26 routes pass), backend smoke tests (8/8 pass, 6 skipped due to no local MongoDB)
- [x] Create `PROJECT_AUDIT.md`
- [x] Create `UPGRADE_PLAN.md`
- [x] Create `ARCHITECTURE.md`
- [x] Create `DESIGN_SYSTEM.md`
- [x] Create `TASKS.md`
- [x] Create `KNOWN_ISSUES.md`
- [x] **GATE:** User approved Phase 01 (2026-12-29)

---

## STAGE B — Phase-Wise Implementation

### Phase 01 — Global Layout & Design System
- [x] Replace public site Console/amber theme tokens with semantic Deep Navy / Professional Blue / White / Light Gray / Subtle Cyan (`--pub-*`) tokens (clearly marked Phase 02–08 transition bridge kept temporarily for unmigrated `PublicPages.jsx` dark mode)
- [x] Remove amber rings/icons from `ThemeToggle.jsx` and unused grayscale duotone `[data-slot]` rules from `base.css`
- [x] Fix SSR/client theme default mismatch (`light` default) and dynamically sync `<meta name="theme-color">`
- [x] Extract `PublicHeader`, `PublicFooter`, `FloatingWhatsApp`, `SocialIcons`, `Badge`, `Breadcrumbs`, `PageHeading`, `StateViews`, and upgrade `Button`, `Card`, `SectionHeading`
- [x] Upgrade `PublicNotFoundPage` (404) and `RouteFallback` loading state to semantic `--pub-*` tokens
- [x] **GATE:** User approved Phase 02 (2026-12-29)

### Phase 02 — Home Page
- [x] Extract shared building blocks (`SeoHead`, `schemaBuilders`, `MediaImage`, `ServiceCard`, `ProjectCard`, `FaqAccordion`, `ProcessSteps`)
- [x] Split modular semantic `frontend/src/pages/public/HomePage.jsx` (5.78 kB gzipped chunk vs 29.41 kB monolithic `PublicPages`)
- [x] Implement all 12 Phase 02 sections (Hero, Introduction, CTAs, Services Overview, Featured Portfolio, Why Work With Me, Development Process, Project Highlights, Technologies & Skills, Genuine Testimonials guard, FAQ with `FAQPage` JSON-LD, Deep Navy Contact CTA)
- [x] Align hero heading (`"Building Digital Solutions That Help Your Business Grow."`) and CTAs (`Start a Project`, `View My Work`, `WhatsApp me`)
- [x] Wire lazy route in `AppRoutes.jsx` and update/expand `App.test.jsx`
- [x] **GATE:** User approved Phase 03 (2026-12-29)

### Phase 03 — About Page
- [x] Split modular semantic `frontend/src/pages/public/AboutPage.jsx` (5.36 kB gzipped chunk)
- [x] Add `My Journey`, `My Development Philosophy`, `My Working Process`, and breadcrumbs
- [x] Add two distinct benefit sections: **For Business Clients** and **For Client Projects** (zero marketplace language)
- [x] Keep verified education/training only (CGPA kept off client-facing About page)
- [x] **GATE:** User approved Phase 04 (2026-12-29)

### Phase 04 — Services Module
- [x] Split modular semantic `frontend/src/pages/public/ServicesPage.jsx` (2.32 kB gzipped) and `ServiceDetailPage.jsx` (4.05 kB gzipped)
- [x] Add `frontend/src/lib/serviceContent.js` mapping real Business Problem, Proposed Solution, and Relevant Project Examples for all 6 visible services
- [x] Complete all 10 Phase 04 detail sections (Overview, Business Problem, Proposed Solution, Features, Tech Stack, Development Process, Deliverables, Relevant Project Examples, FAQ with `FAQPage` JSON-LD, Sticky Request a Quote CTA)
- [x] Verify legacy slug redirects (`/services/backend-and-apis` → `/services/backend-api-and-existing-project-help`) remain intact
- [x] **GATE:** User approved Phase 05 (2026-12-29)

### Phase 05 — Portfolio Module
- [x] Split modular semantic `frontend/src/pages/public/PortfolioPage.jsx` (2.47 kB gzipped chunk)
- [x] Add `frontend/src/lib/projectMeta.js` standardizing accurate status badges (`Completed Project`, `Personal Project`, `Demo Project`, `Concept Project`) across `ProjectCard` and Portfolio page
- [x] Add category filters, status filters, live search, result count, clear-filters reset, and empty/error states
- [!] Replace placeholder concept mockups in `frontend/public/projects/` with real screenshots (awaiting owner assets)
- [x] **GATE:** User approved Phase 06 (2026-12-29)

### Phase 06 — Case Studies
- [x] Split modular semantic `frontend/src/pages/public/PortfolioDetailPage.jsx` (3.74 kB gzipped chunk)
- [x] Add `splitTechnologiesByLayer()` in `projectMeta.js` to group verified technologies into Frontend / Backend / Database
- [x] Render all 15 structured case study sections (Overview, Objective, Problem, Solution, Features, Frontend, Backend, Database, Architecture, Screenshots, Challenges, Implementation Details, Demo Link, Related Projects, Contact CTA) with honest pending notices where owner data is absent
- [!] Populate missing verified details for sparse projects (`PDF-to-Word`, `Physiotherapy`, `Sacred & Spiritual E-commerce`) and upload authentic screenshots (awaiting owner input)
- [x] **GATE:** User approved Phase 07 (2026-12-29)

### Phase 07 — Pricing Module
- [x] Split modular semantic `frontend/src/components/public/PricingCard.jsx` and `frontend/src/pages/public/PricingPage.jsx` (2.97 kB gzipped)
- [x] Preserve `₹8,000`, `₹25,000`, `₹50,000` starting prices with INR/USD toggle and custom quote CTA
- [x] Remove unapproved fixed `est.` delivery times / payment splits from `publicData.js` and `seed.js`; display honest scope-dependent timeline wording (`"Based on scope"` / `"Timeline and payment terms are confirmed in your quote."`)
- [x] Add explicit **Revision policy** and **Support & handover policy** sections (no unlimited promises)
- [x] **GATE:** User approved Phase 08 (2026-12-29)

### Phase 08 — Contact & Lead Generation
- [x] Extract `emailValidation.js`, `FormField.jsx`, `TurnstileWidget.jsx`, `InquiryForm.jsx`, `ContactPage.jsx` (1.26 kB gzipped), and `QuotePage.jsx` (0.96 kB gzipped)
- [x] Add optional `Project Type`, `Budget Range`, `Expected Timeline` and required **Privacy Consent** checkbox to Contact form (and required Privacy Consent to Quote Step 5)
- [x] Persist optional `projectType`, `budgetRange`, `expectedTimeline`, `privacyConsent` safely in `backend/src/models/Inquiry.js` and `backend/src/routes/publicRoutes.js`
- [!] Configure outbound email delivery (awaiting owner provider & Vercel env secrets — NOT claimed operational)
- [!] Resolve Vercel serverless persistent attachment storage (awaiting owner decision on cloud object storage vs disabling disk uploads on serverless)
- [x] **GATE:** User approved Phase 09 (2026-12-29)

### Phase 09 — Trust & Legal
- [x] Split modular semantic `frontend/src/pages/public/PrivacyPage.jsx` (1.75 kB gzipped) and create `TermsPage.jsx` (1.60 kB gzipped) at `/terms`
- [x] Add `/terms` to `AppRoutes.jsx`, `PublicFooter.jsx`, `InquiryForm.jsx` consent sentence, `prerender.mjs`, and `sitemap.xml` (27 routes prerendered)
- [x] Keep honest legal review disclaimer on `/terms` (no unapproved legal guarantees)
- [!] Enable `SHOW_REVIEWS` only once genuine owner-verified testimonials are provided
- [x] **GATE:** User approved Phase 10 (2026-12-29)

### Phase 10 — SEO
- [x] Verify unique titles, descriptions, canonicals, OG/Twitter tags, `author`, `geo.region`/`geo.placename` local Pune meta, and JSON-LD (`Person`, `WebSite`, `ProfessionalService` with `serviceType`, `BreadcrumbList`, `FAQPage`, `SoftwareApplication`)
- [x] Align `frontend/public/llms.txt` and dynamic `sitemap.xml` generation (`prerender.mjs`) to the 6 canonical services + `/terms` (verified against `dist/sitemap.xml`)
- [x] Verify natural keyword alignment (`Freelance Java Developer Pune`, `Freelance React Developer Pune`, `Website Development Services`, `Admin Panel Development`, `Spring Boot REST APIs`) — zero ranking guarantees claimed
- [!] Update canonical URL/email only if owner provides corrected owned addresses
- [x] **GATE:** User approved Phase 11 (2026-12-29)

### Phase 11 — Performance
- [x] Add `Cache-Control` headers (`max-age=604800, stale-while-revalidate=86400`) for `/projects/(.*)` in `vercel.json` and `frontend/vercel.json`
- [x] Remove legacy `backend/src/main/resources/static` block from `frontend/scripts/prerender.mjs`
- [x] Add explicit `width`/`height` attributes to hero portrait, About portrait, project card covers, and case study hero cover to reduce CLS
- [x] Sync `mockWebsiteSettings` SEO metadata in `publicData.js` and record exact chunk & public asset sizes (flagging 3 placeholder `.jpg` mockups at ~410–446 KB each for WebP compression when replaced with real screenshots)
- [x] **GATE:** User approved Phase 12 (2026-12-29)

### Phase 12 — Accessibility & Security
- [x] Verify `<main>` landmarks, single `<h1>` per page, zero `<div/span/article onClick>` handlers, image `alt` coverage, and `rel="noopener noreferrer"` on every `target="_blank"` link across the entire codebase
- [x] Strengthen `privacyConsent` checkbox screen-reader wiring (`id`, `aria-describedby`, `focus-visible` outline) in `InquiryForm.jsx`
- [x] Verify all 5 `dangerouslySetInnerHTML` sinks use `sanitizeHtml()`, zero secrets in source, and zero tracked `.env`/`.pem`/`.key`/`uploads/*` files
- [x] Verify CSP headers in `vercel.json` + backend smoke security tests (8/8 pass: 401 admin guard, 403 CORS guard, Mongo operator stripping, magic-byte file verification)
- [!] `npm audit --omit=dev` could not reach `registry.npmjs.org` in offline sandbox — run locally/in CI before production deploy
- [x] **GATE:** User approved Phase 13 preparation (2026-12-29)

### Phase 13 — Testing & Deployment
- [x] Verify all 27 prerendered public HTML routes, 4 admin shells, `404.html`, `sitemap.xml`, `robots.txt`, `llms.txt`, and `/projects/*` assets in `frontend/dist/`
- [x] Update `README.md`, `KNOWN_ISSUES.md`, `CHANGELOG.md`, and `TESTING_REPORT.md`
- [!] Run `npm audit --omit=dev` with internet access + live Vercel preview QA (`360px–1440px`, Lighthouse, live inquiry POST)
- [!] **GATE:** Waiting for explicit owner approval before running production deployment to Vercel (`vercel --prod` / Git deploy)

---

### Post-Phase Enhancement — AEO & GEO (Answer Engine & Generative Engine Optimization)
- [x] Create `frontend/public/llms-full.txt` with verified entity facts, 6 services, INR packages/policies, 4-step process, 5 projects with honest statuses, and direct FAQ Q&As
- [x] Update `frontend/public/robots.txt` to explicitly allow AI search/answer crawlers (`GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `ClaudeBot`, `Claude-Web`, `PerplexityBot`, `Google-Extended`, `Applebot-Extended`), disallow `CCBot`, and reference `llms.txt` / `llms-full.txt`
- [x] Update `frontend/public/llms.txt` and `frontend/index.html` (`<link rel="alternate" type="text/plain">` for `/llms.txt` and `/llms-full.txt`)
- [x] Upgrade `frontend/src/lib/schemaBuilders.js` with unified `@id` entity graph (`/#person`, `/#service`, `/#website`), `alumniOf`, `homeLocation`, `priceRange`, `hasOfferCatalog` (3 INR packages), `howToProcessSchema()` (`HowTo`), and `LAST_UPDATED_DATE = "2026-12-29"`
- [x] Expand `SERVICE_FAQS` in `siteConfig.js` and wire `HowTo` + `FAQPage` + visible freshness timestamps on `HomePage.jsx` and `ServicesPage.jsx`
- [x] Add structured **Quick Facts** (`<dl>`) entity summary on `AboutPage.jsx` and `PRICING_FAQS` (`FAQPage` JSON-LD + visible accordion + `Last updated`) on `PricingPage.jsx`
- [x] Update `App.test.jsx` with assertions for `"Who is Eknath Changade?"`, `"Quick Facts"`, and `"Pricing FAQ"` (51/51 tests pass, lint 0 warnings, 27 prerendered public routes verified in `dist/`)
