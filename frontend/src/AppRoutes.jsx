import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute.jsx";

const AdminLayout = lazy(() => import("./components/AdminLayout.jsx"));
const PublicLayout = lazy(() => import("./components/PublicLayout.jsx"));
const AdminHomePage = lazy(() => import("./pages/AdminHomePage.jsx"));
const ProfilePage = lazy(() => import("./pages/ProfilePage.jsx"));
const AdminServicesPage = lazy(() => import("./pages/ServicesPage.jsx"));
const TechnologiesPage = lazy(() => import("./pages/TechnologiesPage.jsx"));
const AdminPricingPage = lazy(() => import("./pages/PricingPage.jsx"));
const TestimonialsPage = lazy(() => import("./pages/TestimonialsPage.jsx"));
const SiteContentPage = lazy(() => import("./pages/SiteContentPage.jsx"));
const WebsiteSettingsPage = lazy(() => import("./pages/WebsiteSettingsPage.jsx"));
const AdminPortfolioPage = lazy(() => import("./pages/PortfolioPage.jsx"));
const AdminBlogPage = lazy(() => import("./pages/BlogPage.jsx"));
const AuditPage = lazy(() => import("./pages/AuditPage.jsx"));
const InquiryManagementPage = lazy(() => import("./pages/InquiryManagementPage.jsx"));
const LeadManagementPage = lazy(() => import("./pages/LeadManagementPage.jsx"));
const ClientManagementPage = lazy(() => import("./pages/ClientManagementPage.jsx"));
const ProjectManagementPage = lazy(() => import("./pages/ProjectManagementPage.jsx"));
const FinanceManagementPage = lazy(() => import("./pages/FinanceManagementPage.jsx"));
const AnalyticsDashboardPage = lazy(() => import("./pages/AnalyticsDashboardPage.jsx"));
const ChangePasswordPage = lazy(() => import("./pages/ChangePasswordPage.jsx"));
const LoginPage = lazy(() => import("./pages/LoginPage.jsx"));
const MediaPage = lazy(() => import("./pages/MediaPage.jsx"));
const ResetPasswordPage = lazy(() => import("./pages/ResetPasswordPage.jsx"));
const HomePage = lazy(() => import("./pages/PublicPages.jsx").then((module) => ({ default: module.HomePage })));
const AboutPage = lazy(() => import("./pages/PublicPages.jsx").then((module) => ({ default: module.AboutPage })));
const PublicServicesPage = lazy(() => import("./pages/PublicPages.jsx").then((module) => ({ default: module.ServicesPage })));
const ServiceDetailPage = lazy(() => import("./pages/PublicPages.jsx").then((module) => ({ default: module.ServiceDetailPage })));
const PublicPortfolioPage = lazy(() => import("./pages/PublicPages.jsx").then((module) => ({ default: module.PortfolioPage })));
const PortfolioDetailPage = lazy(() => import("./pages/PublicPages.jsx").then((module) => ({ default: module.PortfolioDetailPage })));
const PublicPricingPage = lazy(() => import("./pages/PublicPages.jsx").then((module) => ({ default: module.PricingPublicPage })));
const PublicBlogPage = lazy(() => import("./pages/PublicPages.jsx").then((module) => ({ default: module.BlogPublicPage })));
const BlogCategoryPage = lazy(() => import("./pages/PublicPages.jsx").then((module) => ({ default: module.BlogCategoryPage })));
const BlogDetailPage = lazy(() => import("./pages/PublicPages.jsx").then((module) => ({ default: module.BlogDetailPage })));
const ContactPage = lazy(() => import("./pages/PublicPages.jsx").then((module) => ({ default: module.ContactPage })));
const QuotePage = lazy(() => import("./pages/PublicPages.jsx").then((module) => ({ default: module.QuotePage })));
const ResumePage = lazy(() => import("./pages/PublicPages.jsx").then((module) => ({ default: module.ResumePage })));
const PrivacyPage = lazy(() => import("./pages/PublicPages.jsx").then((module) => ({ default: module.PrivacyPage })));
const PublicNotFoundPage = lazy(() => import("./pages/PublicPages.jsx").then((module) => ({ default: module.PublicNotFoundPage })));

function RouteFallback() {
  return (
    <div
      className="public-theme min-h-screen bg-[var(--pub-bg)] px-6 py-10"
      role="status"
      aria-live="polite"
      aria-label="Loading page"
    >
      <div className="mx-auto max-w-7xl animate-pulse space-y-8">
        <div className="flex items-center justify-between">
          <div className="h-9 w-40 rounded-lg bg-[var(--pub-surface-subtle)]" />
          <div className="hidden gap-4 sm:flex">
            <div className="h-4 w-14 rounded bg-[var(--pub-surface-subtle)]" />
            <div className="h-4 w-14 rounded bg-[var(--pub-surface-subtle)]" />
            <div className="h-4 w-16 rounded bg-[var(--pub-surface-subtle)]" />
            <div className="h-9 w-24 rounded-full bg-[var(--pub-surface-subtle)]" />
          </div>
        </div>
        <div className="grid gap-8 pt-6 lg:grid-cols-2">
          <div className="space-y-4">
            <div className="h-6 w-48 rounded-full bg-[var(--pub-surface-subtle)]" />
            <div className="h-12 w-full rounded-xl bg-[var(--pub-surface-subtle)]" />
            <div className="h-12 w-4/5 rounded-xl bg-[var(--pub-surface-subtle)]" />
            <div className="h-5 w-3/4 rounded bg-[var(--pub-surface-subtle)]" />
            <div className="flex gap-3 pt-2">
              <div className="h-11 w-36 rounded-full bg-[var(--pub-surface-subtle)]" />
              <div className="h-11 w-36 rounded-full bg-[var(--pub-surface-subtle)]" />
            </div>
          </div>
          <div className="h-72 rounded-2xl bg-[var(--pub-surface-alt)]" />
        </div>
      </div>
    </div>
  );
}

export default function AppRoutes() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<HomePage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="services" element={<PublicServicesPage />} />
          <Route path="services/website-design-with-react" element={<Navigate to="/services/business-website" replace />} />
          <Route path="services/business-websites-and-web-apps" element={<Navigate to="/services/admin-panel-and-management-system" replace />} />
          <Route path="services/backend-and-apis" element={<Navigate to="/services/backend-api-and-existing-project-help" replace />} />
          <Route path="services/:slug" element={<ServiceDetailPage />} />
          <Route path="portfolio" element={<PublicPortfolioPage />} />
          <Route path="portfolio/:slug" element={<PortfolioDetailPage />} />
          <Route path="pricing" element={<PublicPricingPage />} />
          <Route path="blog" element={<PublicBlogPage />} />
          <Route path="blog/category/:slug" element={<BlogCategoryPage />} />
          <Route path="blog/:slug" element={<BlogDetailPage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="quote" element={<QuotePage />} />
          <Route path="resume" element={<ResumePage />} />
          <Route path="privacy" element={<PrivacyPage />} />
          <Route path="*" element={<PublicNotFoundPage />} />
        </Route>
        <Route path="/admin/login" element={<LoginPage />} />
        <Route path="/admin/reset-password" element={<ResetPasswordPage />} />
        <Route element={<ProtectedRoute allowPasswordChange />}>
          <Route path="/admin/change-password" element={<ChangePasswordPage />} />
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminHomePage />} />
            <Route path="analytics" element={<AnalyticsDashboardPage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="services" element={<AdminServicesPage />} />
            <Route path="technologies" element={<TechnologiesPage />} />
            <Route path="pricing" element={<AdminPricingPage />} />
            <Route path="testimonials" element={<TestimonialsPage />} />
            <Route path="content" element={<SiteContentPage />} />
            <Route path="settings/website" element={<WebsiteSettingsPage />} />
            <Route path="portfolio" element={<AdminPortfolioPage />} />
            <Route path="blog" element={<AdminBlogPage />} />
            <Route path="inquiries" element={<InquiryManagementPage />} />
            <Route path="leads" element={<LeadManagementPage />} />
            <Route path="clients" element={<ClientManagementPage />} />
            <Route path="projects" element={<ProjectManagementPage />} />
            <Route path="finance" element={<FinanceManagementPage />} />
            <Route path="invoices" element={<Navigate to="/admin/finance" replace />} />
            <Route path="media" element={<MediaPage />} />
            <Route path="account" element={<ChangePasswordPage embedded />} />
            <Route path="audit" element={<AuditPage />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Route>
        </Route>
      </Routes>
    </Suspense>
  );
}
