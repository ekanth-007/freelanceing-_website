# TESTING_REPORT.md

**Date:** 2026-12-28  
**Strategy:** P0 (Portfolio & Pricing) → P1 (Contact, About, Services, Client Trust, CRM Export) → P2 (Dark Mode Polish, SEO, Accessibility, Automated Testing, Build Verification).

---

## 1. Automated Test Results

### Backend (`cd backend && npm test`)
- **Result:** **8 passed, 0 failed, 6 skipped** (skipped: local MongoDB integration tests because MongoDB is not running on `127.0.0.1:27017`).
- Passed checks:
  - `GET /api/v1/health` → `200 ok`.
  - `GET /api/v1/public/inquiries/config` → `200`.
  - Unauthenticated `/api/v1/admin/services` **and** `/api/v1/admin/leads/export` → `401 UNAUTHORIZED`.
  - Unknown `/api/*` → JSON `404`.
  - Disallowed CORS origin → `403 CORS_FORBIDDEN`.
  - Email & slug validators (disposable/fake domains blocked).
  - `pickAllowedFields()` strips protected fields & Mongo operators.
  - Magic-byte file signature validation rejects spoofed uploads.

### Frontend (`cd frontend && npx vitest run`)
- **Result:** **7/7 test files, 49/49 tests passed** (`App.test.jsx`: 12/12, `AnalyticsDashboardPage`: 9, `AdminLayout`: 5, `LoginPage`: 3, `AdminHomePage`: 3, `ui`: 16, `sanitizeHtml`: 1).
- Key verified flows:
  - Home hero, CTAs, Experience (`Accure Softech Pvt Ltd`), `"View All Skills"` expansion (`Spring Security`, `Redux`), single `MySQL` label in `My Skills`, no duplicate mobile tech strip.
  - About page verified Experience, Education, Training, Technical Skills, Engineering Principles, resume download, LinkedIn & WhatsApp URLs.
  - Services page (4 primary + 7 specialized covering all 9+ requested capabilities), structured detail sections, legacy redirects, unknown slug 404.
  - Portfolio search, category filter pills, `Demo / Concept` badges, accurate meta description.
  - Pricing packages, comparison table, INR/USD toggle, `"Request USD quote"` link, `Maintenance & Technical Support` quotation-based band.
  - Dedicated `/resume` page (`Accure Softech Pvt Ltd`, `B.E. Information Technology`, `SEED Infotech, Pune`, `/resume.pdf`).
  - 5-step Quote wizard (`Client Details` → `Project Details` → `Budget & Timeline` → `Attachments` → `Review & Submit`) with per-step validation and accessible progress bar.
  - Contact form submission, disposable email blocking, LinkedIn/WhatsApp/Email cards.
  - Privacy page accurate disclosures without duplication.

### Lint (`cd frontend && npm run lint`)
- **Result:** **0 errors, 0 warnings.**

### Production Build & SSR Prerender (`cd frontend && npm run build`)
- **Client build:** succeeded (`3149 modules`, `4.89s`).
- **SSR build:** succeeded (`55 modules`, `172ms`).
- **Prerender:** **26 public routes** prerendered into `frontend/dist/` with `dataUpdatedAt: 0` stale-while-revalidate query cache and `sitemap.xml` (**25 URLs**).

---

## 2. Not Run / Blocked by Environment

- **`npm audit --omit=dev`:** Blocked in sandbox because outbound DNS (`registry.npmjs.org`) is disabled in standard sandbox mode.
- **Local MongoDB integration tests (6 tests):** Skipped because MongoDB is not running on `127.0.0.1:27017`.
- **Live Browser 360px Visual + Lighthouse Numeric Scores:** Not measured with a headless browser/Lighthouse binary in this turn, so numeric Lighthouse scores are not claimed.
- **Production Form Submission:** Not sent to live MongoDB Atlas to avoid creating fake leads.
