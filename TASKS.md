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
- [!] **GATE:** Waiting for explicit user approval to begin Phase 02 (Home Page)

### Phase 02 — Home Page
- [ ] Split `HomePage.jsx` out of monolithic `PublicPages.jsx`
- [ ] Verify/align all 12 sections (Hero, Intro, CTAs, Services, Featured Portfolio, Why Work With Me, Development Process, Tech & Skills, Project Highlights, Genuine Testimonials when available, FAQ, Contact CTA)
- [ ] Confirm hero headline & CTA copy choice with owner

### Phase 03 — About Page
- [ ] Split `AboutPage.jsx`
- [ ] Add `My Journey`, `My Development Philosophy`, `My Working Process`
- [ ] Add two distinct sections: **For Business Clients** and **For Client Projects** (zero marketplace language)
- [ ] Keep verified education/training only (CGPA kept off client-facing About page)

### Phase 04 — Services Module
- [ ] Split `ServicesPage.jsx`, `ServiceDetailPage.jsx`, and reusable `ServiceCard.jsx`
- [ ] Complete all 6 services with Overview, Business Problem, Proposed Solution, Key Features, Tech Stack, Development Process, Deliverables, Relevant Project Examples, FAQ, Request a Quote CTA
- [ ] Verify legacy slug redirects remain intact

### Phase 05 — Portfolio Module
- [ ] Split `PortfolioPage.jsx` and `ProjectCard.jsx`
- [ ] Standardize accurate status badges: `Completed Project`, `Personal Project`, `Demo Project`, `Concept Project`
- [ ] Verify search, category filtering, tech tags, and live demo links
- [!] Replace placeholder concept mockups in `frontend/public/projects/` with real screenshots (awaiting owner assets)

### Phase 06 — Case Studies
- [ ] Split `PortfolioDetailPage.jsx`
- [ ] Render all 15 structured case study sections (Overview, Objective, Problem, Solution, Features, Frontend, Backend, Database, Architecture, Screenshots, Challenges, Implementation Details, Demo Link, Related Projects, Contact CTA)
- [!] Populate missing verified details for 3 sparse projects (awaiting owner input)

### Phase 07 — Pricing Module
- [ ] Split `PricingPage.jsx` and `PricingCard.jsx`
- [ ] Preserve `₹8,000`, `₹25,000`, `₹50,000` starting prices
- [ ] Include deliverables, revision policy, support policy, comparison table, INR/USD toggle, scope-dependent notice
- [!] Confirm or remove uncommitted `est.` delivery timelines & payment splits (awaiting owner approval)

### Phase 08 — Contact & Lead Generation
- [ ] Extract `emailValidation.js`, `FormField.jsx`, `InquiryForm.jsx`, `TurnstileWidget.jsx`
- [ ] Add optional `Project Type`, `Budget Range`, `Expected Timeline` and required `Privacy Consent` checkbox to Contact form (and consent to Quote form)
- [ ] Mirror optional consent/fields safely in backend `publicRoutes.js` & `Inquiry` model
- [!] Configure outbound email delivery (awaiting owner provider & env secrets)
- [!] Resolve Vercel serverless persistent attachment storage (awaiting owner decision on object storage vs disabling disk uploads on serverless)

### Phase 09 — Trust & Legal
- [ ] Create `/terms` (Terms & Conditions draft, marked for owner review)
- [ ] Add `/terms` to routes, prerender script, sitemap, and footer
- [ ] Review `/privacy`, FAQ, engagement process, revision & support info
- [!] Enable `SHOW_REVIEWS` only once genuine owner-verified testimonials are provided

### Phase 10 — SEO
- [ ] Extract `SeoHead.jsx` & `schemaBuilders.js`
- [ ] Verify unique titles, descriptions, canonicals, OG/Twitter tags, JSON-LD (including `FAQPage` & `BreadcrumbList`), `sitemap.xml`, `robots.txt`, `llms.txt`
- [ ] Verify local SEO targeting (`Freelance Java Developer Pune`, `Freelance React Developer Pune`, etc.)
- [!] Update canonical URL/email only if owner provides corrected owned addresses

### Phase 11 — Performance
- [ ] Add `Cache-Control` headers for `/projects/(.*)` in `vercel.json`
- [ ] Remove legacy `backend/src/main/resources/static` block from `frontend/scripts/prerender.mjs`
- [ ] Audit bundle sizes, lazy loading, image dimensions, font loading, and CLS

### Phase 12 — Accessibility & Security
- [ ] Full keyboard navigation, focus-visible ring, ARIA labels, form error announcements, contrast check (light & dark)
- [ ] Verify external `rel="noopener noreferrer"`, CSP headers, input validation, zero leaked secrets, `npm audit` review

### Phase 13 — Testing & Deployment
- [ ] Expand Vitest & backend test coverage for new routes/fields
- [ ] Full responsive QA (`360px`, `768px`, `1024px`, `1280px`, `1440px`)
- [ ] Verify Vercel preview deployment (all routes, `/api/v1/health`, inquiry submission, headers, sitemap)
- [ ] Obtain owner production deployment approval → deploy → verify live → update `TEST_REPORT.md`, `CHANGELOG.md`, `DEPLOYMENT.md`, `README.md`
