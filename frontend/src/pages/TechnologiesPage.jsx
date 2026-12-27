import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { Code2, Pencil, Plus } from "lucide-react";
import { Badge, Button, Card, EmptyState, Input, Modal, Skeleton, useToast } from "../components/ui.jsx";
import { apiClient, apiErrorMessage } from "../lib/api.js";

const blank = { name: "", slug: "", category: "", iconName: "", displayOrder: 0, active: true };
const schema = z.object({
  name: z.string().trim().min(1).max(100),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use a lowercase slug separated by hyphens").max(120),
  category: z.string().max(80), iconName: z.string().max(80), displayOrder: z.number().int().min(0), active: z.boolean(),
});

export default function TechnologiesPage() {
  const [editing, setEditing] = useState(null);
  const queryClient = useQueryClient();
  const toast = useToast();
  const technologies = useQuery({ queryKey: ["admin-technologies"], queryFn: async () => (await apiClient.get("/admin/technologies")).data.data });
  const form = useForm({ resolver: zodResolver(schema), defaultValues: blank, mode: "onBlur" });
  const { register, handleSubmit, reset, formState: { errors } } = form;

  useEffect(() => {
    if (!editing) return;
    reset(editing === "new" ? { ...blank } : editing);
  }, [editing, reset]);

  const save = useMutation({
    mutationFn: async (values) => {
      const response = editing === "new"
        ? await apiClient.post("/admin/technologies", values)
        : await apiClient.put(`/admin/technologies/${editing.id}`, values);
      return response.data.data;
    },
    onSuccess: async () => {
      setEditing(null);
      toast("Technology saved.");
      await queryClient.invalidateQueries({ queryKey: ["admin-technologies"] });
    },
    onError: (error) => toast(apiErrorMessage(error, "Technology could not be saved."), "error"),
  });

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-600">Website content</p><h1 className="mt-2 text-3xl font-semibold tracking-tight text-[var(--text-primary)]">Technology catalog</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--text-muted)]">Maintain the technology vocabulary used by portfolio projects. Inactive entries stay available for existing records but are hidden from public lists.</p></div><Button onClick={() => setEditing("new")}><Plus size={16} />Add technology</Button></div>
      {technologies.isLoading ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"><Skeleton className="h-32" /><Skeleton className="h-32" /><Skeleton className="h-32" /></div> : technologies.isError ? <Card className="p-6"><p className="font-semibold text-[var(--text-primary)]">Technology catalog is unavailable</p><p className="mt-2 text-sm text-rose-700">{apiErrorMessage(technologies.error)}</p><Button className="mt-4" onClick={() => technologies.refetch()}>Try again</Button></Card> : technologies.data?.length ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{technologies.data.map((item) => <Card key={item.id} className="flex items-center gap-4 p-5"><span className="grid size-11 shrink-0 place-items-center rounded-xl border border-amber-500/20 bg-amber-500/10 text-amber-600"><Code2 size={18} /></span><div className="min-w-0 flex-1"><div className="flex items-center gap-2"><h2 className="truncate font-semibold text-[var(--text-primary)]">{item.name}</h2><Badge tone={item.active ? "green" : "slate"}>{item.active ? "Active" : "Hidden"}</Badge></div><p className="mt-1 truncate font-mono text-xs text-[var(--text-muted)]">{item.category || "Uncategorized"} · {item.slug}</p></div><Button variant="secondary" size="sm" onClick={() => setEditing(item)} aria-label={`Edit ${item.name}`}><Pencil size={14} /></Button></Card>)}</div>
      ) : <Card><EmptyState icon={Code2} title="Catalog is empty" description="Add a technology to make it available for portfolio projects." action={<Button onClick={() => setEditing("new")}><Plus size={15} />Add technology</Button>} /></Card>}

      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title={editing === "new" ? "Add technology" : "Edit technology"}>
        <form onSubmit={handleSubmit((values) => save.mutate(values))} className="space-y-4">
          <Input label="Technology name" error={errors.name?.message} {...register("name")} />
          <Input label="URL slug" placeholder="spring-boot" error={errors.slug?.message} {...register("slug")} />
          <div className="grid gap-4 sm:grid-cols-2"><Input label="Category" placeholder="Backend" {...register("category")} /><Input label="Icon name" placeholder="Leaf" {...register("iconName")} /></div>
          <Input type="number" min="0" label="Display order" {...register("displayOrder", { valueAsNumber: true })} />
          <label className="flex items-center gap-2 text-sm text-[var(--text-secondary)]"><input type="checkbox" className="accent-amber-400" {...register("active")} />Visible in public technology reads</label>
          <div className="flex justify-end gap-2 border-t border-[var(--border-subtle)] pt-4"><Button type="button" variant="ghost" onClick={() => setEditing(null)}>Cancel</Button><Button type="submit" disabled={save.isPending}>{save.isPending ? "Saving…" : "Save technology"}</Button></div>
        </form>
      </Modal>
    </div>
  );
}
