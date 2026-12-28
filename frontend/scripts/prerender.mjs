import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { resolveMockPublicData } from "../src/mock_data/index.js";
import {
  DEFAULT_SITE_URL,
  SERVICE_CATALOG,
  resolveCanonicalSiteUrl,
} from "../src/lib/siteConfig.js";

const frontendRoot = path.dirname(fileURLToPath(import.meta.url));
const distRoot = path.resolve(frontendRoot, "../dist");
const serverEntry = path.resolve(frontendRoot, "../.ssr/entry-server.js");
const backendStaticRoot = path.resolve(frontendRoot, "../../backend/src/main/resources/static");
for (const envPath of [path.resolve(frontendRoot, "../../.env"), path.resolve(frontendRoot, "../.env")]) {
  if (fs.existsSync(envPath)) process.loadEnvFile(envPath);
}

const explicitApiBase = (process.env.PRERENDER_API_URL || process.env.VITE_API_BASE_URL || "").trim();
const vercelProdHost = (process.env.VERCEL_PROJECT_PRODUCTION_URL || "").trim();
const rawApiBase =
  explicitApiBase ||
  (vercelProdHost ? `https://${vercelProdHost.replace(/^https?:\/\//i, "").replace(/\/$/, "")}/api/v1` : "");
const apiBase = /^https?:\/\//i.test(rawApiBase) ? rawApiBase.replace(/\/$/, "") : "";

if (!fs.existsSync(path.resolve(distRoot, "index.html"))) {
  throw new Error("Run the Vite client build before prerendering.");
}
if (!fs.existsSync(serverEntry)) {
  throw new Error("The server renderer was not built. Run the SSR Vite build before prerendering.");
}

const server = await import(pathToFileURL(serverEntry).href);
const timeout = (milliseconds) => AbortSignal.timeout(milliseconds);

function getFallback(apiPath, fallback) {
  const mockValue = resolveMockPublicData(apiPath);
  return mockValue !== undefined ? mockValue : fallback;
}

async function getPublic(apiPath, fallback) {
  if (!apiBase) {
    return getFallback(apiPath, fallback);
  }
  try {
    const response = await fetch(`${apiBase}${apiPath}`, { signal: timeout(5000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const envelope = await response.json();
    if (envelope && "data" in envelope && envelope.data !== undefined) {
      return envelope.data;
    }
    return fallback;
  } catch (err) {
    console.warn(`[prerender] Failed to fetch ${apiBase}${apiPath} (${err.message}); using verified fallback data.`);
    return getFallback(apiPath, fallback);
  }
}

const [
  settings,
  profile,
  fetchedServices,
  portfolio,
  posts,
  categories,
  technologies,
  processSteps,
  testimonials,
  faqs,
  pricing,
] = await Promise.all([
  getPublic("/public/settings/website", null),
  getPublic("/public/profile", null),
  getPublic("/public/services", []),
  getPublic("/public/portfolio", []),
  getPublic("/public/blog/posts", []),
  getPublic("/public/blog/categories", []),
  getPublic("/public/technologies", []),
  getPublic("/public/work-process", []),
  getPublic("/public/testimonials", []),
  getPublic("/public/faqs", []),
  getPublic("/public/pricing/packages", []),
]);

const services =
  Array.isArray(fetchedServices) && fetchedServices.length > 0
    ? fetchedServices
    : SERVICE_CATALOG;

const hasPricedPackages =
  Array.isArray(pricing) &&
  pricing.some(
    (pkg) =>
      pkg?.customQuote ||
      (Array.isArray(pkg?.prices) && pkg.prices.some((p) => p?.amount !== null && p?.amount !== undefined)),
  );

const queryData = [
  [["public", "website-settings"], settings],
  [["public", "profile"], profile],
  [["public", "services"], services],
  [["public", "portfolio"], portfolio],
  [["public", "blog-posts"], posts],
  [["public", "blog-categories"], categories],
  [["public", "technologies"], technologies],
  [["public", "work-process"], processSteps],
  [["public", "testimonials"], testimonials],
  [["public", "faqs"], faqs],
  [["public", "pricing"], pricing],
];

if (process.env.PRERENDER_REQUIRED === "true" && !settings?.siteUrl) {
  throw new Error("Set a public site URL in website settings before a required prerender build.");
}

const canonicalOrigin = resolveCanonicalSiteUrl(
  process.env.VITE_SITE_URL || settings?.siteUrl || DEFAULT_SITE_URL,
);
globalThis.__PUBLIC_SITE_URL__ = canonicalOrigin;

const routes = ["/", "/about", "/services", "/portfolio", "/pricing", "/resume", "/blog", "/contact", "/quote", "/privacy"];

// Prerender detail routes for services, portfolio, and blog posts
for (const service of services || []) {
  if (service?.slug && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(service.slug)) {
    routes.push(`/services/${service.slug}`);
    queryData.push([["public", "service", service.slug], service]);
  }
}

for (const project of portfolio || []) {
  if (project?.slug && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(project.slug)) {
    routes.push(`/portfolio/${project.slug}`);
    queryData.push([["public", "portfolio-project", project.slug], project]);
  }
}

for (const post of posts || []) {
  if (post?.slug && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(post.slug)) {
    routes.push(`/blog/${post.slug}`);
    queryData.push([["public", "blog-post", post.slug], post]);
  }
}

// Only include categories that have published posts
for (const category of categories || []) {
  const hasPosts = (posts || []).some((p) => p.categories?.some((c) => c.slug === category.slug));
  if (hasPosts && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(category.slug || "")) {
    routes.push(`/blog/category/${category.slug}`);
  }
}

function extractHeadTags(html, serverHead = "") {
  let cleanedHtml = html;
  const tags = serverHead ? [serverHead] : [];

  const titleMatch = cleanedHtml.match(/<title>[\s\S]*?<\/title>/i);
  if (titleMatch) {
    tags.push(titleMatch[0]);
    cleanedHtml = cleanedHtml.replace(titleMatch[0], "");
  }

  const metaMatches = cleanedHtml.match(/<meta\s+[^>]*\/?>/gi) || [];
  for (const m of metaMatches) {
    tags.push(m);
    cleanedHtml = cleanedHtml.replace(m, "");
  }

  const linkMatches = cleanedHtml.match(/<link\s+[^>]*\/?>/gi) || [];
  for (const l of linkMatches) {
    tags.push(l);
    cleanedHtml = cleanedHtml.replace(l, "");
  }

  const scriptMatches = cleanedHtml.match(/<script\s+type=["']application\/ld\+json["']>[\s\S]*?<\/script>/gi) || [];
  for (const s of scriptMatches) {
    tags.push(s);
    cleanedHtml = cleanedHtml.replace(s, "");
  }

  return {
    cleanedHtml,
    head: tags.join("\n"),
  };
}

function markQueriesStale(queryState) {
  if (!queryState || !Array.isArray(queryState.queries)) return queryState;
  return {
    ...queryState,
    queries: queryState.queries.map((q) => ({
      ...q,
      state: {
        ...q.state,
        // Keep prerendered data for instant first paint, while forcing a fresh background refetch on mount.
        dataUpdatedAt: 0,
      },
    })),
  };
}

const templatePath = path.resolve(distRoot, "index.html");
const template = fs.readFileSync(templatePath, "utf8");
fs.copyFileSync(templatePath, path.resolve(distRoot, "app-shell.html"));
let completed = 0;

for (const route of routes) {
  const rendered = await server.renderRoute(route, queryData);
  const { cleanedHtml, head: extractedHead } = extractHeadTags(rendered.html, rendered.head);
  const staleState = markQueriesStale(rendered.queryState);
  const stateJson = JSON.stringify(staleState).replace(/</g, "\\u003c");
  const serializedData = `<script id="public-query-cache" type="application/json">${stateJson}</script>`;
  const rootContent = `<div id="root" data-prerendered="true" data-prerendered-route="${route}" data-site-origin="${String(canonicalOrigin).replace(/&/g, "&amp;").replace(/\"/g, "&quot;")}">${cleanedHtml}</div>`;
  const html = template
    .replace(/<title>[\s\S]*?<\/title>/i, "")
    .replace(/\s*<meta\s+name="description"[^>]*\/?\s*>/i, "")
    .replace('<div id="root"></div>', rootContent)
    .replace("</head>", `${extractedHead}\n${serializedData}\n</head>`);
  const outputPath = route === "/" ? templatePath : path.resolve(distRoot, route.slice(1), "index.html");
  if (!outputPath.startsWith(`${distRoot}${path.sep}`) && outputPath !== templatePath) {
    throw new Error(`Refusing to write a prerender path outside the frontend build: ${route}`);
  }
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, html, "utf8");
  completed += 1;
}

// Prerender 404 page
try {
  const notFoundRendered = await server.renderRoute("/404", queryData);
  const { cleanedHtml: notFoundHtmlContent, head: notFoundHead } = extractHeadTags(notFoundRendered.html, notFoundRendered.head);
  const notFoundRoot = `<div id="root" data-site-origin="${String(canonicalOrigin).replace(/&/g, "&amp;").replace(/\"/g, "&quot;")}">${notFoundHtmlContent}</div>`;
  const notFoundHtml = template
    .replace(/<title>[\s\S]*?<\/title>/i, "")
    .replace(/\s*<meta\s+name="description"[^>]*\/?\s*>/i, "")
    .replace('<div id="root"></div>', notFoundRoot)
    .replace("</head>", `${notFoundHead}\n</head>`);
  fs.writeFileSync(path.resolve(distRoot, "404.html"), notFoundHtml, "utf8");
} catch (err) {
  console.warn("Could not prerender 404.html:", err.message);
}

// Dynamic sitemap generation with real content dates
function toDateStr(dateVal) {
  if (!dateVal) return null;
  try {
    const d = new Date(dateVal);
    if (Number.isNaN(d.getTime())) return null;
    return d.toISOString().split("T")[0];
  } catch {
    return null;
  }
}

const latestPostDate = (posts || []).reduce((acc, p) => {
  const d = toDateStr(p.updatedAt || p.publishedAt);
  return d && (!acc || d > acc) ? d : acc;
}, null);

const latestProjectDate = (portfolio || []).reduce((acc, p) => {
  const d = toDateStr(p.updatedAt || p.completedAt);
  return d && (!acc || d > acc) ? d : acc;
}, null);

const latestServiceDate = (services || []).reduce((acc, s) => {
  const d = toDateStr(s.updatedAt);
  return d && (!acc || d > acc) ? d : acc;
}, null);

const profileDate = toDateStr(profile?.updatedAt);
const homeDate = [latestPostDate, latestProjectDate, latestServiceDate, profileDate].filter(Boolean).sort().pop() || null;
const siteUrl = canonicalOrigin.replace(/\/$/, "");

const serviceEntries = services || [];
const portfolioEntries = portfolio || [];
const postEntries = posts || [];

const sitemapEntries = [
  { loc: `${siteUrl}/`, lastmod: homeDate },
  { loc: `${siteUrl}/about`, lastmod: profileDate },
  { loc: `${siteUrl}/services`, lastmod: latestServiceDate },
  ...serviceEntries.map((s) => ({
    loc: `${siteUrl}/services/${s.slug}`,
    lastmod: toDateStr(s.updatedAt),
  })),
  { loc: `${siteUrl}/portfolio`, lastmod: latestProjectDate },
  ...portfolioEntries.map((p) => ({
    loc: `${siteUrl}/portfolio/${p.slug}`,
    lastmod: toDateStr(p.updatedAt || p.completedAt),
  })),
  ...(postEntries.length > 0 ? [{ loc: `${siteUrl}/blog`, lastmod: latestPostDate }] : []),
  ...postEntries.map((p) => ({
    loc: `${siteUrl}/blog/${p.slug}`,
    lastmod: toDateStr(p.updatedAt || p.publishedAt),
  })),
  ...(hasPricedPackages ? [{ loc: `${siteUrl}/pricing`, lastmod: null }] : []),
  { loc: `${siteUrl}/resume`, lastmod: profileDate },
  { loc: `${siteUrl}/contact`, lastmod: null },
  { loc: `${siteUrl}/quote`, lastmod: null },
  { loc: `${siteUrl}/privacy`, lastmod: null },
];

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapEntries
  .map(
    (e) =>
      `  <url>\n    <loc>${e.loc}</loc>${e.lastmod ? `\n    <lastmod>${e.lastmod}</lastmod>` : ""}\n  </url>`
  )
  .join("\n")}\n</urlset>\n`;

fs.writeFileSync(path.resolve(distRoot, "sitemap.xml"), sitemapXml, "utf8");

const clientShellRoutes = ["/admin", "/admin/login", "/admin/reset-password", "/admin/change-password"];
const appShellPath = path.resolve(distRoot, "app-shell.html");
for (const shellRoute of clientShellRoutes) {
  const targetDir = path.resolve(distRoot, shellRoute.slice(1));
  fs.mkdirSync(targetDir, { recursive: true });
  fs.copyFileSync(appShellPath, path.resolve(targetDir, "index.html"));
}

if (fs.existsSync(backendStaticRoot)) {
  fs.rmSync(backendStaticRoot, { recursive: true, force: true });
  fs.mkdirSync(backendStaticRoot, { recursive: true });
  fs.cpSync(distRoot, backendStaticRoot, { recursive: true, force: true });
  console.log(`Prerendered ${completed} public routes (${apiBase ? "live/fallback" : "fallback"}) and copied into backend static resources.`);
} else {
  console.log(`Prerendered ${completed} public routes (${apiBase ? "live/fallback" : "fallback"}) into ${distRoot}.`);
}
