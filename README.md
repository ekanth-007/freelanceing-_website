# Freelance Portfolio, CRM & Admin Platform

Full-stack personal freelance platform for **Eknath Changade** — combining a prerendered public portfolio & lead-capture website with a protected admin dashboard for content management (CMS), CRM, project tracking, finance, analytics, audit logging, and real-time notifications.

## Tech Stack

- **Frontend (`frontend/`)**: React 19, Vite 8, React Router 7, Tailwind CSS 4, TanStack Query, React Hook Form + Zod, Framer Motion, Recharts, Vitest + Testing Library
- **Backend (`backend/`)**: Node.js (`>=20`), Express 5, MongoDB + Mongoose 8, JWT auth (access + HttpOnly refresh cookie), Multer, Helmet, CORS, Express Rate Limit, Zod
- **Deployment**: Vercel (frontend with SSR prerendering, CSP headers, redirects, and API rewrites) + Railway / Node host (backend)

## Repository Structure

```text
.
├── backend/
│   ├── src/
│   │   ├── config/        # Environment validation and MongoDB connection
│   │   ├── middleware/    # Auth, error handling, rate limiting, uploads
│   │   ├── models/        # Mongoose schemas (CMS, CRM, Finance, Analytics, Notifications)
│   │   ├── routes/        # Auth, public, admin content, CRM, analytics, notifications
│   │   ├── seed/          # Idempotent seed script for initial data and admin user
│   │   └── utils/         # JWT, audit log, notifications (SSE), cache, validators
│   ├── tests/             # API smoke tests & live MongoDB integration tests
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── public/            # Static assets, robots.txt, sitemap.xml, llms.txt
    ├── scripts/           # SSR prerender script (prerender.mjs)
    ├── src/
    │   ├── auth/          # AuthContext and session refresh handling
    │   ├── components/    # Public & admin layouts, UI primitives, protected routes
    │   ├── lib/           # API client, site config, HTML sanitizer, page tracker
    │   ├── mock_data/     # Fallback/demo data for public views
    │   ├── pages/         # Public pages and admin CMS/CRM/finance pages
    │   └── theme/         # Theme context and toggle
    ├── vercel.json
    └── package.json
```

## Features

### Public Website
- Home (12 client-first sections), About (Journey, Philosophy, Business Client & Client Project benefits), Services (6 canonical categories with Business Problem / Proposed Solution / related projects + legacy slug redirects), Portfolio (accurate statuses, category/status filters, search), Case Studies (15 structured sections), Pricing (`INR`/`USD` toggle, scope-dependent timelines, Revision & Support policies), Blog, Contact (with optional project fields & required Privacy Consent), 5-step Quote wizard, Resume, Privacy Policy, Terms & Conditions (`/terms`), and 404 page.
- Unified **Deep Navy / Professional Blue / White / Light Gray / Subtle Cyan** design system with light/dark theme toggle (`--pub-*` tokens).
- SSR prerendering via `vite build --ssr` and `frontend/scripts/prerender.mjs` (27 public routes), plus `sitemap.xml`, `robots.txt`, and `llms.txt`.
- Optional Cloudflare Turnstile spam protection and GTM/analytics page tracking.

### Project Management & Audit Docs
- [`PROJECT_AUDIT.md`](PROJECT_AUDIT.md) · [`UPGRADE_PLAN.md`](UPGRADE_PLAN.md) · [`ARCHITECTURE.md`](ARCHITECTURE.md) · [`DESIGN_SYSTEM.md`](DESIGN_SYSTEM.md) · [`TASKS.md`](TASKS.md) · [`CHANGELOG.md`](CHANGELOG.md) · [`KNOWN_ISSUES.md`](KNOWN_ISSUES.md) · [`TEST_REPORT.md`](TEST_REPORT.md) · [`DEPLOYMENT.md`](DEPLOYMENT.md)

### Admin Portal (`/admin`)
- Protected authentication with short-lived JWT access tokens, rotating HttpOnly refresh cookies, password change, and password reset routes.
- **CMS**: Profile, Services, Portfolio, Technologies, Pricing Packages, Testimonials, Blog, Site Content, Website Settings, and Media Library (`PUBLIC` vs `PRIVATE` visibility).
- **CRM & Delivery**: Inquiries, Leads, Clients, and Projects.
- **Finance**: Invoices, Payments, and Expenses.
- **Observability**: Analytics dashboard, Audit log, and real-time in-app notifications backed by Server-Sent Events (SSE).

## Prerequisites

- **Node.js** `>= 20`
- **MongoDB** (local instance at `127.0.0.1:27017` or MongoDB Atlas URI)

## Local Development

### 1. Backend

```bash
cd backend
npm install
```

Copy `backend/.env.example` to `backend/.env` and configure the required values:

- `MONGODB_URI` — Local or Atlas MongoDB connection string
- `JWT_ACCESS_SECRET` & `JWT_REFRESH_SECRET` — Required, minimum 32 random characters each
- `ADMIN_EMAIL`, `ADMIN_NAME`, `ADMIN_PASSWORD` — Required by the seed script (`ADMIN_PASSWORD` min 12 chars)
- `CORS_ORIGINS` — Comma-separated allowed origins (defaults include `http://localhost:5173`)

Generate strong secrets with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Seed the database (safe to run multiple times) and start the API server on port `8080`:

```bash
npm run seed
npm run dev
```

### 2. Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

The app runs at `http://localhost:5173` and proxies `/api` requests to `http://127.0.0.1:8080` (configurable via `VITE_PROXY_TARGET`).

## Scripts & Testing

### Backend (`cd backend`)
- `npm run dev` — Start server with `node --watch`
- `npm start` — Start production server
- `npm run seed` — Seed initial content and admin account
- `npm test` — Run Node test suite (`node --test tests/*.test.js`; MongoDB integration tests skip automatically if local MongoDB is unreachable)

### Frontend (`cd frontend`)
- `npm run dev` — Start Vite dev server
- `npm run build` — Build client bundle, SSR bundle, and prerender public routes
- `npm run preview` — Preview built frontend locally
- `npm run lint` — Run ESLint
- `npm test` — Run Vitest test suite

## API Route Groups

| Prefix | Description |
| --- | --- |
| `GET /api/v1/health` | Health check |
| `/api/v1/auth/*` | Login, token refresh (HttpOnly cookie), logout, password change |
| `/api/v1/public/*` | Public site settings, profile, services, portfolio, pricing, technologies, FAQs, testimonials, blog, inquiries, public media, analytics tracking |
| `/api/v1/admin/*` | Protected CRUD for content, media, inquiries, leads, clients, projects, invoices, payments, expenses, analytics, and audit log |
| `/api/v1/admin/notifications/*` | Persistent notifications CRUD, read/clear actions, and real-time SSE stream (`/stream`) |

See [`backend/README.md`](backend/README.md) for backend-specific details.

## Deployment Notes

- **Frontend**: Configured for Vercel in [`frontend/vercel.json`](frontend/vercel.json) with immutable asset caching, CSP and security headers, permanent service slug redirects, and rewrites for `/api/v1/*`, `/resume.pdf`, and dynamic routes. Update the backend destination URL in `vercel.json` if your backend host changes.
- **Backend**: Deploy `backend/` with `npm start` and set all production environment variables (`NODE_ENV=production`, MongoDB URI, JWT secrets, `CORS_ORIGINS`, `PUBLIC_SITE_URL`, and optional Turnstile keys).

## Security Notes

- Never commit `.env` files, private keys, or user uploads inside `backend/uploads/`.
- Keep `TURNSTILE_SECRET_KEY` and JWT secrets strictly server-side.
- Only media marked `visibility: "PUBLIC"` is served by `/api/v1/public/media/:id`; inquiry attachments and project documents remain `PRIVATE`.
