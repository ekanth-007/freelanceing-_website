# PROJECT_AUDIT.md — Stage A Complete Existing Website Audit

**Project:** Eknath Changade — Personal Freelancer Portfolio & Business Website (Upgrade 2.0)  
**Existing Live URL:** https://freelanceing-website.vercel.app/  
**Audit Date:** 2026-12-29  
**Audit Scope:** Full repository (`frontend/`, `backend/`, `vercel.json`, static assets, configs, tests, and current uncommitted working tree).  
**Code Changes Made in Stage A:** None (audit and documentation only).

---

## 1. Executive Summary

This repository is a working **full-stack MERN platform** (not a marketplace, not Spring Boot):
- **Frontend (`frontend/`):** React 19.3.1, Vite 8.3.8, React Router 7.18.5, Tailwind CSS 4.3.5, TanStack Query 5.107.1, React Hook Form 7.92.0 + Zod 4.6.7, Framer Motion 14.14.0, Recharts 3.10.1, Lucide React 1.72.0, Vitest 5.1.0 + Testing Library.
- **Backend (`backend/`):** Node.js >=20 (local v24.14.1), Express 5.1.0, MongoDB + Mongoose 8.13.2, JWT (`jsonwebtoken`), `bcryptjs`, `cookie-parser`, `cors`, `helmet`, `express-rate-limit`, `multer`, `zod`.
- **Deployment:** Vercel multi-service (`vercel.json` at repo root defining `backend` serverless Express + `frontend` Vite SSR-prerendered dist).

The core platform, auth, security controls, SSR prerendering, SEO meta tags, and existing Admin/CRM are solid and **must be retained**. However, our audit identified **structural, design-system, UX, content-contract, serverless-storage, and compliance gaps** that prevent the site from meeting the **Freelancer Website 2.0** specification.

### Current Working Tree State (Pre-Stage A Uncommitted Edits)
From earlier turns in this session, the working tree currently contains uncommitted edits:
- `frontend/src/lib/siteConfig.js` — `Resume` removed from `BASE_NAV_ITEMS`, CGPA separated to `resumeDescription`, freelance tagline unified.
- `frontend/src/components/PublicLayout.jsx` — `Resume` link moved to Footer Explore column.
- `frontend/src/pages/PublicPages.jsx` — HomePage reordered (`Services → Projects → Workflow/FAQ → About/Skills`), hero outcome tiles added, ServicesPage narrowed to 4+2, demo preview caption added.
- `frontend/src/mock_data/publicData.js` & `backend/src/seed/seed.js` — `coverMediaId` pointing to `/projects/*`, `timeline`/`paymentTerms` added (must be reviewed against Master Prompt Rule: *do not invent fixed delivery times*), CGPA removed from public education description.
- `frontend/public/projects/*` — 3 generated UI concept mockups (`.jpg`) + 2 SVG UI previews (`.svg`).
- `frontend/public/sitemap.xml`, `frontend/index.html`, `frontend/src/App.test.jsx`.

---

## 2. Technology Stack & Inventory

| Layer | Verified Implementation | Location |
| --- | --- | --- |
| Frontend Framework | React 19.3.1 + Vite 8.3.8 | `frontend/package.json` |
| Styling | Tailwind CSS 4.3.5 + CSS custom properties | `frontend/src/styles.css`, `tokens.css`, `base.css` |
| Routing | React Router 7.18.5 (`React.lazy` code splitting) | `frontend/src/AppRoutes.jsx` |
| Data Fetching | Axios 1.21.1 + TanStack Query 5.107.1 | `frontend/src/lib/api.js`, `frontend/src/App.jsx` |
| Forms & Validation | React Hook Form 7.92.0 + Zod 4.6.7 | `frontend/src/pages/PublicPages.jsx` |
| SSR Prerendering | `vite build --ssr` + custom script (26 routes) | `frontend/src/entry-server.jsx`, `frontend/scripts/prerender.mjs` |
| Backend API | Express 5.1.0 + Mongoose 8.13.2 | `backend/src/app.js`, `backend/src/routes/*` |
| Auth & Security | JWT + rotating HttpOnly refresh cookie + Helmet + CORS + RateLimit + Magic-byte upload check | `backend/src/middleware/*`, `backend/src/routes/authRoutes.js` |
| Analytics & Spam | First-party `/api/v1/public/analytics/track` + GTM (`GTM-TTWXJKXL`) + optional Cloudflare Turnstile | `frontend/public/gtm.js`, `backend/src/routes/publicRoutes.js` |
| Testing | Vitest + Testing Library (51 tests, 7 files) + Node test runner (14 tests: 8 pass, 6 MongoDB-skipped) | `frontend/src/*.test.jsx`, `backend/tests/*.test.js` |
| Env Hygiene | `backend/.env` & `frontend/.env` are NOT tracked in git (`.gitignore` covers `.env*`) | Verified via `git ls-files` |

---

## 3. Existing Public Routes

- `/` (Home), `/about`, `/services`, `/services/:slug` (+ 3 legacy redirects), `/portfolio`, `/portfolio/:slug`, `/pricing`, `/resume`, `/blog`, `/blog/category/:slug`, `/blog/:slug`, `/contact`, `/quote`, `/privacy`, `*` (404).
- **Missing:** `/terms` (Terms & Conditions page required by Phase 09).
- **Existing Protected Admin Routes (`/admin/*`):** Retained untouched per Master Prompt (*do not build unnecessary new admin dashboards or delete working features*).

---

## 4. Detailed Audit Findings

| ID | Area | Problem | Current Behavior | Expected Behavior | Priority | Recommended Solution | Dependencies | Testing Requirement |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A-01 | Architecture / Maintainability | Monolithic `PublicPages.jsx` | 4,628 lines (202 KB) holds all public pages, cards, schemas, forms, and SEO helpers in one file | Modular page files and reusable components under `src/pages/public/` and `src/components/public/` | High | Split into focused modules without altering URLs or behavior | None | Full route & Vitest regression |
| A-02 | Design System | Mixed/conflicting color systems & `!important` dark-mode overrides | `tokens.css` uses Console dark/amber, `Button.jsx`/`Card.jsx` use pure black/white, `ThemeToggle.jsx` uses amber rings, `styles.css` has ~250 lines of `!important` dark-mode overrides painting black/white utilities into Navy/Blue/Purple | Unified **Deep Navy / Professional Blue / White / Light Gray / Subtle Cyan** design token system across all public pages and components | High | Refactor tokens & public primitives (`Button`, `Card`, `Badge`, `SectionHeading`, `Breadcrumb`, `FormField`) to consume semantic tokens with zero `!important` hacks | Phase 01 | Light/Dark contrast & visual check across 360px–1440px |
| A-03 | Theme Initialization | SSR/client theme default mismatch | `ThemeContext.jsx` defaults to `dark` in SSR and shares storage key `freelance_admin_theme`, while `index.html` sets `theme-color="#ffffff"` | Consistent default theme, separate public storage key or aligned `theme-color` meta sync | Medium | Default public site safely with matching `theme-color` update on toggle and no FOUC | Phase 01 | SSR prerender + theme toggle test |
| A-04 | Serverless Uploads | Ephemeral local disk storage on Vercel | `backend/src/middleware/upload.js` saves attachments to local `env.uploadDir` (`uploads/`), which is read-only/ephemeral on Vercel Functions (`backend/src/vercel.js`) | Reliable persistent attachment handling or explicit graceful handling until object storage (e.g., S3/R2/Vercel Blob) is approved | High | Document gap; recommend minimal object storage or disable/gracefully explain attachments on serverless until credentials are approved | Owner decision | Upload & quote submission test on Vercel preview |
| A-05 | Contact Form | Missing fields & consent checkbox | `/contact` has only Name, Email, Phone, Company, Message. Neither `/contact` nor `/quote` has a required **Privacy Consent** checkbox | `/contact` includes optional Project Type, Budget Range, Expected Timeline + required Privacy Consent checkbox (matching `/privacy` & `/terms`) | High | Add fields & consent validation on client (`Zod`) and server (`publicRoutes.js`) with backward compatibility | Phase 08 | Client/server validation & submit test |
| A-06 | Outbound Email Delivery | No email notification provider configured | Inquiries persist in MongoDB + SSE admin notification only; owner gets no email alert | Verified delivery to owner inbox or documented minimal integration | High | Request owner approval before adding Resend/SMTP env secrets; never place keys in frontend | Owner credentials | Live submission + delivery test |
| A-07 | Legal / Trust | Missing Terms & Conditions page | Only `/privacy` exists; no `/terms` route or footer link | `/terms` page covering engagement scope, revisions, payment terms, IP ownership, support limits, and liability — approved by owner before finalizing | High | Add `/terms` route, prerender entry, sitemap entry, and footer link (draft clearly marked pending owner legal approval) | Phase 09 | Route, prerender & link test |
| A-08 | Portfolio Assets | Concept mockup images contain invented brand/metric text | 3 generated `.jpg` mockups in `frontend/public/projects/` show fictional names/stats (`RecruitFlow / 1,420`, `MedCare / 1,482`, `sacredritual.co`) | Real screenshots of live/local apps, or neutral brand-free placeholders pending owner screenshots | High | Flag to owner to replace with authentic screenshots; keep honest caption visible until replaced | Owner assets | Visual inspection & alt-text check |
| A-09 | Case Study Data Completeness | Missing verified structured fields on 5 projects | `pdf-to-word-converter`, `physiotherapy-website-application`, and `sacred-spiritual-ecommerce-platform` lack `problem`, `solution`, `features`, `technologies`, `completedAt`, `architecture`, `challenges` | All 15 sections rendered cleanly, showing honest pending notices where owner hasn't provided verified details | Medium | Add clean structured slots (Frontend, Backend, Database, Architecture, Implementation Details, Challenges) without fabricating data | Owner data | Detail page render & empty-field test |
| A-10 | Services Detail Structure | Missing structured sections & cross-links | Service detail pages lack `Business Problem`, `Proposed Solution`, `Development Process` steps, and `Relevant Project Examples` linking to matching portfolio case studies | Reusable service template with all 10 Phase 04 sections | Medium | Build reusable `ServiceDetailTemplate` and map existing projects to relevant services | Phase 04 | All 6 service routes & cross-link tests |
| A-11 | About Page Sections | Missing dual benefit blocks & philosophy sections | Current `/about` has Hero, 3 problem cards, 4 reasons, short story, projects, education/training/skills, principles | Includes `FOR BUSINESS CLIENTS`, `FOR CLIENT PROJECTS`, `My Journey`, `My Development Philosophy`, `My Working Process` (no marketplace language) | Medium | Upgrade `AboutPage` using reusable cards & verified facts only | Phase 03 | Route & content assertion tests |
| A-12 | Pricing Honesty Rule | Unapproved `est.` delivery times in uncommitted edits | Earlier uncommitted turn added `"7–10 days (est.)"`, `"3–4 weeks (est.)"`, `"4–6 weeks (est.)"` and payment splits without owner sign-off | Master Prompt Rule: *"Do not invent fixed delivery times."* Show `"Depends on scope (confirmed in quote)"` unless owner explicitly approves estimates | High | Confirm exact timelines & payment terms with owner before Phase 07 commit | Owner confirmation | Pricing card & INR/USD toggle test |
| A-13 | Home Page Copy Alignment | Hero headline differs from Phase 02 direction | Current Hero: *"Websites and web apps that make your business easier to run."* + CTAs `Get a free quote` / `View My Work` | Master Prompt direction: *"Building Digital Solutions That Help Your Business Grow."* + CTAs `Start a Project` / `View My Work` (preserve existing tone or align upon approval) | Low | Align in Phase 02 after user approval | Phase 02 approval | Home test assertions |
| A-14 | Vercel Config & Caching | Conflicting `frontend/vercel.json` & missing `/projects/*` cache header | Root `vercel.json` uses multi-service `frontend`+`backend`; `frontend/vercel.json` lacks `/api/*` rewrite. Neither caches `/projects/(.*)` | Single clear deployment config with `Cache-Control` for `/projects/*` | Medium | Add `/projects/(.*)` cache rule in `vercel.json` and document canonical root deployment (avoid deleting `frontend/vercel.json` without approval) | Phase 11/13 | Header verification on preview deploy |
| A-15 | Legacy Java Artifact | `prerender.mjs` references Spring Boot static path | `backend/src/main/resources/static` copy block left over from old Java backend | Clean Node/Express prerender script without dead Java path | Low | Clean up in Phase 11 | None | `npm run build` verification |
| A-16 | Duplicated Validation Logic | Disposable email domain list copied into frontend | `PublicPages.jsx` duplicates `DISPOSABLE_EMAIL_DOMAINS` & `FAKE_EMAIL_DOMAINS` from `backend/src/utils/validators.js` | Clearly separated shared config module (or documented frontend subset) since Vercel builds `frontend/` standalone | Low | Extract to `frontend/src/lib/emailValidation.js` during Phase 01/08 modularization | Phase 08 | Contact form disposable email test |
| A-17 | Contact Email & Domain Typos | Spelling typos in live email & URL | `freelacingeknath2000@gmail.com` (`freelacing`) and `freelanceing-website.vercel.app` (`freelanceing`) | Confirm whether these are intentional permanent accounts/URLs or should be migrated with 301 redirects | Medium | **Do NOT auto-change** — wait for owner confirmation of real owned inbox/domain | Owner confirmation | SEO canonical, sitemap & form test |
| A-18 | Stale Binary Resume PDF | `frontend/public/resume.pdf` text outdated | Per prior audit, PDF contains old URL (`websiteown-frontend.vercel.app`) and job-seeker wording | Owner-supplied updated PDF matching current URL & contact email | Medium | Flag for owner replacement; do not fabricate binary PDF | Owner asset | HTTP 200 & link check |
| A-19 | Unused/CSS Artifact | `base.css` grayscale duotone `[data-slot]` rules | Leftover Console theme CSS (`filter: grayscale(1)`, `mix-blend-mode: multiply`) | Clean base CSS without dead theme artifacts | Low | Clean up in Phase 01 | Phase 01 | Visual check |
| A-20 | SEO & Local Indexing | Missing `robots`/meta check on `/terms` & minor keyword alignment | `sitemap.xml` lacks `/terms`; `index.html` static fallback title should stay synced; `AppRoutes` prerender list must include `/terms` | Complete SEO meta, OG, canonical, JSON-LD, sitemap, and `llms.txt` coverage | Medium | Update in Phase 09–10 | Phase 09 | Build sitemap + HTML head check |
| A-21 | Documentation Sprawl | Duplicate historical markdown docs | Repo has older `EXISTING_ARCHITECTURE.md`, `IMPLEMENTATION_TRACKER.md`, `IMPROVEMENT_PLAN.md`, `TESTING_REPORT.md` alongside new Master Prompt docs | Clear single source of truth (`TASKS.md` + Stage A/B docs) | Low | Keep old docs read-only or archive only with owner approval | Owner preference | Manual review |

---

## 5. Verification Baseline (Current State)
- **Frontend Lint (`npm run lint`):** Pass (0 errors, 0 warnings) as of 2026-12-29.
- **Frontend Tests (`npm test -- --run`):** 7/7 test files, 51/51 tests passing.
- **Frontend Build + SSR Prerender (`npm run build`):** Pass (26 public routes prerendered in fallback mode).
- **Backend Tests (`npm test`):** 8/8 smoke tests passing; 6/6 live MongoDB integration tests skipped (no local MongoDB running on `127.0.0.1:27017`).

---

## 6. Pending Owner Inputs Before / During Stage B
1. **Email & Domain:** Confirm whether to keep `freelacingeknath2000@gmail.com` and `freelanceing-website.vercel.app`, or supply corrected owned addresses.
2. **Real Project Screenshots:** Provide genuine screenshots for all 5 projects (especially live deployed sites) to replace concept mockups.
3. **Project Technical Details:** Confirm `problem`, `solution`, `features`, `architecture`, `challenges`, and exact statuses for the 3 sparse projects (`PDF-to-Word`, `Physiotherapy`, `Sacred & Spiritual E-commerce`).
4. **Pricing Timelines & Payment Terms:** Approve or remove the estimated timelines/payment splits currently sitting in uncommitted edits; provide USD amounts if desired.
5. **Outbound Email Provider:** Confirm whether to enable Resend/SMTP (and supply server-side Vercel env vars) or keep MongoDB + admin SSE notifications only.
6. **Persistent File Uploads:** Confirm whether to attach object storage (Vercel Blob / Cloudflare R2 / S3) for quote attachments on serverless Vercel, or make quote attachments optional/disabled in serverless prod.
7. **Terms & Conditions & Testimonials:** Confirm legal wording for `/terms` and supply any verified real client testimonials.
8. **Updated `resume.pdf`:** Replace `frontend/public/resume.pdf` with a current version.
