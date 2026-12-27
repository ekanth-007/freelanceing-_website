 import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  FolderGit2,
  Layers,
  ListTodo,
  Paperclip,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { Badge, Button, Card, EmptyState, Input, Modal, Skeleton } from "../components/ui.jsx";
import { apiClient, apiErrorMessage } from "../lib/api.js";

const read = async (path) => (await apiClient.get(path)).data.data;

const blankProject = {
  clientId: "",
  name: "",
  slug: "",
  description: "",
  status: "PLANNED",
  budgetAmount: "",
  budgetCurrency: "INR",
  startDate: "",
  targetDate: "",
};

const blankMilestone = {
  title: "",
  description: "",
  dueDate: "",
  status: "PENDING",
  amount: "",
  displayOrder: 0,
};

const blankTask = {
  milestoneId: "",
  title: "",
  description: "",
  status: "TODO",
  priority: "MEDIUM",
  dueDate: "",
  displayOrder: 0,
};

const blankDocument = {
  mediaFileId: "",
  documentName: "",
  documentType: "OTHER",
  notes: "",
};

function statusTone(status) {
  switch (status) {
    case "COMPLETED":
    case "DONE":
      return "green";
    case "IN_PROGRESS":
      return "sky";
    case "PLANNED":
    case "PENDING":
    case "TODO":
      return "slate";
    case "ON_HOLD":
    case "BLOCKED":
      return "amber";
    case "CANCELLED":
      return "rose";
    default:
      return "slate";
  }
}

function priorityTone(priority) {
  switch (priority) {
    case "URGENT":
      return "rose";
    case "HIGH":
      return "amber";
    case "MEDIUM":
      return "sky";
    case "LOW":
    default:
      return "slate";
  }
}

export default function ProjectManagementPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [clientFilter, setClientFilter] = useState("");

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);

  const [activeProjectId, setActiveProjectId] = useState(null);
  const [activeTab, setActiveTab] = useState("milestones"); // milestones | tasks | documents

  const [milestoneModalOpen, setMilestoneModalOpen] = useState(false);
  const [editingMilestone, setEditingMilestone] = useState(null);

  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const [docModalOpen, setDocModalOpen] = useState(false);

  // Queries
  const { data: clientsData } = useQuery({
    queryKey: ["admin", "clients", "options"],
    queryFn: () => read("/admin/clients?size=100"),
  });
  const clientList = clientsData?.content || [];

  const { data: projectsData, isLoading } = useQuery({
    queryKey: ["admin", "projects", { search, statusFilter, clientFilter }],
    queryFn: () => {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (statusFilter) params.set("status", statusFilter);
      if (clientFilter) params.set("clientId", clientFilter);
      const query = params.toString();
      return read(`/admin/projects${query ? `?${query}` : ""}`);
    },
  });
  const projectList = projectsData?.content || [];

  const { data: activeProjectDetail, isLoading: isLoadingDetail } = useQuery({
    queryKey: ["admin", "projects", activeProjectId],
    queryFn: () => read(`/admin/projects/${activeProjectId}`),
    enabled: !!activeProjectId,
  });

  const { data: mediaFilesData } = useQuery({
    queryKey: ["admin", "media", "options"],
    queryFn: () => read("/admin/media?size=100"),
    enabled: docModalOpen,
  });
  const mediaList = mediaFilesData?.content || [];

  // Mutations
  const saveProjectMutation = useMutation({
    mutationFn: async (payload) => {
      if (editingProject?.id) {
        return (await apiClient.put(`/admin/projects/${editingProject.id}`, payload)).data;
      }
      return (await apiClient.post("/admin/projects", payload)).data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "projects"] });
      setEditorOpen(false);
      setEditingProject(null);
    },
  });

  const deleteProjectMutation = useMutation({
    mutationFn: (id) => apiClient.delete(`/admin/projects/${id}`),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "projects"] });
      if (activeProjectId === id) setActiveProjectId(null);
    },
  });

  const saveMilestoneMutation = useMutation({
    mutationFn: async ({ projectId, milestoneId, payload }) => {
      if (milestoneId) {
        return (await apiClient.put(`/admin/projects/${projectId}/milestones/${milestoneId}`, payload)).data;
      }
      return (await apiClient.post(`/admin/projects/${projectId}/milestones`, payload)).data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "projects", activeProjectId] });
      queryClient.invalidateQueries({ queryKey: ["admin", "projects"] });
      setMilestoneModalOpen(false);
      setEditingMilestone(null);
    },
  });

  const deleteMilestoneMutation = useMutation({
    mutationFn: ({ projectId, milestoneId }) =>
      apiClient.delete(`/admin/projects/${projectId}/milestones/${milestoneId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "projects", activeProjectId] });
      queryClient.invalidateQueries({ queryKey: ["admin", "projects"] });
    },
  });

  const saveTaskMutation = useMutation({
    mutationFn: async ({ projectId, taskId, payload }) => {
      if (taskId) {
        return (await apiClient.put(`/admin/projects/${projectId}/tasks/${taskId}`, payload)).data;
      }
      return (await apiClient.post(`/admin/projects/${projectId}/tasks`, payload)).data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "projects", activeProjectId] });
      queryClient.invalidateQueries({ queryKey: ["admin", "projects"] });
      setTaskModalOpen(false);
      setEditingTask(null);
    },
  });

  const toggleTaskStatusMutation = useMutation({
    mutationFn: ({ projectId, taskId, status }) =>
      apiClient.patch(`/admin/projects/${projectId}/tasks/${taskId}/status`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "projects", activeProjectId] });
      queryClient.invalidateQueries({ queryKey: ["admin", "projects"] });
    },
  });

  const deleteTaskMutation = useMutation({
    mutationFn: ({ projectId, taskId }) =>
      apiClient.delete(`/admin/projects/${projectId}/tasks/${taskId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "projects", activeProjectId] });
      queryClient.invalidateQueries({ queryKey: ["admin", "projects"] });
    },
  });

  const attachDocMutation = useMutation({
    mutationFn: ({ projectId, payload }) =>
      apiClient.post(`/admin/projects/${projectId}/documents`, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "projects", activeProjectId] });
      setDocModalOpen(false);
    },
  });

  const deleteDocMutation = useMutation({
    mutationFn: ({ projectId, documentId }) =>
      apiClient.delete(`/admin/projects/${projectId}/documents/${documentId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "projects", activeProjectId] });
    },
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">Client Projects & Delivery</h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Track client scopes, milestones, task progress, and associated contracts and deliverables.
          </p>
        </div>
        <Button
          onClick={() => {
            setEditingProject(null);
            setEditorOpen(true);
          }}
          className="flex items-center gap-2"
        >
          <Plus size={16} /> New Project
        </Button>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 size-4 text-[var(--text-muted)]" />
            <input
              type="text"
              placeholder="Search projects by name, slug or description…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] py-2 pl-9 pr-3 text-sm text-[var(--text-primary)] placeholder-slate-500 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
          >
            <option value="" className="bg-[#0b0d19]">All Statuses</option>
            <option value="PLANNED" className="bg-[#0b0d19]">Planned</option>
            <option value="IN_PROGRESS" className="bg-[#0b0d19]">In Progress</option>
            <option value="ON_HOLD" className="bg-[#0b0d19]">On Hold</option>
            <option value="COMPLETED" className="bg-[#0b0d19]">Completed</option>
            <option value="CANCELLED" className="bg-[#0b0d19]">Cancelled</option>
          </select>
          <select
            value={clientFilter}
            onChange={(e) => setClientFilter(e.target.value)}
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
          >
            <option value="" className="bg-[#0b0d19]">All Clients</option>
            {clientList.map((c) => (
              <option key={c.id} value={c.id} className="bg-[#0b0d19]">
                {c.displayName}
              </option>
            ))}
          </select>
        </div>
      </Card>

      {/* Main Layout: Project List + Project Details Panel */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Column: Project List */}
        <div className={activeProjectId ? "lg:col-span-5" : "lg:col-span-12"}>
          <Card className="divide-y divide-[var(--border-subtle)] overflow-hidden">
            <div className="flex items-center justify-between p-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Projects ({projectList.length})
              </span>
            </div>
            {isLoading ? (
              <div className="space-y-3 p-4">
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
              </div>
            ) : projectList.length === 0 ? (
              <div className="p-8">
                <EmptyState
                  icon={FolderGit2}
                  title="No projects found"
                  description="Create your first client project or clear active filters."
                />
              </div>
            ) : (
              <div className="divide-y divide-[var(--border-subtle)]">
                {projectList.map((p) => {
                  const isSelected = p.id === activeProjectId;
                  const taskPercent = p.totalTasks > 0 ? Math.round((p.completedTasks / p.totalTasks) * 100) : 0;
                  return (
                    <div
                      key={p.id}
                      onClick={() => setActiveProjectId(isSelected ? null : p.id)}
                      className={`cursor-pointer p-4 transition hover:bg-[var(--bg-surface-subtle)] ${
                        isSelected ? "bg-amber-500/[0.08] ring-1 ring-inset ring-amber-500/20" : ""
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <h3 className="truncate text-sm font-semibold text-[var(--text-primary)]">{p.name}</h3>
                            <Badge tone={statusTone(p.status)}>{p.status}</Badge>
                          </div>
                          <p className="mt-1 truncate text-xs text-[var(--text-muted)]">
                            Client: <span className="text-[var(--text-secondary)]">{p.clientDisplayName}</span>
                          </p>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingProject(p);
                              setEditorOpen(true);
                            }}
                            className="rounded-lg p-1.5 text-[var(--text-muted)] transition hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)]"
                            title="Edit project"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (window.confirm(`Soft-delete "${p.name}"?`)) {
                                deleteProjectMutation.mutate(p.id);
                              }
                            }}
                            className="rounded-lg p-1.5 text-[var(--text-muted)] transition hover:bg-rose-500/10 hover:text-rose-400"
                            title="Delete project"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>

                      {/* Progress & Meta info */}
                      <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-[var(--text-muted)]">
                        <div>
                          <span>Tasks: </span>
                          <span className="font-medium text-[var(--text-secondary)]">
                            {p.completedTasks}/{p.totalTasks} ({taskPercent}%)
                          </span>
                        </div>
                        <div>
                          <span>Milestones: </span>
                          <span className="font-medium text-[var(--text-secondary)]">
                            {p.completedMilestones}/{p.totalMilestones}
                          </span>
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-surface-subtle)]">
                        <div
                          className="h-full bg-gradient-to-r from-amber-500 to-zinc-500 transition-all duration-300"
                          style={{ width: `${taskPercent}%` }}
                        />
                      </div>

                      {p.budgetAmount && (
                        <div className="mt-2 text-right text-xs font-medium text-emerald-400">
                          {p.budgetCurrency} {Number(p.budgetAmount).toLocaleString()}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>

        {/* Right Column: Project Workspace Detail (Milestones / Tasks / Documents) */}
        {activeProjectId && (
          <div className="lg:col-span-7">
            <Card className="overflow-hidden">
              {isLoadingDetail || !activeProjectDetail ? (
                <div className="space-y-4 p-6">
                  <Skeleton className="h-8 w-1/3" />
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-40 w-full" />
                </div>
              ) : (
                <div>
                  {/* Detail Header */}
                  <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/50 p-6">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2.5">
                          <h2 className="text-lg font-bold text-[var(--text-primary)]">{activeProjectDetail.name}</h2>
                          <Badge tone={statusTone(activeProjectDetail.status)}>
                            {activeProjectDetail.status}
                          </Badge>
                        </div>
                        <p className="mt-1 text-xs text-[var(--text-muted)]">
                          Client: <span className="text-amber-600 font-medium">{activeProjectDetail.clientDisplayName}</span>
                          {" • "}
                          Slug: <code className="text-[var(--text-secondary)]">/{activeProjectDetail.slug}</code>
                        </p>
                        {activeProjectDetail.description && (
                          <p className="mt-2 text-xs text-[var(--text-secondary)] line-clamp-2">
                            {activeProjectDetail.description}
                          </p>
                        )}
                      </div>
                      <div className="text-right">
                        {activeProjectDetail.budgetAmount && (
                          <div className="text-sm font-semibold text-emerald-400">
                            {activeProjectDetail.budgetCurrency}{" "}
                            {Number(activeProjectDetail.budgetAmount).toLocaleString()}
                          </div>
                        )}
                        {(activeProjectDetail.startDate || activeProjectDetail.targetDate) && (
                          <div className="mt-1 flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                            <Calendar size={12} />
                            {activeProjectDetail.startDate || "TBD"} → {activeProjectDetail.targetDate || "TBD"}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Workspace Tabs */}
                    <div className="mt-6 flex border-b border-[var(--border-subtle)]">
                      {[
                        { key: "milestones", label: `Milestones (${activeProjectDetail.milestones?.length || 0})`, icon: Layers },
                        { key: "tasks", label: `Tasks (${activeProjectDetail.tasks?.length || 0})`, icon: ListTodo },
                        { key: "documents", label: `Documents (${activeProjectDetail.documents?.length || 0})`, icon: Paperclip },
                      ].map(({ key, label, icon: TabIcon }) => (
                        <button
                          key={key}
                          onClick={() => setActiveTab(key)}
                          className={`flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-semibold transition ${
                            activeTab === key
                              ? "border-amber-500 text-amber-600"
                              : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                          }`}
                        >
                          <TabIcon size={14} />
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Tab Body */}
                  <div className="p-6">
                    {/* TAB: MILESTONES */}
                    {activeTab === "milestones" && (
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <span className="text-xs text-[var(--text-muted)]">Phases and deliverables</span>
                          <Button
                            size="sm"
                            onClick={() => {
                              setEditingMilestone(null);
                              setMilestoneModalOpen(true);
                            }}
                            className="flex items-center gap-1.5"
                          >
                            <Plus size={14} /> Add Milestone
                          </Button>
                        </div>
                        {activeProjectDetail.milestones?.length === 0 ? (
                          <EmptyState
                            icon={Layers}
                            title="No milestones yet"
                            description="Break this project down into delivery milestones."
                          />
                        ) : (
                          <div className="space-y-2">
                            {activeProjectDetail.milestones.map((m) => (
                              <div
                                key={m.id}
                                className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3 text-xs"
                              >
                                <div className="min-w-0 flex-1 pr-3">
                                  <div className="flex items-center gap-2">
                                    <span className="font-semibold text-[var(--text-primary)]">{m.title}</span>
                                    <Badge tone={statusTone(m.status)}>{m.status}</Badge>
                                    {m.amount && (
                                      <span className="text-emerald-400">
                                        ₹{Number(m.amount).toLocaleString()}
                                      </span>
                                    )}
                                  </div>
                                  {m.description && (
                                    <p className="mt-1 text-[var(--text-muted)]">{m.description}</p>
                                  )}
                                  {m.dueDate && (
                                    <p className="mt-1 flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                                      <Clock size={11} /> Due: {m.dueDate}
                                    </p>
                                  )}
                                </div>
                                <div className="flex items-center gap-1">
                                  <button
                                    onClick={() => {
                                      setEditingMilestone(m);
                                      setMilestoneModalOpen(true);
                                    }}
                                    className="rounded p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                                  >
                                    <Pencil size={13} />
                                  </button>
                                  <button
                                    onClick={() => {
                                      if (window.confirm(`Delete milestone "${m.title}"?`)) {
                                        deleteMilestoneMutation.mutate({
                                          projectId: activeProjectId,
                                          milestoneId: m.id,
                                        });
                                      }
                                    }}
                                    className="rounded p-1 text-[var(--text-muted)] hover:text-rose-400"
                                  >
                                    <Trash2 size={13} />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* TAB: TASKS */}
                    {activeTab === "tasks" && (
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <span className="text-xs text-[var(--text-muted)]">Work items</span>
                          <Button
                            size="sm"
                            onClick={() => {
                              setEditingTask(null);
                              setTaskModalOpen(true);
                            }}
                            className="flex items-center gap-1.5"
                          >
                            <Plus size={14} /> Add Task
                          </Button>
                        </div>
                        {activeProjectDetail.tasks?.length === 0 ? (
                          <EmptyState
                            icon={ListTodo}
                            title="No tasks yet"
                            description="Add development tasks or action items."
                          />
                        ) : (
                          <div className="space-y-2">
                            {activeProjectDetail.tasks.map((t) => (
                              <div
                                key={t.id}
                                className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3 text-xs"
                              >
                                <div className="flex items-start gap-3 min-w-0 flex-1 pr-3">
                                  <button
                                    onClick={() =>
                                      toggleTaskStatusMutation.mutate({
                                        projectId: activeProjectId,
                                        taskId: t.id,
                                        status: t.status === "DONE" ? "TODO" : "DONE",
                                      })
                                    }
                                    className={`mt-0.5 grid size-4 shrink-0 place-items-center rounded border transition ${
                                      t.status === "DONE"
                                        ? "border-emerald-500 bg-emerald-500 text-white"
                                        : "border-[var(--border-strong)] hover:border-amber-400"
                                    }`}
                                  >
                                    {t.status === "DONE" && <CheckCircle2 size={12} />}
                                  </button>
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-2 flex-wrap">
                                      <span
                                        className={`font-medium ${
                                          t.status === "DONE" ? "line-through text-[var(--text-muted)]" : "text-[var(--text-primary)]"
                                        }`}
                                      >
                                        {t.title}
                                      </span>
                                      <Badge tone={priorityTone(t.priority)}>{t.priority}</Badge>
                                      {t.milestoneTitle && (
                                        <span className="rounded bg-[var(--bg-surface-subtle)] px-1.5 py-0.5 text-[10px] text-amber-600">
                                          {t.milestoneTitle}
                                        </span>
                                      )}
                                    </div>
                                    {t.description && (
                                      <p className="mt-1 text-[var(--text-muted)]">{t.description}</p>
                                    )}
                                  </div>
                                </div>
                                <div className="flex items-center gap-1">
                                  <button
                                    onClick={() => {
                                      setEditingTask(t);
                                      setTaskModalOpen(true);
                                    }}
                                    className="rounded p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                                  >
                                    <Pencil size={13} />
                                  </button>
                                  <button
                                    onClick={() => {
                                      if (window.confirm(`Delete task "${t.title}"?`)) {
                                        deleteTaskMutation.mutate({
                                          projectId: activeProjectId,
                                          taskId: t.id,
                                        });
                                      }
                                    }}
                                    className="rounded p-1 text-[var(--text-muted)] hover:text-rose-400"
                                  >
                                    <Trash2 size={13} />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* TAB: DOCUMENTS */}
                    {activeTab === "documents" && (
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <span className="text-xs text-[var(--text-muted)]">Attached files & deliverables</span>
                          <Button
                            size="sm"
                            onClick={() => setDocModalOpen(true)}
                            className="flex items-center gap-1.5"
                          >
                            <Paperclip size={14} /> Attach Document
                          </Button>
                        </div>
                        {activeProjectDetail.documents?.length === 0 ? (
                          <EmptyState
                            icon={Paperclip}
                            title="No documents attached"
                            description="Attach contracts, briefs, or deliverable files from the media library."
                          />
                        ) : (
                          <div className="space-y-2">
                            {activeProjectDetail.documents.map((d) => (
                              <div
                                key={d.id}
                                className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3 text-xs"
                              >
                                <div className="min-w-0 flex-1 pr-3">
                                  <div className="flex items-center gap-2">
                                    <FileText size={14} className="text-amber-400 shrink-0" />
                                    <span className="font-semibold text-[var(--text-primary)] truncate">
                                      {d.documentName}
                                    </span>
                                    {d.documentType && (
                                      <Badge tone="slate">{d.documentType}</Badge>
                                    )}
                                  </div>
                                  <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                                    {d.filename} • {(d.byteSize / 1024).toFixed(1)} KB
                                  </p>
                                  {d.notes && <p className="mt-1 text-[var(--text-muted)]">{d.notes}</p>}
                                </div>
                                <div className="flex items-center gap-2">
                                  {d.downloadUrl && (
                                    <a
                                      href={d.downloadUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="rounded p-1 text-[var(--text-muted)] hover:text-amber-500"
                                      title="Download file"
                                    >
                                      <ExternalLink size={14} />
                                    </a>
                                  )}
                                  <button
                                    onClick={() => {
                                      if (window.confirm(`Detach "${d.documentName}"?`)) {
                                        deleteDocMutation.mutate({
                                          projectId: activeProjectId,
                                          documentId: d.id,
                                        });
                                      }
                                    }}
                                    className="rounded p-1 text-[var(--text-muted)] hover:text-rose-400"
                                    title="Detach document"
                                  >
                                    <Trash2 size={13} />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </Card>
          </div>
        )}
      </div>

      {/* MODAL: Project Editor */}
      <ProjectEditorModal
        open={editorOpen}
        project={editingProject}
        clients={clientList}
        onClose={() => {
          setEditorOpen(false);
          setEditingProject(null);
        }}
        onSave={(payload) => saveProjectMutation.mutate(payload)}
        pending={saveProjectMutation.isPending}
      />

      {/* MODAL: Milestone Editor */}
      <MilestoneEditorModal
        open={milestoneModalOpen}
        milestone={editingMilestone}
        onClose={() => {
          setMilestoneModalOpen(false);
          setEditingMilestone(null);
        }}
        onSave={(payload) =>
          saveMilestoneMutation.mutate({
            projectId: activeProjectId,
            milestoneId: editingMilestone?.id,
            payload,
          })
        }
        pending={saveMilestoneMutation.isPending}
      />

      {/* MODAL: Task Editor */}
      <TaskEditorModal
        open={taskModalOpen}
        task={editingTask}
        milestones={activeProjectDetail?.milestones || []}
        onClose={() => {
          setTaskModalOpen(false);
          setEditingTask(null);
        }}
        onSave={(payload) =>
          saveTaskMutation.mutate({
            projectId: activeProjectId,
            taskId: editingTask?.id,
            payload,
          })
        }
        pending={saveTaskMutation.isPending}
      />

      {/* MODAL: Document Attach */}
      <DocumentAttachModal
        open={docModalOpen}
        mediaFiles={mediaList}
        onClose={() => {
          attachDocMutation.reset();
          setDocModalOpen(false);
        }}
        onSave={(payload) =>
          attachDocMutation.mutate({
            projectId: activeProjectId,
            payload,
          })
        }
        serverError={attachDocMutation.error ? apiErrorMessage(attachDocMutation.error) : null}
        pending={attachDocMutation.isPending}
      />
    </div>
  );
}

// ----------------- Submodals -----------------

function ProjectEditorModal({ open, project, clients, onClose, onSave, pending }) {
  const [form, setForm] = useState(blankProject);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setForm({
      clientId: project?.clientId || clients[0]?.id || "",
      name: project?.name || "",
      slug: project?.slug || "",
      description: project?.description || "",
      status: project?.status || "PLANNED",
      budgetAmount: project?.budgetAmount ?? "",
      budgetCurrency: project?.budgetCurrency || "INR",
      startDate: project?.startDate || "",
      targetDate: project?.targetDate || "",
    });
    setError("");
  }, [open, project, clients]);

  return (
    <Modal open={open} onClose={onClose} title={project ? "Edit Project" : "New Client Project"}>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (!form.name.trim()) return setError("Project name is required");
          if (!form.clientId) return setError("Please select a client");
          onSave({
            ...form,
            name: form.name.trim(),
            slug: form.slug.trim() || null,
            description: form.description.trim() || null,
            budgetAmount: form.budgetAmount ? Number(form.budgetAmount) : null,
            startDate: form.startDate || null,
            targetDate: form.targetDate || null,
          });
        }}
      >
        <div>
          <label className="text-xs font-medium text-[var(--text-secondary)]">Client</label>
          <select
            value={form.clientId}
            onChange={(e) => setForm({ ...form, clientId: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-amber-500"
          >
            {clients.map((c) => (
              <option key={c.id} value={c.id} className="bg-[#0b0d19]">
                {c.displayName}
              </option>
            ))}
          </select>
        </div>

        <Input
          label="Project Name *"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder="e.g. Full-Stack E-Commerce Platform"
        />

        <Input
          label="Custom Slug (optional)"
          value={form.slug}
          onChange={(e) => setForm({ ...form, slug: e.target.value })}
          placeholder="auto-generated from name if left empty"
        />

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-medium text-[var(--text-secondary)]">Status</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-amber-500"
            >
              <option value="PLANNED" className="bg-[#0b0d19]">Planned</option>
              <option value="IN_PROGRESS" className="bg-[#0b0d19]">In Progress</option>
              <option value="ON_HOLD" className="bg-[#0b0d19]">On Hold</option>
              <option value="COMPLETED" className="bg-[#0b0d19]">Completed</option>
              <option value="CANCELLED" className="bg-[#0b0d19]">Cancelled</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <Input
              label="Budget"
              type="number"
              value={form.budgetAmount}
              onChange={(e) => setForm({ ...form, budgetAmount: e.target.value })}
              placeholder="0.00"
            />
            <div>
              <label className="text-xs font-medium text-[var(--text-secondary)]">Currency</label>
              <select
                value={form.budgetCurrency}
                onChange={(e) => setForm({ ...form, budgetCurrency: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-2 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-amber-500"
              >
                <option value="INR" className="bg-[#0b0d19]">INR</option>
                <option value="USD" className="bg-[#0b0d19]">USD</option>
              </select>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Start Date"
            type="date"
            value={form.startDate}
            onChange={(e) => setForm({ ...form, startDate: e.target.value })}
          />
          <Input
            label="Target Completion Date"
            type="date"
            value={form.targetDate}
            onChange={(e) => setForm({ ...form, targetDate: e.target.value })}
          />
        </div>

        <div>
          <label className="text-xs font-medium text-[var(--text-secondary)]">Description</label>
          <textarea
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3 text-sm text-[var(--text-primary)] placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
            placeholder="High level project requirements, objectives, or milestones notes..."
          />
        </div>

        {error && <p className="text-xs text-rose-400">{error}</p>}

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={pending}>
            {pending ? "Saving…" : "Save Project"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function MilestoneEditorModal({ open, milestone, onClose, onSave, pending }) {
  const [form, setForm] = useState(blankMilestone);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setForm({
      title: milestone?.title || "",
      description: milestone?.description || "",
      dueDate: milestone?.dueDate || "",
      status: milestone?.status || "PENDING",
      amount: milestone?.amount ?? "",
      displayOrder: milestone?.displayOrder ?? 0,
    });
    setError("");
  }, [open, milestone]);

  return (
    <Modal open={open} onClose={onClose} title={milestone ? "Edit Milestone" : "Add Milestone"}>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (!form.title.trim()) return setError("Milestone title is required");
          onSave({
            ...form,
            title: form.title.trim(),
            description: form.description.trim() || null,
            dueDate: form.dueDate || null,
            amount: form.amount ? Number(form.amount) : null,
          });
        }}
      >
        <Input
          label="Milestone Title *"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          placeholder="e.g. Phase 1 - Architecture & Database"
        />

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-medium text-[var(--text-secondary)]">Status</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-amber-500"
            >
              <option value="PENDING" className="bg-[#0b0d19]">Pending</option>
              <option value="IN_PROGRESS" className="bg-[#0b0d19]">In Progress</option>
              <option value="COMPLETED" className="bg-[#0b0d19]">Completed</option>
              <option value="CANCELLED" className="bg-[#0b0d19]">Cancelled</option>
            </select>
          </div>
          <Input
            label="Billing Amount (optional)"
            type="number"
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
            placeholder="0.00"
          />
        </div>

        <Input
          label="Due Date"
          type="date"
          value={form.dueDate}
          onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
        />

        <div>
          <label className="text-xs font-medium text-[var(--text-secondary)]">Description</label>
          <textarea
            rows={2}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3 text-sm text-[var(--text-primary)] placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
            placeholder="Deliverables for this phase..."
          />
        </div>

        {error && <p className="text-xs text-rose-400">{error}</p>}

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={pending}>
            {pending ? "Saving…" : "Save Milestone"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function TaskEditorModal({ open, task, milestones, onClose, onSave, pending }) {
  const [form, setForm] = useState(blankTask);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setForm({
      milestoneId: task?.milestoneId || "",
      title: task?.title || "",
      description: task?.description || "",
      status: task?.status || "TODO",
      priority: task?.priority || "MEDIUM",
      dueDate: task?.dueDate || "",
      displayOrder: task?.displayOrder ?? 0,
    });
    setError("");
  }, [open, task]);

  return (
    <Modal open={open} onClose={onClose} title={task ? "Edit Task" : "Add Task"}>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (!form.title.trim()) return setError("Task title is required");
          onSave({
            ...form,
            milestoneId: form.milestoneId || null,
            title: form.title.trim(),
            description: form.description.trim() || null,
            dueDate: form.dueDate || null,
          });
        }}
      >
        <Input
          label="Task Title *"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          placeholder="e.g. Implement OAuth2 Refresh Token Flow"
        />

        <div>
          <label className="text-xs font-medium text-[var(--text-secondary)]">Milestone (optional)</label>
          <select
            value={form.milestoneId}
            onChange={(e) => setForm({ ...form, milestoneId: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-amber-500"
          >
            <option value="" className="bg-[#0b0d19]">No Milestone (General Task)</option>
            {milestones.map((m) => (
              <option key={m.id} value={m.id} className="bg-[#0b0d19]">
                {m.title}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-medium text-[var(--text-secondary)]">Status</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-amber-500"
            >
              <option value="TODO" className="bg-[#0b0d19]">To Do</option>
              <option value="IN_PROGRESS" className="bg-[#0b0d19]">In Progress</option>
              <option value="BLOCKED" className="bg-[#0b0d19]">Blocked</option>
              <option value="DONE" className="bg-[#0b0d19]">Done</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-[var(--text-secondary)]">Priority</label>
            <select
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-amber-500"
            >
              <option value="LOW" className="bg-[#0b0d19]">Low</option>
              <option value="MEDIUM" className="bg-[#0b0d19]">Medium</option>
              <option value="HIGH" className="bg-[#0b0d19]">High</option>
              <option value="URGENT" className="bg-[#0b0d19]">Urgent</option>
            </select>
          </div>
        </div>

        <Input
          label="Due Date"
          type="date"
          value={form.dueDate}
          onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
        />

        <div>
          <label className="text-xs font-medium text-[var(--text-secondary)]">Notes / Details</label>
          <textarea
            rows={2}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3 text-sm text-[var(--text-primary)] placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
            placeholder="Subtasks or acceptance criteria..."
          />
        </div>

        {error && <p className="text-xs text-rose-400">{error}</p>}

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={pending}>
            {pending ? "Saving…" : "Save Task"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function DocumentAttachModal({ open, mediaFiles, onClose, onSave, serverError, pending }) {
  const [form, setForm] = useState(blankDocument);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setForm({
      mediaFileId: "",
      documentName: "",
      documentType: "CONTRACT",
      notes: "",
    });
    setError("");
  }, [open]);

  useEffect(() => {
    if (open && mediaFiles.length > 0) {
      setForm((prev) => (prev.mediaFileId ? prev : { ...prev, mediaFileId: mediaFiles[0].id }));
    }
  }, [open, mediaFiles]);

  return (
    <Modal open={open} onClose={onClose} title="Attach Project Document">
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (!form.documentName.trim()) return setError("Document name is required");
          if (!form.mediaFileId) return setError("Please select a file from the media library");
          onSave({
            ...form,
            documentName: form.documentName.trim(),
            notes: form.notes.trim() || null,
          });
        }}
      >
        <Input
          label="Document Label / Title *"
          value={form.documentName}
          onChange={(e) => setForm({ ...form, documentName: e.target.value })}
          placeholder="e.g. Master Services Agreement v1.0"
        />

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-medium text-[var(--text-secondary)]">Document Type</label>
            <select
              value={form.documentType}
              onChange={(e) => setForm({ ...form, documentType: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-amber-500"
            >
              <option value="CONTRACT" className="bg-[#0b0d19]">Contract</option>
              <option value="SPEC" className="bg-[#0b0d19]">Specification</option>
              <option value="DESIGN" className="bg-[#0b0d19]">Design</option>
              <option value="DELIVERABLE" className="bg-[#0b0d19]">Deliverable</option>
              <option value="OTHER" className="bg-[#0b0d19]">Other</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-medium text-[var(--text-secondary)]">File from Library *</label>
            <select
              value={form.mediaFileId}
              onChange={(e) => setForm({ ...form, mediaFileId: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-amber-500"
            >
              {mediaFiles.length === 0 ? (
                <option value="" className="bg-[#0b0d19]">No files available</option>
              ) : (
                mediaFiles.map((m) => (
                  <option key={m.id} value={m.id} className="bg-[#0b0d19]">
                    {m.originalFilename || m.id}
                  </option>
                ))
              )}
            </select>
          </div>
        </div>

        {mediaFiles.length === 0 && (
          <p className="rounded-lg border border-amber-500/20 bg-amber-500/10 p-2.5 text-xs text-amber-700">
            No media files found. Upload project files in the Media Library first before attaching.
          </p>
        )}

        <div>
          <label className="text-xs font-medium text-[var(--text-secondary)]">Notes (optional)</label>
          <textarea
            rows={2}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3 text-sm text-[var(--text-primary)] placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
            placeholder="Document notes..."
          />
        </div>

        {error && <p className="text-xs text-rose-400">{error}</p>}
        {serverError && <p className="text-xs text-rose-400">{serverError}</p>}

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={pending || mediaFiles.length === 0}>
            {pending ? "Attaching…" : "Attach Document"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
