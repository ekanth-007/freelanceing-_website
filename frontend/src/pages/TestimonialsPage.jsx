import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { MessageSquareQuote, Pencil, Plus, Trash2 } from "lucide-react";
import { Badge, Button, Card, EmptyState, Input, Modal, Skeleton, useToast } from "../components/ui.jsx";
import { apiClient, apiErrorMessage } from "../lib/api.js";

const blank = { clientName: "", roleTitle: "", company: "", quoteHtml: "", rating: null, avatarMediaId: "", featured: false, published: false, displayOrder: 0 };
const schema = z.object({
  clientName: z.string().trim().min(1).max(160), roleTitle: z.string().max(160), company: z.string().max(180),
  quoteHtml: z.string().trim().min(1).max(100_000), rating: z.number().int().min(1).max(5).nullable(),
  avatarMediaId: z.union([z.literal(""), z.uuid()]), featured: z.boolean(), published: z.boolean(),
  displayOrder: z.number().int().min(0),
});
const parseOptionalNumber = (value) => value === "" ? null : Number(value);

export default function TestimonialsPage() {
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const queryClient = useQueryClient();
  const toast = useToast();
  const items = useQuery({ queryKey: ["admin-testimonials"], queryFn: async () => (await apiClient.get("/admin/testimonials")).data.data });
  const form = useForm({ resolver: zodResolver(schema), defaultValues: blank, mode: "onBlur" });
  const { register, handleSubmit, reset, formState: { errors } } = form;

  useEffect(() => {
    if (editing === null) return;
    reset(editing === "new" ? { ...blank } : { ...editing, avatarMediaId: editing.avatarMediaId ?? "", rating: editing.rating ?? null, roleTitle: editing.roleTitle ?? "", company: editing.company ?? "" });
  }, [editing, reset]);

  const save = useMutation({
    mutationFn: async (values) => {
      const payload = { ...values, avatarMediaId: values.avatarMediaId || null };
      const response = editing === "new" ? await apiClient.post("/admin/testimonials", payload) : await apiClient.put(`/admin/testimonials/${editing.id}`, payload);
      return response.data.data;
    },
    onSuccess: async () => { setEditing(null); toast("Testimonial saved."); await queryClient.invalidateQueries({ queryKey: ["admin-testimonials"] }); },
    onError: (error) => toast(apiErrorMessage(error, "Testimonial could not be saved."), "error"),
  });
  const remove = useMutation({
    mutationFn: async (id) => apiClient.delete(`/admin/testimonials/${id}`),
    onSuccess: async () => { setDeleting(null); toast("Testimonial moved to deleted records."); await queryClient.invalidateQueries({ queryKey: ["admin-testimonials"] }); },
    onError: (error) => toast(apiErrorMessage(error, "Testimonial could not be deleted."), "error"),
  });

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-600">Website content</p><h1 className="mt-2 text-3xl font-semibold tracking-tight text-[var(--text-primary)]">Testimonials</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--text-muted)]">Save client feedback as drafts until it is approved for publication. Avatars must be public verified images.</p></div><Button onClick={() => setEditing("new")}><Plus size={15} />Add testimonial</Button></div>
      {items.isLoading ? <div className="grid gap-4 md:grid-cols-2"><Skeleton className="h-44" /><Skeleton className="h-44" /></div> : items.isError ? <Card className="p-6"><p className="font-semibold text-[var(--text-primary)]">Testimonials could not be loaded</p><p className="mt-2 text-sm text-rose-700">{apiErrorMessage(items.error)}</p><Button className="mt-4" onClick={() => items.refetch()}>Try again</Button></Card> : items.data?.length ? <div className="grid gap-4 md:grid-cols-2">{items.data.map((item) => <Card key={item.id} className="flex flex-col p-5"><div className="flex items-center justify-between gap-3"><span className="grid size-10 place-items-center rounded-xl border border-amber-500/20 bg-amber-500/10 text-amber-600"><MessageSquareQuote size={18} /></span><Badge tone={item.published ? "green" : "amber"}>{item.published ? "Published" : "Draft"}</Badge></div><p className="mt-4 line-clamp-4 text-sm leading-6 text-[var(--text-secondary)]">{item.quoteHtml.replace(/<[^>]*>/g, " ")}</p><div className="mt-4 flex items-end justify-between gap-3 border-t border-[var(--border-subtle)] pt-4"><div><p className="font-semibold text-[var(--text-primary)]">{item.clientName}</p><p className="mt-1 text-xs text-[var(--text-muted)]">{[item.roleTitle, item.company].filter(Boolean).join(" · ") || "Client"}{item.rating ? ` · ${item.rating}/5` : ""}</p></div><div className="flex gap-2"><Button variant="secondary" size="sm" onClick={() => setEditing(item)}><Pencil size={13} />Edit</Button><Button variant="danger" size="sm" aria-label={`Delete testimonial by ${item.clientName}`} onClick={() => setDeleting(item)}><Trash2 size={13} /></Button></div></div></Card>)}</div> : <Card><EmptyState icon={MessageSquareQuote} title="No testimonials yet" description="Add client feedback and publish the entries approved for your website." action={<Button onClick={() => setEditing("new")}><Plus size={15} />Add testimonial</Button>} /></Card>}

      <Modal open={editing !== null} onClose={() => setEditing(null)} title={`${editing === "new" ? "Add" : "Edit"} testimonial`}>
        <form onSubmit={handleSubmit((values) => save.mutate(values))} className="max-h-[75vh] space-y-4 overflow-y-auto pr-1">
          <div className="grid gap-4 sm:grid-cols-2"><Input label="Client name" error={errors.clientName?.message} {...register("clientName")} /><Input label="Role" {...register("roleTitle")} /><Input label="Company" {...register("company")} /><Input type="number" min="1" max="5" label="Rating (1–5)" {...register("rating", { setValueAs: parseOptionalNumber })} /></div>
          <label className="block space-y-2"><span className="text-sm font-medium text-[var(--text-secondary)]">Quote (HTML allowed)</span><textarea rows={6} {...register("quoteHtml")} className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3 text-sm leading-6 text-[var(--text-primary)] outline-none focus:border-amber-500" />{errors.quoteHtml && <span role="alert" className="text-xs text-rose-600">{errors.quoteHtml.message}</span>}</label>
          <Input label="Public avatar media ID" hint="Optional: use a verified public image from Media Library." error={errors.avatarMediaId?.message} {...register("avatarMediaId")} />
          <Input type="number" min="0" label="Display order" {...register("displayOrder", { valueAsNumber: true })} />
          <div className="grid gap-3 sm:grid-cols-2"><label className="flex items-center gap-2 text-sm text-[var(--text-secondary)]"><input type="checkbox" className="accent-amber-400" {...register("published")} />Published on the public site</label><label className="flex items-center gap-2 text-sm text-[var(--text-secondary)]"><input type="checkbox" className="accent-amber-400" {...register("featured")} />Featured testimonial</label></div>
          <div className="flex justify-end gap-2 border-t border-[var(--border-subtle)] pt-4"><Button type="button" variant="ghost" onClick={() => setEditing(null)}>Cancel</Button><Button type="submit" disabled={save.isPending}>{save.isPending ? "Saving…" : "Save testimonial"}</Button></div>
        </form>
      </Modal>
      <Modal open={deleting !== null} onClose={() => setDeleting(null)} title="Delete testimonial?">
        <p className="text-sm leading-6 text-[var(--text-secondary)]">Move feedback from <strong className="text-[var(--text-primary)]">{deleting?.clientName}</strong> to deleted records?</p>
        <div className="mt-5 flex justify-end gap-2"><Button variant="ghost" onClick={() => setDeleting(null)}>Cancel</Button><Button variant="danger" disabled={remove.isPending} onClick={() => remove.mutate(deleting.id)}>{remove.isPending ? "Deleting…" : "Delete testimonial"}</Button></div>
      </Modal>
    </div>
  );
}
