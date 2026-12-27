import { SERVICE_SLUG_REDIRECTS } from "../lib/siteConfig.js";
import {
  mockBlogCategories,
  mockBlogPosts,
  mockFaqs,
  mockInquiryConfig,
  mockPortfolio,
  mockPricingPackages,
  mockProfile,
  mockServices,
  mockTechnologies,
  mockTestimonials,
  mockWebsiteSettings,
  mockWorkProcess,
} from "./publicData.js";

/**
 * Returns local offline preview data for public GET endpoints when the backend is not running.
 * Only used in dev mode (or when VITE_USE_MOCK_DATA=true).
 */
export function resolveMockPublicData(rawUrl) {
  if (!rawUrl) return undefined;
  const path = rawUrl.replace(/^\/api\/v1/, "").split("?")[0];

  if (path === "/public/settings/website") return mockWebsiteSettings;
  if (path === "/public/profile") return mockProfile;
  if (path === "/public/services") return mockServices;
  if (path.startsWith("/public/services/")) {
    const slug = decodeURIComponent(path.slice("/public/services/".length));
    const resolvedSlug = SERVICE_SLUG_REDIRECTS[slug] || slug;
    return mockServices.find((item) => item.slug === resolvedSlug) ?? null;
  }
  if (path === "/public/portfolio") return mockPortfolio;
  if (path.startsWith("/public/portfolio/")) {
    const slug = decodeURIComponent(path.slice("/public/portfolio/".length));
    return mockPortfolio.find((item) => item.slug === slug) ?? null;
  }
  if (path === "/public/pricing/packages") return mockPricingPackages;
  if (path === "/public/technologies") return mockTechnologies;
  if (path === "/public/work-process") return mockWorkProcess;
  if (path === "/public/faqs") return mockFaqs;
  if (path === "/public/testimonials") return mockTestimonials;
  if (path === "/public/blog/posts") return mockBlogPosts;
  if (path.startsWith("/public/blog/posts/")) {
    const slug = decodeURIComponent(path.slice("/public/blog/posts/".length));
    return mockBlogPosts.find((item) => item.slug === slug) ?? null;
  }
  if (path === "/public/blog/categories") return mockBlogCategories;
  if (path === "/public/inquiries/config") return mockInquiryConfig;
  return undefined;
}
