import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Activity, ArrowUpRight, BriefcaseBusiness, Code2, FileImage, Layers3, RefreshCw, ShieldCheck, TrendingUp, UserRound } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Button, Card, EmptyState, Skeleton } from "../components/ui.jsx";
import { apiClient, apiErrorMessage } from "../lib/api.js";

async function fetchPage(path) {
  const { data } = await apiClient.get(path);
  return data.data;
}

export default function AdminHomePage() {
  const media = useQuery({ queryKey: ["media", 0], queryFn: () => fetchPage("/admin/media?page=0&size=5") });
  const audit = useQuery({ queryKey: ["audit", 0], queryFn: () => fetchPage("/admin/audit?page=0&size=5") });
  const services = useQuery({ queryKey: ["admin-services"], queryFn: () => fetchPage("/admin/services") });
  const technologies = useQuery({ queryKey: ["admin-technologies"], queryFn: () => fetchPage("/admin/technologies") });
  const pricing = useQuery({ queryKey: ["admin-pricing"], queryFn: () => fetchPage("/admin/pricing/packages") });
  const testimonials = useQuery({ queryKey: ["admin-testimonials"], queryFn: () => fetchPage("/admin/testimonials") });
  const faqs = useQuery({ queryKey: ["admin-faqs"], queryFn: () => fetchPage("/admin/content/faqs") });
  const workProcess = useQuery({ queryKey: ["admin-work-process"], queryFn: () => fetchPage("/admin/content/work-process") });
  const portfolio = useQuery({ queryKey: ["admin-portfolio"], queryFn: () => fetchPage("/admin/portfolio/projects") });
  const blogPosts = useQuery({ queryKey: ["admin-blog-posts"], queryFn: () => fetchPage("/admin/blog/posts") });
  const profile = useQuery({
    queryKey: ["admin-profile"],
    queryFn: async () => {
      try { return await fetchPage("/admin/profile"); }
      catch (error) { if (error.response?.status === 404) return null; throw error; }
    },
  });
  const crm = useQuery({ queryKey: ["crm-dashboard"], queryFn: () => fetchPage("/admin/crm/dashboard") });

  const contentQueries = [pricing, testimonials, faqs, workProcess, portfolio, blogPosts];
  const isContentLoading = contentQueries.some((query) => query.isLoading);
  const isContentError = contentQueries.every((query) => query.isError);
  const publicContentCount = [
    pricing.data?.filter((item) => item.active).length ?? 0,
    testimonials.data?.filter((item) => item.published).length ?? 0,
    faqs.data?.filter((item) => item.published).length ?? 0,
    workProcess.data?.filter((item) => item.published).length ?? 0,
    portfolio.data?.filter((item) => item.published).length ?? 0,
    blogPosts.data?.filter((item) => item.published).length ?? 0,
  ].reduce((sum, count) => sum + count, 0);

  const [isManualRefreshing, setIsManualRefreshing] = useState(false);
  const allQueries = [media, audit, services, technologies, pricing, testimonials, faqs, workProcess, portfolio, blogPosts, profile, crm];
  const isRefreshing = isManualRefreshing;
  const hasAnyError = allQueries.some((q) => q.isError);

  async function refetchAll() {
    setIsManualRefreshing(true);
    try {
      await Promise.allSettled(allQueries.map((q) => q.refetch()));
    } finally {
      setIsManualRefreshing(false);
    }
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.08, delayChildren: 0.05 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 12 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] },
    },
  };

  return (
    <motion.div
      className="space-y-8"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <motion.div variants={itemVariants} className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-600">Overview</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[var(--text-primary)]">Workspace overview</h1>
          <p className="mt-2 text-sm text-[var(--text-muted)]">Authentication and system tools are ready for your business workflows.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={refetchAll}
            disabled={isRefreshing}
            className="cursor-pointer border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface)] text-[var(--text-primary)]"
            title="Refresh workspace overview data"
            aria-label="Refresh workspace overview data"
          >
            <RefreshCw size={14} className={isRefreshing ? "animate-spin text-amber-500" : "text-[var(--text-secondary)]"} />
            <span>{isRefreshing ? "Refreshing..." : "Refresh"}</span>
          </Button>
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-700">
            <ShieldCheck size={14} /> Protected admin session
          </div>
        </div>
      </motion.div>

      {hasAnyError && (
        <div className="flex items-center justify-between rounded-xl border border-rose-500/20 bg-rose-500/10 p-4 text-xs text-rose-700">
          <span>Some metrics could not be loaded from the server. Check your connection or refresh the page.</span>
          <button onClick={refetchAll} className="ml-4 font-semibold text-rose-600 underline hover:text-[var(--text-primary)]">
            Retry all
          </button>
        </div>
      )}

      <motion.div variants={itemVariants}>
        <Link to="/admin/analytics" className="group block">
          <Card className="flex flex-col justify-between gap-4 p-5 transition group-hover:border-amber-400/30 group-hover:bg-[var(--bg-surface-subtle)] sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <span className="grid size-12 place-items-center rounded-xl border border-amber-500/20 bg-gradient-to-br from-amber-500/10 to-zinc-500/10 text-amber-600">
                <TrendingUp size={22} />
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-[var(--text-primary)]">Enterprise Analytics Dashboard</h3>
                  <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-400">Live Insights</span>
                </div>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                  Track real-time website traffic, CRM lead conversions, collected revenue, profit margins, and blog readership.
                </p>
              </div>
            </div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-600 group-hover:translate-x-0.5 transition-transform">
              Open Dashboard <ArrowUpRight size={15} />
            </div>
          </Card>
        </Link>
      </motion.div>

      <motion.div variants={itemVariants} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Link to="/admin/media" className="group">
          <Card className="flex h-full items-center justify-between p-5 transition group-hover:border-amber-500/30 group-hover:bg-[var(--bg-surface-subtle)]">
            <div>
              <p className="text-xs font-medium text-[var(--text-muted)]">Stored media files</p>
              {media.isLoading ? (
                <Skeleton className="mt-3 h-8 w-16" />
              ) : media.isError ? (
                <p className="mt-2 text-3xl font-semibold text-rose-400">—</p>
              ) : (
                <p className="mt-2 text-3xl font-semibold text-[var(--text-primary)]">{media.data?.totalElements ?? 0}</p>
              )}
              <p className="mt-2 text-xs text-[var(--text-muted)]">Private files and published images</p>
            </div>
            <span className="grid size-11 place-items-center rounded-xl border border-amber-500/20 bg-amber-500/10 text-amber-600"><FileImage size={19} /></span>
          </Card>
        </Link>
        <Link to="/admin/technologies" className="group">
          <Card className="flex h-full items-center justify-between p-5 transition group-hover:border-amber-500/30 group-hover:bg-[var(--bg-surface-subtle)]">
            <div>
              <p className="text-xs font-medium text-[var(--text-muted)]">Active technologies</p>
              {technologies.isLoading ? (
                <Skeleton className="mt-3 h-8 w-16" />
              ) : technologies.isError ? (
                <p className="mt-2 text-3xl font-semibold text-rose-400">—</p>
              ) : (
                <p className="mt-2 text-3xl font-semibold text-[var(--text-primary)]">{technologies.data?.filter((item) => item.active).length ?? 0}</p>
              )}
              <p className="mt-2 text-xs text-[var(--text-muted)]">Available in public reads</p>
            </div>
            <span className="grid size-11 place-items-center rounded-xl border border-amber-500/20 bg-amber-500/10 text-amber-600"><Code2 size={19} /></span>
          </Card>
        </Link>
        <Link to="/admin/content" className="group">
          <Card className="flex h-full items-center justify-between p-5 transition group-hover:border-amber-500/30 group-hover:bg-[var(--bg-surface-subtle)]">
            <div>
              <p className="text-xs font-medium text-[var(--text-muted)]">Published content entries</p>
              {isContentLoading ? (
                <Skeleton className="mt-3 h-8 w-16" />
              ) : isContentError ? (
                <p className="mt-2 text-3xl font-semibold text-rose-400">—</p>
              ) : (
                <p className="mt-2 text-3xl font-semibold text-[var(--text-primary)]">{publicContentCount}</p>
              )}
              <p className="mt-2 text-xs text-[var(--text-muted)]">Pricing, feedback, FAQs, portfolio, blog</p>
            </div>
            <span className="grid size-11 place-items-center rounded-xl border border-amber-500/20 bg-amber-500/10 text-amber-600"><Layers3 size={19} /></span>
          </Card>
        </Link>
        <Link to="/admin/profile" className="group">
          <Card className="flex h-full items-center justify-between p-5 transition group-hover:border-amber-500/30 group-hover:bg-[var(--bg-surface-subtle)]">
            <div>
              <p className="text-xs font-medium text-[var(--text-muted)]">Profile skills</p>
              {profile.isLoading ? (
                <Skeleton className="mt-3 h-8 w-16" />
              ) : profile.isError ? (
                <p className="mt-2 text-3xl font-semibold text-rose-400">—</p>
              ) : (
                <p className="mt-2 text-3xl font-semibold text-[var(--text-primary)]">{profile.data?.skills?.length ?? 0}</p>
              )}
              <p className="mt-2 text-xs text-[var(--text-muted)]">Skills on your public profile</p>
            </div>
            <span className="grid size-11 place-items-center rounded-xl border border-amber-500/20 bg-amber-500/10 text-amber-600"><UserRound size={19} /></span>
          </Card>
        </Link>
        <Link to="/admin/services" className="group">
          <Card className="flex h-full items-center justify-between p-5 transition group-hover:border-zinc-500/30 group-hover:bg-[var(--bg-surface-subtle)]">
            <div>
              <p className="text-xs font-medium text-[var(--text-muted)]">Published services</p>
              {services.isLoading ? (
                <Skeleton className="mt-3 h-8 w-16" />
              ) : services.isError ? (
                <p className="mt-2 text-3xl font-semibold text-rose-400">—</p>
              ) : (
                <p className="mt-2 text-3xl font-semibold text-[var(--text-primary)]">{services.data?.filter((item) => item.published).length ?? 0}</p>
              )}
              <p className="mt-2 text-xs text-[var(--text-muted)]">Visible in public API reads</p>
            </div>
            <span className="grid size-11 place-items-center rounded-xl border border-zinc-500/20 bg-zinc-500/10 text-zinc-700"><BriefcaseBusiness size={19} /></span>
          </Card>
        </Link>
        <Link to="/admin/audit" className="group">
          <Card className="flex h-full items-center justify-between p-5 transition group-hover:border-zinc-500/30 group-hover:bg-[var(--bg-surface-subtle)]">
            <div>
              <p className="text-xs font-medium text-[var(--text-muted)]">Recorded audit events</p>
              {audit.isLoading ? (
                <Skeleton className="mt-3 h-8 w-16" />
              ) : audit.isError ? (
                <p className="mt-2 text-3xl font-semibold text-rose-400">—</p>
              ) : (
                <p className="mt-2 text-3xl font-semibold text-[var(--text-primary)]">{audit.data?.totalElements ?? 0}</p>
              )}
              <p className="mt-2 text-xs text-[var(--text-muted)]">Admin activity tracked securely</p>
            </div>
            <span className="grid size-11 place-items-center rounded-xl border border-zinc-500/20 bg-zinc-500/10 text-zinc-700"><Activity size={19} /></span>
          </Card>
        </Link>
      </motion.div>

      <section className="space-y-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-600">Client work</p>
          <h2 className="mt-1 text-xl font-semibold text-[var(--text-primary)]">Inquiry and conversion activity</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            ["Total inquiries", crm.data?.totalInquiries, "/admin/inquiries"],
            ["New inquiries", crm.data?.newInquiries, "/admin/inquiries?status=NEW"],
            ["New leads", crm.data?.newLeads, "/admin/leads?stage=NEW"],
            ["Active clients", crm.data?.activeClients, "/admin/clients"],
          ].map(([label, value, to]) => (
            <Link key={label} to={to} className="group">
              <Card className="p-5 transition group-hover:border-amber-500/30 group-hover:bg-[var(--bg-surface-subtle)]">
                <p className="text-xs font-medium text-[var(--text-muted)]">{label}</p>
                {crm.isLoading ? (
                  <Skeleton className="mt-3 h-8 w-16" />
                ) : crm.isError ? (
                  <p className="mt-2 text-3xl font-semibold text-rose-400">—</p>
                ) : (
                  <p className="mt-2 text-3xl font-semibold text-[var(--text-primary)]">{value ?? 0}</p>
                )}
                <p className="mt-2 text-xs text-[var(--text-muted)]">
                  {label === "New leads" ? "Leads awaiting first contact" : "Updated from stored business records"}
                </p>
              </Card>
            </Link>
          ))}
        </div>
        <Card className="p-5">
          <div className="mb-4">
            <h3 className="font-semibold text-[var(--text-primary)]">New leads and client conversions</h3>
            <p className="mt-1 text-xs text-[var(--text-muted)]">Monthly activity for the last six months</p>
          </div>
          {crm.isLoading ? (
            <div className="space-y-3"><Skeleton className="h-52" /></div>
          ) : crm.isError ? (
            <EmptyState
              title="Conversion trend is unavailable"
              description={apiErrorMessage(crm.error, "The CRM summary could not be loaded.")}
            />
          ) : crm.data?.conversionTrend?.length ? (
            <div className="h-60 w-full" role="img" aria-label="Monthly new leads and client conversions chart">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={crm.data.conversionTrend} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid stroke="rgba(255,255,255,.07)" vertical={false} />
                  <XAxis dataKey="month" tickFormatter={(value) => value.slice(5)} tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: "#181818", border: "1px solid rgba(255,255,255,.12)", borderRadius: 12, color: "#e2e8f0" }} labelStyle={{ color: "#fcd34d" }} />
                  <Bar dataKey="newLeads" name="New leads" stackId="activity" fill="#eab308" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="conversions" name="Conversions" stackId="activity" fill="#a1a1aa" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState
              title="No conversion activity recorded"
              description="Monthly lead and client conversions will be charted here as records are created."
            />
          )}
        </Card>
      </section>

      <motion.div variants={itemVariants} className="grid gap-5 xl:grid-cols-[1.4fr_.8fr]">
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-4">
            <div>
              <h2 className="font-semibold text-[var(--text-primary)]">Recent activity</h2>
              <p className="mt-1 text-xs text-[var(--text-muted)]">Latest changes recorded for this workspace</p>
            </div>
            <Link to="/admin/audit" className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 hover:text-amber-500">
              View log <ArrowUpRight size={14} />
            </Link>
          </div>
          {audit.isLoading ? (
            <div className="space-y-3 p-5"><Skeleton /><Skeleton /><Skeleton /></div>
          ) : audit.isError ? (
            <EmptyState
              title="Activity is unavailable"
              description={apiErrorMessage(audit.error, "The audit service could not be reached. Try again in a moment.")}
            />
          ) : audit.data?.content?.length ? (
            <div className="divide-y divide-[var(--border-subtle)]">
              {audit.data.content.slice(0, 5).map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-4 px-5 py-4">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[var(--text-secondary)]">{item.action.replaceAll("_", " ").toLowerCase()}</p>
                    <p className="mt-1 truncate text-xs text-[var(--text-muted)]">{item.entityType}{item.entityId ? ` · ${item.entityId}` : ""}</p>
                  </div>
                  <time className="shrink-0 text-xs text-[var(--text-muted)]">{new Date(item.createdAt).toLocaleDateString()}</time>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="No activity yet" description="Sign-ins, password changes and media updates will appear here." />
          )}
        </Card>
        <Card className="p-5">
          <div className="mb-4 flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl border border-amber-500/20 bg-amber-500/10 text-amber-600">
              <ShieldCheck size={18} />
            </span>
            <div>
              <h2 className="font-semibold text-[var(--text-primary)]">Secure by default</h2>
              <p className="mt-1 text-xs text-[var(--text-muted)]">Session controls</p>
            </div>
          </div>
          <ul className="space-y-3 text-sm text-[var(--text-muted)]">
            <li className="flex items-start gap-2"><span className="mt-1.5 size-1.5 rounded-full bg-emerald-300" />Short lived access token held in memory</li>
            <li className="flex items-start gap-2"><span className="mt-1.5 size-1.5 rounded-full bg-emerald-300" />Rotating refresh token in an HTTP only cookie</li>
            <li className="flex items-start gap-2"><span className="mt-1.5 size-1.5 rounded-full bg-emerald-300" />Audit trail for sensitive admin actions</li>
          </ul>
          {media.isError && <p role="alert" className="mt-4 text-xs text-rose-600">Media totals could not be loaded.</p>}
        </Card>
      </motion.div>
    </motion.div>
  );
}
