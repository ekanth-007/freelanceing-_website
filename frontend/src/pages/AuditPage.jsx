import { useQuery } from "@tanstack/react-query";
import { Activity } from "lucide-react";
import { useState } from "react";
import { Badge, Button, Card, EmptyState, Skeleton, Table } from "../components/ui.jsx";
import { apiClient } from "../lib/api.js";

export default function AuditPage() {
  const [page, setPage] = useState(0);
  const audit = useQuery({
    queryKey: ["audit", page],
    queryFn: async () => {
      const { data } = await apiClient.get(`/admin/audit?page=${page}&size=50`);
      return data.data;
    },
  });

  const columns = [
    { key: "action", label: "Action", render: (row) => <Badge tone={row.action.includes("FAILED") || row.action.includes("REUSE") ? "amber" : "violet"}>{row.action.toLowerCase().replaceAll("_", " ")}</Badge> },
    { key: "entityType", label: "Entity", render: (row) => <span className="text-[var(--text-secondary)]">{row.entityType}{row.entityId ? <span className="mt-1 block font-mono text-[10px] text-[var(--text-muted)]">{row.entityId}</span> : null}</span> },
    { key: "actorId", label: "Actor", render: (row) => <span className="font-mono text-xs text-[var(--text-muted)]">{row.actorId ?? "System"}</span> },
    { key: "createdAt", label: "Time", render: (row) => <time className="text-xs text-[var(--text-muted)]">{new Date(row.createdAt).toLocaleString()}</time> },
  ];

  return (
    <div className="space-y-7">
      <div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-600">System</p><h1 className="mt-2 text-3xl font-semibold tracking-tight text-[var(--text-primary)]">Audit log</h1><p className="mt-2 text-sm text-[var(--text-muted)]">Sensitive admin actions are recorded without passwords or tokens.</p></div>
      <Card className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-4"><div><h2 className="font-semibold text-[var(--text-primary)]">Activity history</h2><p className="mt-1 text-xs text-[var(--text-muted)]">Newest events first · {audit.data?.totalElements ?? "—"} events</p></div></div>
        {audit.isLoading ? <div className="space-y-4 p-5"><Skeleton /><Skeleton /><Skeleton /></div> : audit.isError ? <EmptyState icon={Activity} title="Audit log is unavailable" description="Try again after the API is reachable." /> : <Table columns={columns} rows={audit.data?.content ?? []} empty={<EmptyState icon={Activity} title="No audit events yet" description="Sign-ins, password changes and file uploads will be recorded here." />} />}
        {audit.data?.totalPages > 1 && <div className="flex items-center justify-between border-t border-[var(--border-subtle)] px-5 py-4"><p className="text-xs text-[var(--text-muted)]">Page {audit.data.page + 1} of {audit.data.totalPages}</p><div className="flex gap-2"><Button variant="secondary" size="sm" disabled={page === 0} onClick={() => setPage((value) => value - 1)}>Previous</Button><Button variant="secondary" size="sm" disabled={page + 1 >= audit.data.totalPages} onClick={() => setPage((value) => value + 1)}>Next</Button></div></div>}
      </Card>
    </div>
  );
}
