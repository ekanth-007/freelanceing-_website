import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity,
  Aperture,
  BarChart3,
  Bell,
  BookOpenText,
  BriefcaseBusiness,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  Code2,
  FileImage,
  FolderGit2,
  FolderKanban,
  GitBranch,
  Inbox,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Menu,
  Receipt,
  Settings2,
  Shield,
  Star,
  Trash2,
  UserRound,
  UsersRound,
  WalletCards,
  Workflow,
  X,
} from "lucide-react";
import { useAuth } from "../auth/AuthContext.jsx";
import { apiClient, getAccessToken } from "../lib/api.js";
import { Breadcrumb, useToast } from "./ui.jsx";

export const ADMIN_NAV_GROUPS = [
  {
    group: "Overview",
    items: [
      { to: "/admin", label: "Overview", icon: LayoutDashboard, end: true },
      { to: "/admin/analytics", label: "Analytics", icon: BarChart3 },
    ],
  },
  {
    group: "CRM & Inquiries",
    items: [
      { to: "/admin/inquiries", label: "Inquiries", icon: Inbox },
      { to: "/admin/leads", label: "Lead Pipeline", icon: GitBranch },
      { to: "/admin/clients", label: "Clients", icon: UsersRound },
    ],
  },
  {
    group: "Work & Delivery",
    items: [
      { to: "/admin/projects", label: "Projects & Tasks", icon: FolderGit2 },
    ],
  },
  {
    group: "Finance & Billing",
    items: [
      { to: "/admin/finance", label: "Finance & Invoicing", icon: Receipt },
    ],
  },
  {
    group: "Content & CMS",
    items: [
      { to: "/admin/services", label: "Services", icon: BriefcaseBusiness },
      { to: "/admin/portfolio", label: "Portfolio", icon: FolderKanban },
      { to: "/admin/blog", label: "Blog", icon: BookOpenText },
      { to: "/admin/pricing", label: "Pricing", icon: WalletCards },
      { to: "/admin/testimonials", label: "Testimonials", icon: Star },
      { to: "/admin/content", label: "FAQs & Process", icon: Workflow },
      { to: "/admin/technologies", label: "Technologies", icon: Code2 },
      { to: "/admin/media", label: "Media Library", icon: FileImage },
    ],
  },
  {
    group: "System & Settings",
    items: [
      { to: "/admin/profile", label: "Profile & Bio", icon: UserRound },
      { to: "/admin/settings/website", label: "Website Settings", icon: Settings2 },
      { to: "/admin/account", label: "Account & Security", icon: KeyRound },
      { to: "/admin/audit", label: "Audit Log", icon: Activity },
    ],
  },
];

const ROUTE_LABELS = {
  "/admin": "Overview",
  "/admin/analytics": "Analytics & BI",
  "/admin/inquiries": "Inquiries",
  "/admin/leads": "Lead Pipeline",
  "/admin/clients": "Clients",
  "/admin/projects": "Projects & Tasks",
  "/admin/finance": "Finance & Invoicing",
  "/admin/services": "Services",
  "/admin/portfolio": "Portfolio",
  "/admin/blog": "Blog Articles",
  "/admin/pricing": "Pricing Packages",
  "/admin/testimonials": "Testimonials",
  "/admin/content": "FAQs & Process",
  "/admin/technologies": "Technologies",
  "/admin/media": "Media Library",
  "/admin/profile": "Profile & Experience",
  "/admin/settings/website": "Website Settings",
  "/admin/audit": "Audit Log",
  "/admin/account": "Account & Security",
  "/admin/change-password": "Change Password",
};

function formatRelativeTime(value) {
  if (!value) return "";
  const ms = Date.now() - new Date(value).getTime();
  if (!Number.isFinite(ms) || ms < 45_000) return "Just now";
  const mins = Math.floor(ms / 60_000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(value).toLocaleDateString();
}

const NOTIF_TONE_CLASSES = {
  danger: {
    wrap: "border-rose-500/25 bg-rose-500/5 hover:border-rose-500/45",
    title: "text-rose-600",
    dot: "bg-rose-500",
  },
  warning: {
    wrap: "border-amber-500/25 bg-amber-500/5 hover:border-amber-500/45",
    title: "text-amber-700",
    dot: "bg-amber-500",
  },
  success: {
    wrap: "border-emerald-500/25 bg-emerald-500/5 hover:border-emerald-500/45",
    title: "text-emerald-700",
    dot: "bg-emerald-500",
  },
  info: {
    wrap: "border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/60 hover:border-[var(--border-strong)]",
    title: "text-[var(--text-primary)]",
    dot: "bg-sky-500",
  },
};

export default function AdminLayout() {
  const { admin, logout } = useAuth();
  const queryClient = useQueryClient();
  const toast = useToast();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notificationFilter, setNotificationFilter] = useState("all");
  const [streamConnected, setStreamConnected] = useState(false);
  const notificationsRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const root = document.documentElement;
    const prevTheme = root.getAttribute("data-theme");
    const prevColorScheme = root.style.colorScheme;
    root.setAttribute("data-theme", "light");
    root.style.colorScheme = "light";
    return () => {
      if (prevTheme === null) root.removeAttribute("data-theme");
      else root.setAttribute("data-theme", prevTheme);
      root.style.colorScheme = prevColorScheme;
    };
  }, []);

  // Close notification dropdown on outside click or Escape key
  useEffect(() => {
    if (!notificationsOpen) return undefined;
    const handleClickOutside = (event) => {
      if (notificationsRef.current && !notificationsRef.current.contains(event.target)) {
        setNotificationsOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setNotificationsOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [notificationsOpen]);

  const notificationsQuery = useQuery({
    queryKey: ["admin-notifications"],
    queryFn: async () => (await apiClient.get("/admin/notifications?limit=25")).data.data,
    refetchInterval: streamConnected ? 60_000 : 30_000,
    staleTime: 15_000,
  });

  const overdueInvoices = useQuery({
    queryKey: ["admin-overdue-invoices"],
    queryFn: async () => (await apiClient.get("/admin/invoices?status=OVERDUE&page=0&size=1")).data.data,
    staleTime: 60_000,
  });

  const adminId = admin?.id;
  // Real-time Server-Sent Events subscription using Authorization Bearer header
  useEffect(() => {
    const token = getAccessToken();
    if (!adminId || !token || typeof globalThis.fetch !== "function" || typeof globalThis.ReadableStream === "undefined") {
      return undefined;
    }
    const baseURL = import.meta.env.VITE_API_BASE_URL ?? "/api/v1";
    const streamUrl = `${baseURL.replace(/\/$/, "")}/admin/notifications/stream`;
    let active = true;
    let controller = null;
    let retryTimer = null;

    async function connect() {
      if (!active) return;
      const latestToken = getAccessToken();
      if (!latestToken) return;
      controller = new globalThis.AbortController();
      try {
        const response = await globalThis.fetch(streamUrl, {
          headers: { Authorization: `Bearer ${latestToken}`, Accept: "text/event-stream" },
          credentials: "include",
          signal: controller.signal,
        });
        if (!response.ok || !response.body) {
          throw new Error(`SSE status ${response.status}`);
        }
        if (active) setStreamConnected(true);

        const reader = response.body.getReader();
        const decoder = new globalThis.TextDecoder();
        let buffer = "";

        while (active) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const frames = buffer.split("\n\n");
          buffer = frames.pop() || "";

          for (const frame of frames) {
            const lines = frame.split("\n");
            let eventName = "message";
            const dataLines = [];
            for (const line of lines) {
              if (line.startsWith("event:")) eventName = line.slice(6).trim();
              else if (line.startsWith("data:")) dataLines.push(line.slice(5).trim());
            }
            if (eventName === "notification" && dataLines.length > 0) {
              try {
                const incoming = JSON.parse(dataLines.join("\n"));
                queryClient.setQueryData(["admin-notifications"], (prev) => {
                  const prevItems = Array.isArray(prev?.items) ? prev.items : [];
                  if (prevItems.some((item) => item.id === incoming.id)) return prev;
                  return {
                    items: [incoming, ...prevItems].slice(0, 25),
                    unreadCount: (prev?.unreadCount ?? 0) + (incoming.read ? 0 : 1),
                  };
                });
                toast(incoming.title, incoming.tone === "danger" ? "error" : "success");
              } catch {
                queryClient.invalidateQueries({ queryKey: ["admin-notifications"] });
              }
            }
          }
        }
      } catch (err) {
        if (err?.name === "AbortError") return;
      } finally {
        if (active) {
          setStreamConnected(false);
          retryTimer = setTimeout(connect, 10_000);
        }
      }
    }

    connect();

    return () => {
      active = false;
      setStreamConnected(false);
      if (retryTimer) clearTimeout(retryTimer);
      if (controller) controller.abort();
    };
  }, [adminId, queryClient, toast]);

  const markReadMutation = useMutation({
    mutationFn: async (id) => (await apiClient.patch(`/admin/notifications/${id}/read`)).data.data,
    onSuccess: (result, id) => {
      queryClient.setQueryData(["admin-notifications"], (prev) => {
        if (!prev) return prev;
        return {
          items: (prev.items || []).map((item) => (item.id === id ? { ...item, read: true, readAt: result?.item?.readAt || new Date().toISOString() } : item)),
          unreadCount: result?.unreadCount ?? Math.max((prev.unreadCount ?? 1) - 1, 0),
        };
      });
    },
  });

  const markAllReadMutation = useMutation({
    mutationFn: async () => (await apiClient.patch("/admin/notifications/read-all")).data.data,
    onSuccess: () => {
      queryClient.setQueryData(["admin-notifications"], (prev) => {
        if (!prev) return prev;
        return {
          items: (prev.items || []).map((item) => ({ ...item, read: true })),
          unreadCount: 0,
        };
      });
    },
  });

  const deleteNotificationMutation = useMutation({
    mutationFn: async (id) => (await apiClient.delete(`/admin/notifications/${id}`)).data.data,
    onSuccess: (result, id) => {
      queryClient.setQueryData(["admin-notifications"], (prev) => {
        if (!prev) return prev;
        return {
          items: (prev.items || []).filter((item) => item.id !== id),
          unreadCount: result?.unreadCount ?? prev.unreadCount ?? 0,
        };
      });
    },
  });

  const clearReadMutation = useMutation({
    mutationFn: async () => (await apiClient.delete("/admin/notifications/clear-read")).data.data,
    onSuccess: (result) => {
      queryClient.setQueryData(["admin-notifications"], (prev) => {
        if (!prev) return prev;
        return {
          items: (prev.items || []).filter((item) => !item.read),
          unreadCount: result?.unreadCount ?? prev.unreadCount ?? 0,
        };
      });
    },
  });

  const allNotifications = useMemo(
    () => notificationsQuery.data?.items || [],
    [notificationsQuery.data?.items],
  );
  const visibleNotifications = useMemo(
    () => (notificationFilter === "unread" ? allNotifications.filter((n) => !n.read) : allNotifications),
    [allNotifications, notificationFilter],
  );
  const unreadCount = notificationsQuery.data?.unreadCount ?? 0;
  const overdueCount = overdueInvoices.data?.totalElements ?? 0;
  const hasReadItems = allNotifications.some((n) => n.read);
  const alertsLoading = notificationsQuery.isLoading;
  const alertsError = notificationsQuery.isError;

  const handleNotificationOpen = useCallback(
    (item) => {
      if (!item.read) {
        markReadMutation.mutate(item.id);
      }
      setNotificationsOpen(false);
    },
    [markReadMutation],
  );

  const breadcrumbs = useMemo(() => {
    const path = location.pathname;
    if (path === "/admin") {
      return [{ label: "Dashboard" }];
    }
    const currentLabel = ROUTE_LABELS[path] || path.split("/").pop().replace(/-/g, " ");
    return [
      { label: "Dashboard", to: "/admin" },
      { label: currentLabel.charAt(0).toUpperCase() + currentLabel.slice(1) },
    ];
  }, [location.pathname]);

  async function signOut() {
    try {
      await logout();
    } catch {
      // Local auth state is cleared even if the API is unreachable.
    } finally {
      navigate("/admin/login", { replace: true });
    }
  }

  return (
    <div data-theme="light" className="admin-plane min-h-screen text-[var(--text-primary)]" style={{ colorScheme: "light" }}>
      {/* Mobile Top Header */}
      <div className="fixed inset-x-0 top-0 z-30 flex h-16 items-center justify-between border-b border-white/[0.08] bg-[#0d0d0d]/95 px-4 backdrop-blur-xl md:hidden text-white">
        <button
          onClick={() => setMobileOpen((value) => !value)}
          className="grid size-10 place-items-center rounded-xl border border-white/10 text-zinc-300"
          aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
        >
          {mobileOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
        <Link to="/admin" className="flex items-center gap-2 text-sm font-semibold text-white">
          <span className="grid size-7 place-items-center rounded-lg bg-[var(--color-accent)] text-[var(--color-accent-ink)] shadow-sm">
            <Aperture size={15} />
          </span>
          Freelance OS
        </Link>
        <span className="size-10" aria-hidden="true" />
      </div>

      <div className="flex min-h-screen pt-16 md:pt-0">
        {/* Mobile Backdrop */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.button
              key="mobile-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-30 bg-black/70 md:hidden"
              aria-label="Close navigation"
              onClick={() => setMobileOpen(false)}
            />
          )}
        </AnimatePresence>

        {/* Sidebar (Neutral Charcoal Anchor) */}
        <aside
          className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r border-white/[0.08] bg-[#0d0d0d] text-zinc-200 transition-[width,transform] duration-200 md:sticky md:top-0 md:h-screen md:translate-x-0 ${
            collapsed ? "w-[80px]" : "w-64"
          } ${mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}`}
        >
          {/* Brand Logo Header */}
          <div
            className={`hidden h-16 items-center border-b border-white/[0.08] px-5 md:flex ${
              collapsed ? "justify-center px-2" : "gap-3"
            }`}
          >
            <Link to="/admin" className="flex items-center gap-2.5">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[var(--color-accent)] text-[var(--color-accent-ink)] shadow-sm">
                <Aperture size={18} />
              </span>
              {!collapsed && (
                <div>
                  <p className="text-sm font-semibold tracking-tight text-white">Freelance OS</p>
                  <p className="text-[10px] uppercase tracking-wider text-zinc-400">Mission Control</p>
                </div>
              )}
            </Link>
          </div>

          {/* Grouped Navigation */}
          <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
            {ADMIN_NAV_GROUPS.map(({ group, items }) => (
              <div key={group} className="space-y-1">
                {!collapsed && (
                  <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                    {group}
                  </p>
                )}
                <nav aria-label={group} className="space-y-0.5">
                  {items.map(({ to, label, icon: Icon, end }) => (
                    <NavLink
                      key={to}
                      to={to}
                      end={end}
                      onClick={() => setMobileOpen(false)}
                      title={collapsed ? label : undefined}
                      className={({ isActive }) =>
                        `flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium transition ${
                          isActive
                            ? "bg-white/[0.1] font-semibold text-white ring-1 ring-white/15 shadow-sm"
                            : "text-zinc-400 hover:bg-white/[0.06] hover:text-white"
                        } ${collapsed ? "justify-center px-2 py-2.5" : ""}`
                      }
                    >
                      <Icon size={16} className="shrink-0" />
                      {!collapsed && <span className="truncate">{label}</span>}
                    </NavLink>
                  ))}
                </nav>
              </div>
            ))}
          </div>

          {/* User Account Card */}
          <div className="border-t border-white/[0.08] p-3">
            <div
              className={`rounded-xl border border-white/[0.08] bg-white/[0.04] p-2.5 ${
                collapsed ? "text-center" : ""
              }`}
            >
              <div className={`flex items-center ${collapsed ? "justify-center" : "gap-2.5"}`}>
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[var(--color-accent)] text-xs font-bold text-[var(--color-accent-ink)] shadow-sm">
                  {admin?.email?.slice(0, 1).toUpperCase() || "A"}
                </span>
                {!collapsed && (
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-white">
                      {admin?.email || "admin@freelance.local"}
                    </p>
                    <p className="flex items-center gap-1 text-[10px] text-zinc-400">
                      <Shield size={10} className="text-emerald-400" /> Solo Developer
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Sign Out & Collapse Trigger */}
            <div className="mt-2 flex items-center gap-1">
              <button
                type="button"
                className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-zinc-400 transition hover:bg-white/[0.06] hover:text-white cursor-pointer ${
                  collapsed ? "w-full justify-center px-0" : "flex-1 justify-start text-xs font-medium"
                }`}
                onClick={signOut}
                title="Sign out"
              >
                <LogOut size={14} />
                {!collapsed && "Sign out"}
              </button>
              <button
                type="button"
                onClick={() => setCollapsed((v) => !v)}
                className="hidden size-8 place-items-center rounded-lg text-zinc-400 transition hover:bg-white/[0.06] hover:text-white md:grid cursor-pointer"
                aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              >
                {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
              </button>
            </div>
          </div>
        </aside>

        {/* Main Content Area (Layered Obsidian Canvas) */}
        <div className="admin-canvas min-w-0 flex-1 flex flex-col">
          {/* Topbar Header */}
          <header className="sticky top-0 z-20 hidden h-16 items-center justify-between border-b border-[var(--admin-topbar-border)] bg-[var(--admin-topbar-bg)] px-8 backdrop-blur-xl md:flex">
            {/* Breadcrumb Trail */}
            <Breadcrumb items={breadcrumbs} />

            {/* Topbar Actions */}
            <div className="flex items-center gap-3">
              {/* Real-time Notification Center */}
              <div className="relative" ref={notificationsRef}>
                <button
                  type="button"
                  onClick={() => setNotificationsOpen((v) => !v)}
                  className="relative grid size-9 place-items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                  aria-label="View notifications"
                  aria-expanded={notificationsOpen}
                  aria-haspopup="true"
                  title={unreadCount > 0 ? `${unreadCount} unread notification${unreadCount === 1 ? "" : "s"}` : "No unread notifications"}
                >
                  <Bell size={16} />
                  {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 grid min-w-4 h-4 px-1 place-items-center rounded-full bg-rose-500 text-[9px] font-bold text-white tabular-nums">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  )}
                </button>

                <AnimatePresence>
                  {notificationsOpen && (
                    <motion.div
                      key="notifications-dropdown"
                      initial={{ opacity: 0, scale: 0.95, y: -6 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: -6 }}
                      transition={{ duration: 0.18, ease: "easeOut" }}
                      className="absolute right-0 mt-2 w-[22rem] max-w-[calc(100vw-2rem)] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-4 shadow-xl z-50"
                    >
                      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[var(--border-subtle)]">
                        <div className="flex items-center gap-2">
                          <p className="text-xs font-semibold text-[var(--text-primary)]">Notifications</p>
                          {unreadCount > 0 && (
                            <span className="rounded-full bg-rose-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-rose-600 tabular-nums">
                              {unreadCount}
                            </span>
                          )}
                        </div>
                        <span
                          className="inline-flex items-center gap-1.5 text-[10px] font-medium text-[var(--text-muted)]"
                          title={streamConnected ? "Real-time stream connected" : "Refreshing automatically every 30s"}
                        >
                          <span className={`size-1.5 rounded-full ${streamConnected ? "bg-emerald-500" : "bg-zinc-400"}`} />
                          {streamConnected ? "Live" : "Auto"}
                        </span>
                      </div>

                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-0.5 text-[10px] font-medium">
                          <button
                            type="button"
                            onClick={() => setNotificationFilter("all")}
                            className={`rounded-md px-2 py-1 transition ${
                              notificationFilter === "all"
                                ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm"
                                : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                            }`}
                          >
                            All
                          </button>
                          <button
                            type="button"
                            onClick={() => setNotificationFilter("unread")}
                            className={`rounded-md px-2 py-1 transition ${
                              notificationFilter === "unread"
                                ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm"
                                : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                            }`}
                          >
                            Unread
                          </button>
                        </div>

                        <div className="flex items-center gap-2 text-[10px] font-medium">
                          {unreadCount > 0 && (
                            <button
                              type="button"
                              onClick={() => markAllReadMutation.mutate()}
                              disabled={markAllReadMutation.isPending}
                              className="inline-flex items-center gap-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-50"
                            >
                              <CheckCheck size={12} />
                              Read all
                            </button>
                          )}
                          {hasReadItems && (
                            <button
                              type="button"
                              onClick={() => clearReadMutation.mutate()}
                              disabled={clearReadMutation.isPending}
                              className="inline-flex items-center gap-1 text-[var(--text-muted)] hover:text-rose-600 disabled:opacity-50"
                            >
                              <Trash2 size={11} />
                              Clear
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="mt-3 max-h-80 space-y-2 overflow-y-auto pr-0.5 text-xs">
                        {alertsLoading ? (
                          <p className="py-4 text-center text-[var(--text-muted)]">Loading notifications…</p>
                        ) : alertsError ? (
                          <p className="py-4 text-center text-rose-500">Could not load notifications right now.</p>
                        ) : visibleNotifications.length > 0 ? (
                          visibleNotifications.map((item) => {
                            const tone = NOTIF_TONE_CLASSES[item.tone] || NOTIF_TONE_CLASSES.info;
                            return (
                              <div
                                key={item.id}
                                className={`group relative flex items-start gap-2 rounded-lg border p-2.5 transition ${tone.wrap} ${item.read ? "opacity-70" : ""}`}
                              >
                                <span
                                  aria-hidden="true"
                                  className={`mt-1.5 size-2 shrink-0 rounded-full ${item.read ? "bg-transparent ring-1 ring-[var(--border-strong)]" : tone.dot}`}
                                />
                                <Link
                                  to={item.link || "/admin"}
                                  onClick={() => handleNotificationOpen(item)}
                                  className="min-w-0 flex-1"
                                >
                                  <p className={`font-semibold leading-snug ${tone.title}`}>
                                    {item.title}
                                  </p>
                                  {item.message && (
                                    <p className="mt-0.5 text-[11px] leading-snug text-[var(--text-muted)] break-words">
                                      {item.message}
                                    </p>
                                  )}
                                  <p className="mt-1 text-[10px] text-[var(--text-muted)]">
                                    {formatRelativeTime(item.createdAt)}
                                  </p>
                                </Link>
                                <button
                                  type="button"
                                  onClick={() => deleteNotificationMutation.mutate(item.id)}
                                  aria-label="Delete notification"
                                  title="Delete"
                                  className="shrink-0 rounded p-1 text-[var(--text-muted)] opacity-60 transition hover:bg-black/5 hover:text-rose-600 hover:opacity-100"
                                >
                                  <X size={12} />
                                </button>
                              </div>
                            );
                          })
                        ) : (
                          <p className="py-6 text-center text-[var(--text-muted)]">
                            {notificationFilter === "unread"
                              ? "No unread notifications."
                              : "All caught up — no notifications yet."}
                          </p>
                        )}
                      </div>

                      {overdueCount > 0 && (
                        <Link
                          to="/admin/finance"
                          onClick={() => setNotificationsOpen(false)}
                          className="mt-3 block rounded-lg border border-rose-500/20 bg-rose-500/5 px-3 py-2 text-[11px] font-medium text-rose-600 transition hover:border-rose-500/40"
                        >
                          {overdueCount} overdue invoice{overdueCount === 1 ? "" : "s"} — view Finance →
                        </Link>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </header>

          {/* Viewport Content */}
          <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 md:px-8">
            <Suspense fallback={<AdminContentSkeleton />}>
              <AnimatePresence mode="wait">
                <motion.div
                  key={location.pathname}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                >
                  <Outlet />
                </motion.div>
              </AnimatePresence>
            </Suspense>
          </main>
        </div>
      </div>
    </div>
  );
}

function AdminContentSkeleton() {
  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Loading page content">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-4 w-28 rounded bg-[var(--border-subtle)]" />
          <div className="h-8 w-64 rounded-lg bg-[var(--border-subtle)]" />
        </div>
        <div className="h-9 w-24 rounded-xl bg-[var(--border-subtle)]" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="h-28 rounded-2xl bg-[var(--border-subtle)]/70" />
        <div className="h-28 rounded-2xl bg-[var(--border-subtle)]/70" />
        <div className="h-28 rounded-2xl bg-[var(--border-subtle)]/70" />
        <div className="h-28 rounded-2xl bg-[var(--border-subtle)]/70" />
      </div>
      <div className="h-72 rounded-2xl bg-[var(--border-subtle)]/50" />
    </div>
  );
}
