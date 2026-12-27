import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowRightLeft, CalendarClock, Check, Columns3, List, Plus, Search, UserRoundPlus } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { Badge, Button, Card, EmptyState, Modal, Skeleton, Table } from "../components/ui.jsx";
import { apiClient, apiErrorMessage } from "../lib/api.js";

const stages = ["NEW", "CONTACTED", "QUALIFIED", "PROPOSAL_SENT", "NEGOTIATION", "WON", "LOST"];
const editableStages = stages.filter((stage) => !["WON"].includes(stage));
const pretty = (value) => value?.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase()) || "—";
const read = async (path) => (await apiClient.get(path)).data.data;

function NewLeadDialog({ open, onClose, onSave, pending }) {
  const [form, setForm] = useState({ fullName: "", email: "", phone: "", company: "" });
  useEffect(() => { if (open) setForm({ fullName: "", email: "", phone: "", company: "" }); }, [open]);
  return <Modal open={open} onClose={onClose} title="Add a lead"><form className="space-y-4" onSubmit={(event) => { event.preventDefault(); onSave(form); }}>
    <label className="block space-y-2 text-sm text-[var(--text-secondary)]">Full name<input required maxLength={160} autoComplete="name" value={form.fullName} onChange={(event) => setForm({ ...form, fullName: event.target.value })} className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2.5 text-[var(--text-primary)]" /></label>
    <label className="block space-y-2 text-sm text-[var(--text-secondary)]">Email<input required type="email" maxLength={254} autoComplete="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2.5 text-[var(--text-primary)]" /></label>
    <div className="grid gap-3 sm:grid-cols-2"><label className="block space-y-2 text-sm text-[var(--text-secondary)]">Phone<input maxLength={50} value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2.5 text-[var(--text-primary)]" /></label><label className="block space-y-2 text-sm text-[var(--text-secondary)]">Company<input maxLength={180} value={form.company} onChange={(event) => setForm({ ...form, company: event.target.value })} className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2.5 text-[var(--text-primary)]" /></label></div>
    <div className="flex justify-end gap-2"><Button type="button" variant="ghost" onClick={onClose}>Cancel</Button><Button disabled={pending}><Plus size={15} />Create lead</Button></div>
  </form></Modal>;
}

function LeadDetailDialog({ lead, onClose, onStage, onConvert, stagePending, convertPending, error }) {
  const queryClient = useQueryClient();
  const [stage, setStage] = useState(lead?.stage || "NEW");
  const [lostReason, setLostReason] = useState(lead?.lostReason || "");
  const [activityType, setActivityType] = useState("NOTE");
  const [activityBody, setActivityBody] = useState("");
  const [dueAt, setDueAt] = useState("");
  const [activityError, setActivityError] = useState("");
  useEffect(() => { setStage(lead?.stage || "NEW"); setLostReason(lead?.lostReason || ""); }, [lead?.id, lead?.stage, lead?.lostReason]);
  const activities = useQuery({ queryKey: ["crm-lead-activities", lead?.id], queryFn: () => read(`/admin/leads/${lead.id}/activities`), enabled: Boolean(lead?.id) });
  const addActivity = useMutation({
    mutationFn: (payload) => apiClient.post(`/admin/leads/${lead.id}/activities`, payload),
    onSuccess: async () => { setActivityBody(""); setDueAt(""); setActivityError(""); await queryClient.invalidateQueries({ queryKey: ["crm-lead-activities", lead.id] }); },
    onError: (failure) => setActivityError(apiErrorMessage(failure)),
  });
  const completeActivity = useMutation({
    mutationFn: (id) => apiClient.patch(`/admin/leads/${lead.id}/activities/${id}/complete`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["crm-lead-activities", lead.id] }),
    onError: (failure) => setActivityError(apiErrorMessage(failure)),
  });
  return <Modal open={Boolean(lead)} onClose={onClose} title={lead?.fullName || "Lead details"}>
    {lead && <div className="max-h-[78vh] space-y-5 overflow-y-auto pr-1">
      <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-sm text-amber-600">{lead.email}</p>{lead.phone && <p className="mt-1 text-xs text-[var(--text-muted)]">{lead.phone}</p>}{lead.company && <p className="mt-1 text-xs text-[var(--text-muted)]">{lead.company}</p>}<p className="mt-2 text-xs text-[var(--text-muted)]">{pretty(lead.source)} · Added {new Date(lead.createdAt).toLocaleDateString()}</p></div><Badge tone={lead.stage === "WON" ? "green" : lead.stage === "LOST" ? "amber" : "violet"}>{pretty(lead.stage)}</Badge></div>
      {!lead.convertedClientId && <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4"><h3 className="text-sm font-semibold text-[var(--text-primary)]">Pipeline stage</h3><div className="mt-3 grid gap-3 sm:grid-cols-[1fr_1.3fr_auto]"><select value={stage} onChange={(event) => setStage(event.target.value)} className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-sm text-[var(--text-secondary)]">{editableStages.map((item) => <option key={item} value={item}>{pretty(item)}</option>)}</select>{stage === "LOST" && <input value={lostReason} onChange={(event) => setLostReason(event.target.value)} placeholder="Reason for closing as lost" maxLength={500} className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-sm text-[var(--text-primary)]" />}{stage !== "LOST" && <span /> }<Button size="sm" disabled={stagePending || (stage === "LOST" && !lostReason.trim())} onClick={() => onStage(lead.id, { stage, lostReason })}>Save</Button></div></section>}
      {lead.convertedClientId ? <p className="rounded-xl border border-emerald-500/25 bg-emerald-300/[0.06] p-3 text-sm text-emerald-100">Converted to client <span className="font-mono text-xs">{lead.convertedClientId}</span></p> : <section className="rounded-xl border border-amber-500/20 bg-amber-300/[0.04] p-4"><div className="flex items-center gap-2"><UserRoundPlus size={15} className="text-amber-600" /><h3 className="text-sm font-semibold text-[var(--text-primary)]">Convert to client</h3></div><p className="mt-2 text-xs leading-5 text-[var(--text-muted)]">Creates a client record using this lead’s contact details. You can add addresses in Clients.</p><Button className="mt-3" size="sm" disabled={convertPending || lead.stage === "LOST"} onClick={() => onConvert(lead.id)}><ArrowRightLeft size={14} />{convertPending ? "Converting…" : "Create client"}</Button></section>}
      {error && <p role="alert" className="rounded-lg border border-rose-500/25 bg-rose-500/10 p-3 text-xs text-rose-700">{error}</p>}
      <section><h3 className="text-sm font-semibold text-[var(--text-primary)]">Notes and follow-ups</h3><form onSubmit={(event) => { event.preventDefault(); if (!activityBody.trim()) return; addActivity.mutate({ type: activityType, body: activityBody, dueAt: dueAt ? new Date(dueAt).toISOString() : null }); }} className="mt-3 space-y-3 rounded-xl border border-[var(--border-subtle)] p-3">
        <div className="grid gap-3 sm:grid-cols-[.7fr_1.3fr]"><select value={activityType} onChange={(event) => setActivityType(event.target.value)} className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-sm text-[var(--text-secondary)]">{["NOTE", "CALL", "EMAIL", "MEETING", "FOLLOW_UP"].map((item) => <option key={item} value={item}>{pretty(item)}</option>)}</select><input aria-label="Follow-up due date and time" type="datetime-local" value={dueAt} onChange={(event) => setDueAt(event.target.value)} className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-sm text-[var(--text-secondary)]" /></div>
        <textarea aria-label="Activity note" rows={3} maxLength={5000} value={activityBody} onChange={(event) => setActivityBody(event.target.value)} placeholder="Record a call, meeting, note, or next step" className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-sm text-[var(--text-primary)]" />
        {activityError && <p role="alert" className="text-xs text-rose-700">{activityError}</p>}<div className="flex justify-end"><Button size="sm" disabled={addActivity.isPending || !activityBody.trim()}>{addActivity.isPending ? "Saving…" : "Add activity"}</Button></div>
      </form>
      {activities.isLoading ? <div className="mt-3 space-y-2"><Skeleton /><Skeleton /></div> : activities.isError ? <p className="mt-3 text-xs text-rose-700">{apiErrorMessage(activities.error)}</p> : activities.data?.length ? <div className="mt-3 divide-y divide-[var(--border-subtle)]">{activities.data.map((activity) => <article key={activity.id} className="flex gap-3 py-3"><span className="mt-1 grid size-7 shrink-0 place-items-center rounded-lg bg-white/[0.05] text-amber-600">{activity.type === "FOLLOW_UP" ? <CalendarClock size={14} /> : <List size={14} />}</span><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><span className="text-xs font-semibold text-[var(--text-secondary)]">{pretty(activity.type)}</span>{activity.dueAt && <time className="text-xs text-[var(--text-muted)]">Due {new Date(activity.dueAt).toLocaleString()}</time>}{activity.completedAt && <Badge tone="green">Completed</Badge>}</div><p className="mt-1 whitespace-pre-wrap text-sm leading-5 text-[var(--text-secondary)]">{activity.body}</p><p className="mt-1 text-[11px] text-[var(--text-muted)]">{new Date(activity.createdAt).toLocaleString()}</p></div>{activity.type === "FOLLOW_UP" && !activity.completedAt && <Button size="sm" variant="secondary" aria-label="Complete follow-up" disabled={completeActivity.isPending} onClick={() => completeActivity.mutate(activity.id)}><Check size={13} /></Button>}</article>)}</div> : <EmptyState title="No activity recorded" description="Add a note or schedule a follow-up." />}
      </section>
    </div>}
  </Modal>;
}

export default function LeadManagementPage() {
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [stage, setStage] = useState(searchParams.get("stage") || "");
  const [layout, setLayout] = useState("board");
  const [selected, setSelected] = useState(null);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const leads = useQuery({ queryKey: ["crm-leads", search, stage], queryFn: () => read(`/admin/leads?page=0&size=100${stage ? `&stage=${stage}` : ""}${search ? `&search=${encodeURIComponent(search)}` : ""}`) });
  const refresh = () => Promise.all([
    queryClient.invalidateQueries({ queryKey: ["crm-leads"] }),
    queryClient.invalidateQueries({ queryKey: ["crm-inquiries"] }),
    queryClient.invalidateQueries({ queryKey: ["crm-clients"] }),
    queryClient.invalidateQueries({ queryKey: ["crm-dashboard"] }),
  ]);
  const createLead = useMutation({
    mutationFn: (payload) => apiClient.post("/admin/leads", payload),
    onSuccess: async () => { setCreating(false); setError(""); await refresh(); },
    onError: (failure) => setError(apiErrorMessage(failure)),
  });
  const updateStage = useMutation({
    mutationFn: ({ id, payload }) => apiClient.patch(`/admin/leads/${id}/stage`, payload),
    onSuccess: async ({ data }) => { setError(""); await refresh(); setSelected(data.data); },
    onError: (failure) => setError(apiErrorMessage(failure)),
  });
  const convertLead = useMutation({
    mutationFn: (id) => apiClient.post(`/admin/leads/${id}/convert-to-client`, {}),
    onSuccess: async ({ data }) => { setError(""); setSelected((current) => current ? { ...current, stage: "WON", convertedClientId: data.data } : current); await refresh(); await leads.refetch(); },
    onError: (failure) => setError(apiErrorMessage(failure)),
  });
  const items = useMemo(() => leads.data?.content ?? [], [leads.data?.content]);
  const grouped = useMemo(() => Object.fromEntries(stages.map((item) => [item, items.filter((lead) => lead.stage === item)])), [items]);
  const columns = [
    { key: "name", label: "Lead", render: (lead) => <button className="text-left" onClick={() => setSelected(lead)}><span className="block font-medium text-[var(--text-primary)] hover:text-amber-100">{lead.fullName}</span><span className="mt-1 block text-xs text-[var(--text-muted)]">{lead.company || lead.email}</span></button> },
    { key: "source", label: "Source", render: (lead) => <span className="text-xs text-[var(--text-muted)]">{pretty(lead.source)}</span> },
    { key: "stage", label: "Stage", render: (lead) => <Badge tone={lead.stage === "WON" ? "green" : lead.stage === "LOST" ? "amber" : "violet"}>{pretty(lead.stage)}</Badge> },
    { key: "createdAt", label: "Added", render: (lead) => <time className="text-xs text-[var(--text-muted)]">{new Date(lead.createdAt).toLocaleDateString()}</time> },
    { key: "action", label: "Action", render: (lead) => <button onClick={() => setSelected(lead)} className="text-xs font-semibold text-amber-600 hover:text-[var(--text-primary)]">Open</button> },
  ];

  return <div className="space-y-6">
    <header className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-600">CRM</p><h1 className="mt-2 text-3xl font-semibold tracking-tight text-[var(--text-primary)]">Lead pipeline</h1><p className="mt-2 text-sm text-[var(--text-muted)]">Keep the next conversation and follow-up visible.</p></div><Button onClick={() => { setError(""); setCreating(true); }}><Plus size={15} />Add lead</Button></header>
    {error && <p role="alert" className="rounded-xl border border-rose-500/25 bg-rose-500/10 p-3 text-sm text-rose-700">{error}</p>}
    <Card className="overflow-hidden"><div className="flex flex-wrap items-center gap-3 border-b border-[var(--border-subtle)] p-4"><label className="relative min-w-0 flex-1"><span className="sr-only">Search leads</span><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, email, or company" className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] py-2.5 pl-9 pr-3 text-sm text-[var(--text-primary)] outline-none focus:border-amber-300/40" /></label><select aria-label="Filter leads by stage" value={stage} onChange={(event) => setStage(event.target.value)} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2.5 text-sm text-[var(--text-secondary)]"><option value="">All stages</option>{stages.map((item) => <option key={item} value={item}>{pretty(item)}</option>)}</select><div className="inline-flex rounded-xl border border-[var(--border-subtle)] p-1"><button onClick={() => setLayout("board")} aria-pressed={layout === "board"} aria-label="Show pipeline board" className={`rounded-lg p-2 ${layout === "board" ? "bg-amber-500/15 text-amber-700" : "text-[var(--text-muted)]"}`}><Columns3 size={16} /></button><button onClick={() => setLayout("list")} aria-pressed={layout === "list"} aria-label="Show leads list" className={`rounded-lg p-2 ${layout === "list" ? "bg-amber-500/15 text-amber-700" : "text-[var(--text-muted)]"}`}><List size={16} /></button></div></div>
      {leads.isLoading ? <div className="space-y-3 p-5"><Skeleton /><Skeleton /><Skeleton /></div> : leads.isError ? <EmptyState title="Leads could not be loaded" description={apiErrorMessage(leads.error)} /> : !items.length ? <EmptyState title="No leads found" description="New website inquiries create leads automatically. You can also add a lead manually." /> : layout === "list" ? <Table columns={columns} rows={items} /> : <div className="overflow-x-auto"><div className="grid min-w-[1260px] grid-cols-7 gap-3 p-4">{stages.map((item) => <section key={item} aria-label={`${pretty(item)} leads`} className="min-h-64 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-2"><div className="flex items-center justify-between px-2 py-2"><h2 className="text-xs font-semibold text-[var(--text-secondary)]">{pretty(item)}</h2><span className="rounded-full bg-[var(--bg-surface)] px-2 py-0.5 text-[10px] text-[var(--text-muted)]">{grouped[item]?.length ?? 0}</span></div><div className="space-y-2">{grouped[item]?.map((lead) => <button key={lead.id} onClick={() => setSelected(lead)} className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-left transition hover:border-amber-300/20"><span className="block truncate text-xs font-semibold text-[var(--text-primary)]">{lead.fullName}</span><span className="mt-1 block truncate text-[11px] text-[var(--text-muted)]">{lead.company || lead.email}</span><span className="mt-3 block text-[10px] text-[var(--text-muted)]">{pretty(lead.source)} · {new Date(lead.createdAt).toLocaleDateString()}</span></button>)}</div></section>)}</div></div>}
    </Card>
    <NewLeadDialog open={creating} onClose={() => setCreating(false)} pending={createLead.isPending} onSave={(payload) => createLead.mutate(payload)} />
    <LeadDetailDialog key={selected?.id || "none"} lead={selected} onClose={() => setSelected(null)} onStage={(id, payload) => updateStage.mutate({ id, payload })} onConvert={(id) => convertLead.mutate(id)} stagePending={updateStage.isPending} convertPending={convertLead.isPending} error={error} />
  </div>;
}
