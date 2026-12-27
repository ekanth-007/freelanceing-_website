import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowDownToLine, ArrowUpRight, Inbox, Search, UserRoundPlus } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { Badge, Button, Card, EmptyState, Modal, Skeleton, Table } from "../components/ui.jsx";
import { apiClient, apiErrorMessage } from "../lib/api.js";

const statuses = ["NEW", "REVIEWED", "RESPONDED", "CONVERTED", "ARCHIVED"];
const pretty = (value) => value?.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase()) || "—";

async function read(path) {
  const { data } = await apiClient.get(path);
  return data.data;
}

export default function InquiryManagementPage() {
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState(searchParams.get("status") || "");
  const [type, setType] = useState("");
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState("");
  const inquiries = useQuery({
    queryKey: ["crm-inquiries", search, status, type, page],
    queryFn: () => read(`/admin/inquiries?page=${page}&size=25${status ? `&status=${status}` : ""}${type ? `&type=${type}` : ""}${search ? `&search=${encodeURIComponent(search)}` : ""}`),
  });
  const detail = useQuery({
    queryKey: ["crm-inquiry", selected?.id],
    queryFn: () => read(`/admin/inquiries/${selected.id}`),
    enabled: Boolean(selected?.id),
  });
  const refresh = () => Promise.all([
    queryClient.invalidateQueries({ queryKey: ["crm-inquiries"] }),
    queryClient.invalidateQueries({ queryKey: ["crm-leads"] }),
    queryClient.invalidateQueries({ queryKey: ["crm-clients"] }),
    queryClient.invalidateQueries({ queryKey: ["crm-dashboard"] }),
  ]);
  const updateStatus = useMutation({
    mutationFn: ({ id, nextStatus }) => apiClient.patch(`/admin/inquiries/${id}/status`, { status: nextStatus }),
    onSuccess: async () => { setError(""); await refresh(); await detail.refetch(); },
    onError: (failure) => setError(apiErrorMessage(failure)),
  });
  const convert = useMutation({
    mutationFn: (id) => apiClient.post(`/admin/inquiries/${id}/convert-to-client`),
    onSuccess: async () => { setError(""); await refresh(); await detail.refetch(); },
    onError: (failure) => setError(apiErrorMessage(failure)),
  });
  const rows = inquiries.data?.content ?? [];
  const columns = [
    { key: "reference", label: "Inquiry", render: (row) => <button className="text-left" onClick={() => { setSelected(row); setError(""); }}><span className="block font-mono text-xs text-amber-200">{row.inquiryNumber}</span><span className="mt-1 block font-medium text-white hover:text-amber-100">{row.name}</span><span className="mt-1 block text-xs text-slate-500">{row.email}</span></button> },
    { key: "type", label: "Type", render: (row) => <Badge tone={row.type === "QUOTE" ? "violet" : "slate"}>{pretty(row.type)}</Badge> },
    { key: "summary", label: "Project", render: (row) => <span className="line-clamp-2 max-w-xs text-[var(--text-secondary)]">{row.projectType || row.description}</span> },
    { key: "status", label: "Status", render: (row) => <span className="text-xs text-[var(--text-secondary)]">{pretty(row.status)}</span> },
    { key: "createdAt", label: "Received", render: (row) => <time className="text-xs text-[var(--text-muted)]">{new Date(row.createdAt).toLocaleDateString()}</time> },
    { key: "leadId", label: "CRM", render: (row) => row.leadId ? <Link to={`/admin/leads?search=${encodeURIComponent(row.email)}`} className="inline-flex items-center gap-1 text-xs text-amber-600 hover:text-[var(--text-primary)]">Lead <ArrowUpRight size={13} /></Link> : <span className="text-xs text-[var(--text-muted)]">—</span> },
  ];

  async function downloadAttachment(file) {
    try {
      const { data } = await apiClient.get(file.downloadUrl.replace("/api/v1", ""), { responseType: "blob" });
      const objectUrl = globalThis.URL.createObjectURL(data);
      const anchor = document.createElement("a");
      anchor.href = objectUrl;
      anchor.download = file.filename;
      anchor.click();
      globalThis.URL.revokeObjectURL(objectUrl);
    } catch (failure) {
      setError(apiErrorMessage(failure, "The attachment could not be downloaded."));
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-600">Inbox</p><h1 className="mt-2 text-3xl font-semibold tracking-tight text-[var(--text-primary)]">Inquiries</h1><p className="mt-2 text-sm text-[var(--text-muted)]">Review contact notes and quote requests, then move them into your CRM.</p></div><Link to="/admin/leads" className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] px-4 py-2.5 text-sm font-semibold text-[var(--text-secondary)] hover:bg-white/[0.05]">Open lead pipeline <ArrowUpRight size={15} /></Link></header>
      {error && <p role="alert" className="rounded-xl border border-rose-500/25 bg-rose-500/10 p-3 text-sm text-rose-700">{error}</p>}
      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-[var(--border-subtle)] p-4 sm:flex-row sm:items-center">
          <label className="relative min-w-0 flex-1"><span className="sr-only">Search inquiries</span><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" /><input value={search} onChange={(event) => { setSearch(event.target.value); setPage(0); }} placeholder="Search name, email, company, or reference" className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] py-2.5 pl-9 pr-3 text-sm text-[var(--text-primary)] outline-none focus:border-amber-300/40" /></label>
          <select aria-label="Filter inquiries by status" value={status} onChange={(event) => { setStatus(event.target.value); setPage(0); }} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2.5 text-sm text-[var(--text-secondary)]"><option value="">All statuses</option>{statuses.map((item) => <option key={item} value={item}>{pretty(item)}</option>)}</select>
          <select aria-label="Filter inquiries by type" value={type} onChange={(event) => { setType(event.target.value); setPage(0); }} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2.5 text-sm text-[var(--text-secondary)]"><option value="">All types</option><option value="CONTACT">Contact</option><option value="QUOTE">Quote</option></select>
        </div>
        {inquiries.isLoading ? <div className="space-y-3 p-5"><Skeleton /><Skeleton /><Skeleton /></div> : inquiries.isError ? <EmptyState icon={Inbox} title="Inquiries could not be loaded" description={apiErrorMessage(inquiries.error)} /> : <Table columns={columns} rows={rows} empty={<EmptyState icon={Inbox} title="No inquiries yet" description="Contact and quote requests sent from the public site will appear here." />} />}
        {inquiries.data?.totalPages > 1 && <div className="flex items-center justify-between border-t border-[var(--border-subtle)] px-5 py-3 text-xs text-[var(--text-muted)]"><span>Page {page + 1} of {inquiries.data.totalPages} · {inquiries.data.totalElements} inquiries</span><div className="flex gap-2"><Button variant="secondary" size="sm" disabled={page === 0} onClick={() => setPage((value) => Math.max(0, value - 1))}>Previous</Button><Button variant="secondary" size="sm" disabled={page + 1 >= inquiries.data.totalPages} onClick={() => setPage((value) => value + 1)}>Next</Button></div></div>}
      </Card>

      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title={detail.data?.inquiryNumber || selected?.inquiryNumber || "Inquiry details"}>
        {detail.isLoading ? <div className="space-y-3"><Skeleton /><Skeleton /><Skeleton /></div> : detail.isError ? <p role="alert" className="text-sm text-rose-700">{apiErrorMessage(detail.error)}</p> : detail.data && <div className="max-h-[75vh] space-y-5 overflow-y-auto pr-1">
          <div><div className="flex flex-wrap items-center gap-2"><Badge tone={detail.data.type === "QUOTE" ? "violet" : "slate"}>{pretty(detail.data.type)}</Badge><span className="text-xs text-[var(--text-muted)]">{new Date(detail.data.createdAt).toLocaleString()}</span></div><h3 className="mt-3 text-lg font-semibold text-[var(--text-primary)]">{detail.data.name}</h3><p className="mt-1 text-sm text-amber-600">{detail.data.email}</p>{detail.data.phone && <p className="mt-1 text-sm text-[var(--text-muted)]">{detail.data.phone}</p>}{detail.data.company && <p className="mt-1 text-sm text-[var(--text-muted)]">{detail.data.company}</p>}</div>
          {detail.data.projectType && <p className="text-sm text-[var(--text-secondary)]"><span className="text-[var(--text-muted)]">Project type:</span> {detail.data.projectType}</p>}
          {detail.data.budgetAmount != null && <p className="text-sm text-[var(--text-secondary)]"><span className="text-[var(--text-muted)]">Approximate budget:</span> {detail.data.currency} {Number(detail.data.budgetAmount).toLocaleString()}</p>}
          {detail.data.expectedCompletionDate && <p className="text-sm text-[var(--text-secondary)]"><span className="text-[var(--text-muted)]">Target date:</span> {new Date(`${detail.data.expectedCompletionDate}T00:00:00`).toLocaleDateString()}</p>}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4"><h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">Message</h3><p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-[var(--text-secondary)]">{detail.data.description}</p></div>
          {detail.data.attachments?.length > 0 && <div><h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">Attachments</h3><div className="mt-2 space-y-2">{detail.data.attachments.map((file) => <button key={file.mediaFileId} onClick={() => downloadAttachment(file)} className="flex w-full items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] px-3 py-2.5 text-left text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)]"><span className="min-w-0 truncate">{file.filename}<span className="ml-2 text-xs text-[var(--text-muted)]">{(file.byteSize / 1024 / 1024).toFixed(1)} MB</span></span><ArrowDownToLine size={15} /></button>)}</div></div>}
          <div className="flex flex-wrap items-end justify-between gap-3 border-t border-[var(--border-subtle)] pt-4"><label className="space-y-2 text-xs text-[var(--text-muted)]">Inquiry status<select value={detail.data.status} disabled={updateStatus.isPending || detail.data.status === "CONVERTED"} onChange={(event) => updateStatus.mutate({ id: detail.data.id, nextStatus: event.target.value })} className="block rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-sm text-[var(--text-secondary)]">{statuses.filter((item) => item !== "CONVERTED").map((item) => <option key={item} value={item}>{pretty(item)}</option>)}{detail.data.status === "CONVERTED" && <option value="CONVERTED">Converted</option>}</select></label>
            {detail.data.status !== "CONVERTED" && detail.data.leadId && <Button disabled={convert.isPending} onClick={() => convert.mutate(detail.data.id)}><UserRoundPlus size={15} />{convert.isPending ? "Converting…" : "Convert to client"}</Button>}
            {detail.data.status === "CONVERTED" && <Link to="/admin/clients" className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 hover:text-[var(--text-primary)]">View clients <ArrowUpRight size={14} /></Link>}
          </div>
        </div>}
      </Modal>
    </div>
  );
}
