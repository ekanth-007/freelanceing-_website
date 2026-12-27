# `mock_data` (Offline Frontend Preview)

This folder provides **local dev fallback data** so public pages still render when the Spring Boot backend is not running.

- **When it is active:** Only in Vite dev mode (`import.meta.env.DEV`) or when `VITE_USE_MOCK_DATA=true`, **and only** when a `/public/*` GET request fails because the backend is offline (`502/503/504`, network error, or Railway edge `404 Application not found`). When `VITE_USE_MOCK_DATA=true`, `scripts/prerender.mjs` also falls back to this data if the live API is unreachable during build.
- **When backend is running:** Real backend API responses are always used first.
- **No fake claims:** Reviews (`mockTestimonials`) and blog posts (`mockBlogPosts`) stay empty until confirmed real.
- **To disable/remove:** Delete this folder and remove the fallback block in `src/lib/api.js`.
