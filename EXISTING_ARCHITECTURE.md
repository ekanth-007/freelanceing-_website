# EXISTING_ARCHITECTURE.md

**System:** Full-stack Freelance Portfolio, CRM & Admin Platform  
**Deployment:** Vercel Multi-Service (`vercel.json` at repository root)

---

## 1. High-Level Topology

```mermaid
flowchart LR
  Browser["Browser (Public & Admin SPA)"] -->|"GET /* (SSR prerendered HTML + assets)"| Frontend["Vercel Frontend Service\nReact 19 + Vite 8 + Tailwind 4"]
  Browser -->|"/api/v1/*"| Backend["Vercel Backend Service\nExpress 5 (src/vercel.js)"]
  Backend --> Mongo["MongoDB Atlas\n(Mongoose 8)"]
  Backend --> Uploads["Upload Dir / /tmp on Vercel\n(Magic-byte verified files)"]
  Browser --> GTM["Google Tag Manager\n(GTM-TTWXJKXL)"]
```

---

## 2. Frontend Architecture (`frontend/`)

- **Entry & Hydration:**
  - `src/main.jsx` — hydrates prerendered HTML when `data-prerendered="true"` matches route.
  - `src/entry-server.jsx` — SSR entry used by `scripts/prerender.mjs`.
  - `src/App.jsx` — `HelmetProvider`, `QueryClientProvider`, `ThemeProvider`, `AuthProvider`, `ToastProvider`, `BrowserRouter`. Hydrates `<script id="public-query-cache">`.
  - `src/AppRoutes.jsx` — lazy-loaded routes for Public site (`/`, `/about`, `/services`, `/services/:slug`, `/portfolio`, `/portfolio/:slug`, `/pricing`, `/resume`, `/blog`, `/blog/category/:slug`, `/blog/:slug`, `/contact`, `/quote`, `/privacy`) and Protected Admin portal (`/admin/*`).
- **Styling & Theme:**
  - Tailwind CSS v4 (`@import "tailwindcss"`), `src/tokens.css`, `src/base.css`, `src/styles.css`.
  - `src/theme/ThemeContext.jsx` & `src/theme/ThemeToggle.jsx` — manages `light` / `dark` / `system` persisted in `localStorage` (`freelance_admin_theme`) and sets `data-theme` on `<html>`.
- **Shared Modules:**
  - `src/lib/siteConfig.js` — site constants, `resolveCanonicalSiteUrl()`, service catalog, process steps, FAQs, social URL resolvers, package formatters.
  - `src/lib/api.js` — Axios client with silent access-token refresh, error formatter, public media URL helper, and dev/offline mock fallback.
  - `src/lib/sanitizeHtml.js` — allowlist HTML sanitizer blocking stored XSS.
  - `src/lib/usePageTracker.js` — GTM `gtag` + first-party `/api/v1/public/analytics/track` tracker (skips `/admin`).
  - `src/mock_data/publicData.js` — verified local fallback data used in dev and prerender fallback.
- **Prerendering:**
  - `scripts/prerender.mjs` — fetches live public API (via `PRERENDER_API_URL`, `VITE_API_BASE_URL`, or `VERCEL_PROJECT_PRODUCTION_URL`), falls back to verified local data on failure, renders HTML + JSON-LD + `<head>` meta tags for all static and detail routes, sets `dataUpdatedAt: 0` on dehydrated queries, and emits dynamic `dist/sitemap.xml`.

---

## 3. Backend Architecture (`backend/`)

- **Runtime:** Node.js `>=20`, Express 5 (`src/app.js`, `src/server.js`, `src/vercel.js`).
- **Middleware:**
  - `helmet` security headers (`crossOriginResourcePolicy: "cross-origin"`).
  - `cors` allowlist + same-origin host check + dev localhost wildcard.
  - `cookie-parser`, `express.json({ limit: "2mb" })`, `express.urlencoded`.
  - `src/middleware/auth.js` — `requireAuth` Bearer JWT validation against active `Admin` record.
  - `src/middleware/rateLimit.js` — `authRateLimiter`, `inquiryRateLimiter`, `analyticsRateLimiter`.
  - `src/middleware/upload.js` — Multer storage, MIME allowlist, size limits (5 MB images / 10 MB PDFs), `hasValidMagicBytes()`, `verifyUploadedFileSignature()`, `resolveSafeUploadPath()`.
  - `src/middleware/errorHandler.js` — centralized Zod/Mongoose/`AppError` JSON error handling.
- **Routers:**
  - `/api/v1/health` — service health check.
  - `/api/v1/auth` — login, atomic refresh rotation with reuse detection, logout, password change, account update.
  - `/api/v1/public` — cached read endpoints (60s TTL + HTTP cache headers) for settings, profile, services, portfolio, pricing, technologies, work-process, faqs, testimonials, blog; inquiry submissions (`contact`, `quote`); public media serving; analytics event ingestion.
  - `/api/v1/admin/*` — protected CRUD for CMS content, media library, inquiries, leads, clients, projects, invoices/payments/expenses, analytics dashboards, audit logs, and SSE notifications.

---

## 4. Database Collections (MongoDB via Mongoose)

| Model | Purpose | Key Indexes |
| --- | --- | --- |
| `Admin` | Admin user credentials (`passwordHash`, `role`, `active`) | `email` (unique) |
| `RefreshToken` | Hashed refresh tokens for rotation & revocation | `tokenHash`, TTL/expiry |
| `WebsiteSettings` | Singleton site config, SEO defaults, privacy policy HTML | `singletonKey` (unique) |
| `Profile` | Singleton bio, skills, experiences, education, social links | `singletonKey` (unique) |
| `Service` | Published freelance service offerings | `slug` (unique), `published + displayOrder` |
| `PortfolioProject` | Portfolio case studies with tech tags & media | `slug` (unique), `published + displayOrder` |
| `PricingPackage` | Packages with INR/USD prices & features | `slug` (unique), `active + displayOrder` |
| `Technology` | Skills/technology registry | `name` (unique) |
| `WorkProcessStep` / `Faq` / `Testimonial` | Site content sections | `published + displayOrder` |
| `BlogPost` / `BlogCategory` | Technical blog system | `slug` (unique) |
| `Inquiry` | Contact & quote form submissions + attachments | `inquiryNumber` (unique), `status + createdAt`, `type + createdAt` |
| `Lead` / `Client` / `Project` | CRM & delivery pipeline | status/stage & createdAt |
| `Finance` (`Invoice`, `Payment`, `Expense`) | Financial records | invoice number, dates |
| `MediaFile` | Uploaded file metadata (`PUBLIC` vs `PRIVATE`) | `_id`, `visibility` |
| `AnalyticsEvent` / `AuditLog` / `Notification` / `Counter` | Tracking, auditing, SSE alerts, atomic sequences | timestamps & keys |
