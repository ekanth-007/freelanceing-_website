# UPGRADE_PLAN.md — Freelancer Website 2.0 Phase-Wise Plan

**Strategy:** Incremental upgrade preserving the existing React 19 + Vite 8 + Express 5 + MongoDB architecture, all public URLs, working CRM/admin backend, and SEO prerendering.  
**Workflow:** Execute **one phase at a time** after explicit user approval, verifying lint/tests/build and updating `TASKS.md` + `CHANGELOG.md` after every phase.

---

## Phase Overview

| Phase | Name | Primary Goal | Dependencies |
| --- | --- | --- | --- |
| 01 | Global Layout & Design System | Unified Deep Navy / Blue / White / Light Gray / Cyan tokens, modular UI primitives, clean Header/Mobile Nav/Footer/404, zero `!important` overrides | Stage A approval |
| 02 | Home Page | Align all 12 requested sections (Hero, Intro, CTAs, Services, Portfolio, Why Work With Me, Process, Skills, Highlights, Testimonials when verified, FAQ, Contact CTA) | Phase 01 |
| 03 | About Page | Add `My Journey`, `My Development Philosophy`, `My Working Process`, and two distinct sections: **For Business Clients** and **For Client Projects** | Phase 01 |
| 04 | Services Module | Modular reusable `ServiceCard` & `ServiceDetailTemplate` covering all 6 categories with Problem, Solution, Features, Stack, Process, Deliverables, Relevant Projects, FAQ, Quote CTA | Phase 01, 02 |
| 05 | Portfolio Module | Modular `ProjectCard` + Portfolio grid with accurate statuses (`Completed Project`, `Personal Project`, `Demo Project`, `Concept Project`), search, category filters, and tech tags | Phase 01 |
| 06 | Case Studies | Complete all 5 project detail templates with Frontend/Backend/Database/Architecture/Implementation/Challenges slots (honest pending notices for missing owner data) | Phase 05 + owner data |
| 07 | Pricing Module | Clean packages (`₹8,000`, `₹25,000`, `₹50,000`), deliverables, revision/support policy, scope-dependent timeline copy, comparison table, INR/USD toggle, custom quote CTA | Phase 01 + owner timeline sign-off |
| 08 | Contact & Lead Generation | Full Contact form (`Project Type`, `Budget Range`, `Expected Timeline`, required `Privacy Consent`), shared email validation module, verified server validation, duplicate/spam protection, serverless attachment handling | Phase 01 + owner email/storage decision |
| 09 | Trust & Legal | Add `/terms` (Terms & Conditions draft), polish `/privacy`, FAQ, engagement process, revision/support policy, and footer legal links | Phase 01 + owner review |
| 10 | SEO | Sync unique titles/descriptions, canonicals, OG/Twitter tags, structured data (`Person`, `ProfessionalService`, `Service`, `SoftwareApplication`, `BreadcrumbList`, `FAQPage`), `sitemap.xml`, `robots.txt`, `llms.txt` | Phases 02–09 |
| 11 | Performance | Cache headers for `/projects/*`, font-display optimization, image optimization/lazy loading, remove dead Java static path in `prerender.mjs`, CSS & chunk pruning | Phases 01–10 |
| 12 | Accessibility & Security | Semantic landmarks, keyboard/focus audit, contrast checks (WCAG AA) in light & dark modes, form label audit, external link `rel`, dependency & CSP review | Phases 01–11 |
| 13 | Testing & Deployment | Full route/nav/form/filter/responsive/a11y/SEO/build tests, preview deployment QA on Vercel, owner sign-off, production deploy, live verification, rollback doc | Phases 01–12 |

---

## Detailed File Structure Target (Modularization in Phase 01–08)

Instead of a 4,628-line `frontend/src/pages/PublicPages.jsx`, split cleanly while preserving all exports/routes:

```text
frontend/src/
├── components/
│   ├── layout/
│   │   ├── PublicLayout.jsx
│   │   ├── PublicHeader.jsx
│   │   ├── PublicFooter.jsx
│   │   └── FloatingWhatsApp.jsx
│   └── public/
│       ├── Button.jsx
│       ├── Card.jsx
│       ├── Badge.jsx
│       ├── Breadcrumbs.jsx
│       ├── SectionHeading.jsx
│       ├── PageHeading.jsx
│       ├── ServiceCard.jsx
│       ├── ProjectCard.jsx
│       ├── PricingCard.jsx
│       ├── FaqAccordion.jsx
│       ├── ProcessSteps.jsx
│       ├── FormField.jsx
│       ├── InquiryForm.jsx
│       ├── TurnstileWidget.jsx
│       ├── SeoHead.jsx
│       ├── ScrollReveal.jsx
│       ├── TechIcons.jsx
│       └── index.js
├── lib/
│   ├── api.js
│   ├── emailValidation.js      # extracted disposable/fake email check
│   ├── sanitizeHtml.js
│   ├── schemaBuilders.js       # JSON-LD builders extracted from PublicPages
│   ├── siteConfig.js
│   ├── trackEvent.js
│   └── usePageTracker.js
└── pages/
    └── public/
        ├── HomePage.jsx
        ├── AboutPage.jsx
        ├── ServicesPage.jsx
        ├── ServiceDetailPage.jsx
        ├── PortfolioPage.jsx
        ├── PortfolioDetailPage.jsx
        ├── PricingPage.jsx
        ├── ContactPage.jsx
        ├── QuotePage.jsx
        ├── ResumePage.jsx
        ├── BlogListingPage.jsx
        ├── BlogDetailPage.jsx
        ├── PrivacyPage.jsx
        ├── TermsPage.jsx       # new in Phase 09
        └── NotFoundPage.jsx
```

*(Admin files under `frontend/src/pages/` and `backend/src/` stay intact and untouched unless required for Phase 08 inquiry validation/storage or Phase 10/11 config updates.)*

---

## Risks & Dependencies

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Live DB drift from `seed.js` (`$setOnInsert`) | Updated copy/images/pricing won't appear on live DB automatically | Document exact `/admin` edits or optional idempotent migration script after owner review |
| Serverless file uploads on Vercel | Quote attachments may fail or disappear on disk | Decide object storage (R2/Blob/S3) vs optional attachment toggle in Phase 08 |
| No outbound email provider | Owner may miss inquiries unless checking `/admin` | Confirm Resend/SMTP secrets in Vercel before claiming email delivery |
| Splitting `PublicPages.jsx` breaks lazy imports/tests | Regression in SSR prerender or routes | Preserve exact route paths, run `npm run lint`, `npm test`, and `npm run build` immediately after refactor |
| Unconfirmed email/domain typos | Changing blindly breaks real emails/SEO | Never modify email/domain without owner confirmation |
| Fake/misleading concept mockups | Lowers trust when visitors open live demo URLs | Label honestly and prompt owner for real screenshots |

---

## Testing Strategy
- **Unit / Component:** Existing Vitest + Testing Library suite (expanded for `/terms`, Privacy Consent checkbox, Contact extra fields, Service cross-links, Case Study sections, Pricing toggle & scope disclaimer, a11y roles).
- **Backend API:** Node test runner smoke tests (`backend/tests/*.test.js`) + live MongoDB integration tests whenever Atlas/local URI is available.
- **Static & Build Verification:** `eslint .`, `vite build`, `vite build --ssr`, `prerender.mjs` verifying all prerendered HTML files and `sitemap.xml`.
- **Responsive & Browser QA:** Check `360px`, `768px`, `1024px`, `1280px`, `1440px` in both light and dark modes (zero horizontal overflow, legible contrast, working nav/drawer/forms/filters).
- **Deployment QA:** Vercel preview deployment smoke check (direct URL load on dynamic routes, `/api/v1/health`, contact submission, `sitemap.xml`, `robots.txt`, headers).

---

## Deployment Strategy
1. Keep root `vercel.json` as canonical multi-service deployment config (`frontend` + `backend`).
2. Add `Cache-Control` for `/projects/(.*)` in `vercel.json` (and mirror in `frontend/vercel.json` or clarify unused).
3. Verify all production environment variables (`MONGODB_URI`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `CORS_ORIGINS`, `PUBLIC_SITE_URL`, optional Turnstile keys, optional email provider keys).
4. Deploy preview → run full smoke test checklist → obtain explicit owner approval → promote/deploy production.
5. Verify production routes, submission flow, analytics, and record rollback commit hash in `DEPLOYMENT.md`.
