# ARCHITECTURE.md — Existing & Target Architecture

**Project:** Eknath Changade — Personal Freelancer Portfolio & Business Website  
**Deployment:** Vercel (multi-service monorepo: `frontend/` + `backend/`)

---

## 1. High-Level System Architecture

```mermaid
flowchart LR
  User["Visitor / Business Client"] --> Vercel["Vercel Edge (vercel.json)"]
  Vercel -->|"/api/*"| Backend["Express 5 Serverless Function (backend/src/vercel.js)"]
  Vercel -->|"/*"| Frontend["Static Prerendered React 19 App (frontend/dist)"]
  Backend --> Mongo["MongoDB Atlas (Mongoose 8)"]
  Backend -->|"Optional"| Turnstile["Cloudflare Turnstile API"]
  Frontend -->|"Analytics (optional)"| GTM["Google Tag Manager (GTM-TTWXJKXL)"]
  Frontend -->|"WhatsApp CTA"| WA["wa.me/918329274587"]
```

---

## 2. Repository Layout

```text
.
├── vercel.json                 # Canonical multi-service Vercel config (frontend + backend)
├── backend/                    # Express 5 + Mongoose 8 REST API & Admin CRM backend
│   ├── src/
│   │   ├── app.js              # Express app, Helmet, CORS, routers, static fallback
│   │   ├── server.js           # Local HTTP server entrypoint
│   │   ├── vercel.js           # Vercel Serverless entrypoint with lazy Mongo connection
│   │   ├── config/             # env.js, db.js
│   │   ├── middleware/         # auth, errorHandler, rateLimit, upload (disk + magic bytes)
│   │   ├── models/             # 16+ Mongoose schemas (CMS, CRM, Finance, Analytics, Notifications)
│   │   ├── routes/             # auth, public, adminContent, adminCrm, adminAnalytics, adminNotification
│   │   ├── seed/seed.js        # Idempotent DB seed ($setOnInsert)
│   │   └── utils/              # apiResponse, audit, jwt, notifications (SSE), responseCache, validators
│   └── tests/                  # Node test runner smoke & integration tests
└── frontend/                   # React 19 + Vite 8 + Tailwind CSS 4 public site & admin UI
    ├── public/                 # Static assets (profile.*, projects/*, resume.pdf, sitemap.xml, robots.txt, llms.txt, gtm.js)
    ├── scripts/prerender.mjs   # Build-time SSR prerender + dynamic sitemap generator
    ├── src/
    │   ├── auth/               # AuthContext (access token in memory + rotating HttpOnly refresh)
    │   ├── components/         # AdminLayout, PublicLayout, ProtectedRoute, ui/, public/
    │   ├── lib/                # api, sanitizeHtml, siteConfig, trackEvent, usePageTracker
    │   ├── mock_data/          # Offline dev & build-time fallback data
    │   ├── pages/              # PublicPages.jsx (4,628 lines — target to modularize) + Admin pages
    │   └── theme/              # ThemeContext, ThemeToggle
    ├── vercel.json             # Legacy standalone frontend config (lacks /api rewrite)
    └── vite.config.js          # Vite + Vitest config + dev proxy /api -> :8080
```

---

## 3. Data Flow & Rendering Strategy

1. **Build Time (SSR Prerendering):**
   - `vite build` builds client bundle into `frontend/dist/`.
   - `vite build --ssr src/entry-server.jsx --outDir .ssr` builds Node SSR bundle.
   - `scripts/prerender.mjs` fetches `/api/v1/public/*` (falling back to `mock_data/publicData.js` if offline/unavailable), renders every public route + 404, injects extracted `<Helmet>` tags + serialized TanStack Query cache (`#public-query-cache`), marks queries stale (`dataUpdatedAt: 0`) so fresh live data refetches on mount, and regenerates `sitemap.xml`.
2. **Runtime (Browser):**
   - `main.jsx` hydrates prerendered DOM when `data-prerendered-route` matches `window.location.pathname`.
   - `api.js` calls `/api/v1/public/*` (proxied to Express locally via Vite, routed via Vercel `vercel.json` in prod).
   - Dev/fallback mode gracefully falls back to `mock_data/publicData.js` if backend is offline.
3. **Inquiry Submission Flow:**
   - `Contact` & `Quote` forms validate client-side with Zod (name, email, disposable domain filter, message length, attachments).
   - Submit `FormData` to `POST /api/v1/public/inquiries/contact` or `/quote`.
   - Backend runs rate limiting (`inquiryRateLimiter`), Multer parsing, magic-byte file verification, Zod validation, honeypot check, optional Turnstile verify, 5-minute duplicate guard, saves `Lead` + `Inquiry` in MongoDB, and fires SSE admin notification.
   - **Known Gap:** Attachment disk storage (`env.uploadDir`) is ephemeral on Vercel serverless; outbound email notification is not configured.

---

## 4. Security Architecture

- **HTTP Security Headers:** Helmet (backend) + CSP, HSTS, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy` (Vercel).
- **Auth:** Short-lived JWT access token (memory only), rotating HttpOnly refresh cookie with replay reuse revocation, `bcryptjs` cost 12.
- **Input & Output Safety:** Zod validation client + server, `isAllowedEmail` disposable email filter, `sanitizeHtml` XSS filter for CMS HTML, `pickAllowedFields` mass-assignment guard, `resolveSafeUploadPath` path-traversal guard, magic-byte MIME verification.
- **Secrets:** Zero secrets committed to git; `.env` ignored and verified untracked.

---

## 5. Planned Modular Architecture (Stage B)

Stage B refactors ONLY the public frontend surface (splitting `PublicPages.jsx` into focused files under `frontend/src/pages/public/`, `components/layout/`, `components/public/`, and `lib/`) plus minimal, backward-compatible backend validation additions (consent + contact optional fields) and config polish (`vercel.json` caching, `prerender.mjs` cleanup). Existing backend routes, auth, and admin CRM remain preserved.
