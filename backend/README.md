# Freelance Portfolio Backend (Express.js + MongoDB)

Express.js + Mongoose REST API matching the React frontend's `/api/v1/*` contract (public pages, auth, media uploads, CRM, finance, analytics, and audit log).

## Setup

1. Install dependencies:
   ```bash
   cd backend
   npm install
   ```

2. Create `.env` from `.env.example` and fill in your MongoDB URI, JWT secrets, and admin password:
   ```bash
   cp .env.example .env
   ```
   - Local MongoDB: `MONGODB_URI=mongodb://127.0.0.1:27017/eknath_freelance`
   - MongoDB Atlas: `MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/eknath_freelance`

3. Seed initial freelance content & admin account (safe to run multiple times):
   ```bash
   npm run seed
   ```

4. Run in development (port `8080`, matching the frontend Vite proxy):
   ```bash
   npm run dev
   ```

5. Run smoke tests:
   ```bash
   npm test
   ```

## Main Route Groups
- `GET /api/v1/health` — Health check
- `/api/v1/auth/*` — Login, refresh (HttpOnly cookie), logout, password change
- `/api/v1/public/*` — Website settings, profile, services (with old slug redirects), portfolio, pricing, technologies, work process, FAQs, testimonials, blog, inquiries (with `multer` file attachments), public media, analytics tracking
- `/api/v1/admin/*` — Protected CRUD for content, media, inquiries, leads, clients, projects, invoices, payments, expenses, analytics, and audit log

## Security Notes
- Never commit `.env` or uploaded files inside `uploads/`.
- Use strong random strings for `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` in production.
- Public media endpoint (`/api/v1/public/media/:id`) only serves files marked `visibility: "PUBLIC"`. Inquiry attachments and project documents remain `PRIVATE`.
