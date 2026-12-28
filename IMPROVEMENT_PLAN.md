# IMPROVEMENT_PLAN.md

Incremental improvement plan designed to preserve all existing APIs, database records, authentication, and tests while elevating the platform to a premium freelance business + recruiter-ready site.

---

## Guiding Constraints

1. Retain React 19 + Vite 8 + Express 5 + MongoDB/Mongoose 8 architecture.
2. Zero fabricated clients, testimonials, metrics, project links, certifications, or employment dates.
3. Preserve existing service slugs (`/services/business-website`, `/services/admin-panel-and-management-system`, `/services/booking-and-online-ordering`, `/services/backend-api-and-existing-project-help`) and legacy redirects.
4. Keep backend API changes 100% backwards-compatible (additive optional fields only).
5. Respect `prefers-reduced-motion`, WCAG 2.2 AA contrast, and 320px–1440px+ responsiveness.

---

## Planned Workstreams

### A. Design System & Dark/Light Theme (Phases 3–4)
- Extend public styling so both **Dark** (deep navy `#0b1120`, charcoal surfaces, white text, blue/purple accents) and **Light** (clean white, light neutral surfaces, dark navy ink, matching blue/purple accents) themes work seamlessly with persistent `localStorage` preference via `ThemeContext`.
- Add a clean theme toggle in the public header and mobile menu.
- Upgrade Homepage hero, CTAs (`Hire Me`, `View My Work`, `Download Resume`), categorized technical expertise, development services, featured projects, professional experience (`Accure Softech Pvt Ltd`), development process, why work with me, FAQs, and contact CTA.

### B. Profile, About & Dedicated Resume Page (Phases 5 & 10)
- Update verified profile defaults in `siteConfig.js`, `mock_data/publicData.js`, and `backend/src/seed/seed.js` with:
  - `Accure Softech Pvt Ltd` — `Software Engineer – Full Stack Java & DevOps` (`October 2025 – Present`)
  - `B.E. Information Technology, Anuradha Engineering College, Chikhli` (`May 2023`)
  - `Full Stack Java Developer – SEED Infotech, Pune`
  - Verified skills grouped into Backend, Frontend, Database, and Tools (`Spring Security`, `Redux`, `Maven`, `Postman` added).
- Add dedicated `/resume` route showing summary, skills by category, experience, education, training, verified projects, and downloadable PDF resume button. Link in navigation/footer and About page.

### C. Services & Pricing (Phase 6)
- Keep all 4 existing service slugs intact and expand the service catalog with structured detail content (benefits, technologies, deliverables, estimated timeline note, requirements, FAQs, Quote CTA) covering all requested capabilities.
- Upgrade Pricing page with package comparison table alongside cards, INR/USD toggle, and clear quotation-based wording where prices aren't configured.

### D. Portfolio Search, Filters & Case Studies (Phase 7)
- Add category filter pills and real-time search input on `/portfolio`.
- Show related projects on `/portfolio/:slug`.
- Keep honest `Demo / Concept` badges and never invent links or metrics.

### E. Multi-Step Quote Form & Conversion Tracking (Phases 8 & 14)
- Upgrade `QuotePage` form to a **5-step wizard** (`Client Details` → `Project Details` → `Budget & Timeline` → `Attachments` → `Review & Submit`) with per-step Zod validation, progress indicator, and keyboard accessibility.
- Extend backend `Inquiry` model & `quoteInquirySchema` additively with optional `projectTitle`, `requiredFeatures`, `budgetRange`, and `expectedStartDate`.
- Add conversion event tracking helper (`frontend/src/lib/trackEvent.js`) wired to resume downloads, WhatsApp clicks, email clicks, Hire Me/Quote CTAs, contact submissions, and quote requests (privacy-safe, skips `/admin`).
- Extend backend `/public/analytics/track` with optional `eventType` (default `"PAGE_VIEW"`) validated against an allowlist.

### F. SEO, Security & Quality (Phases 12–17)
- Fix canonical, `og:url`, `og:image`, `twitter:image`, `sitemap.xml`, `robots.txt`, `llms.txt` to `https://freelanceing-website.vercel.app`.
- Add `ProfessionalService` JSON-LD alongside `Person`, `WebSite`, `Service`, and `BreadcrumbList` schemas.
- Prerender all static routes, all service detail routes, all portfolio detail routes, and `/resume`.
- Verify backend tests, frontend Vitest tests, ESLint, and full SSR prerender production build.
