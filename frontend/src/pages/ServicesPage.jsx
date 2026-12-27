import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { BriefcaseBusiness, Pencil, Plus, Trash2 } from "lucide-react";
import { Badge, Button, Card, EmptyState, Input, Modal, Skeleton, useToast } from "../components/ui.jsx";
import { apiClient, apiErrorMessage } from "../lib/api.js";

const emptyService = {
  title: "", slug: "", shortDescription: "", descriptionHtml: "", iconName: "", published: false,
  featured: false, displayOrder: 0, seoTitle: "", seoDescription: "", coverMediaId: "",
};
const serviceSchema = z.object({
  title: z.string().trim().min(1, "Enter a service name").max(180),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use a lowercase slug separated by hyphens").max(180),
  shortDescription: z.string().max(500), descriptionHtml: z.string().max(100_000), iconName: z.string().max(80),
  published: z.boolean(), featured: z.boolean(), displayOrder: z.number().int().min(0),
  seoTitle: z.string().max(180), seoDescription: z.string().max(320),
  coverMediaId: z.union([z.literal(""), z.uuid()]),
});

export default function ServicesPage() {
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const queryClient = useQueryClient();
  const toast = useToast();
  const services = useQuery({
    queryKey: ["admin-services"],
    queryFn: async () => (await apiClient.get("/admin/services")).data.data,
  });
  const form = useForm({ resolver: zodResolver(serviceSchema), defaultValues: emptyService, mode: "onBlur" });
  const { register, handleSubmit, reset, formState: { errors } } = form;

  useEffect(() => {
    if (!editing) return;
    reset(editing === "new" ? { ...emptyService } : {
      ...editing,
      coverMediaId: editing.coverMediaId ?? "",
      shortDescription: editing.shortDescription ?? "",
      descriptionHtml: editing.descriptionHtml ?? "",
      iconName: editing.iconName ?? "",
      seoTitle: editing.seoTitle ?? "",
      seoDescription: editing.seoDescription ?? "",
    });
  }, [editing, reset]);

  const save = useMutation({
    mutationFn: async (values) => {
      const payload = { ...values, coverMediaId: values.coverMediaId || null };
      const response = editing === "new"
        ? await apiClient.post("/admin/services", payload)
        : await apiClient.put(`/admin/services/${editing.id}`, payload);
      return response.data.data;
    },
    onSuccess: async () => {
      setEditing(null);
      toast("Service saved.");
      await queryClient.invalidateQueries({ queryKey: ["admin-services"] });
    },
    onError: (error) => toast(apiErrorMessage(error, "Service could not be saved."), "error"),
  });

  const remove = useMutation({
    mutationFn: async (id) => apiClient.delete(`/admin/services/${id}`),
    onSuccess: async () => {
      setDeleting(null);
      toast("Service moved to deleted records.");
      await queryClient.invalidateQueries({ queryKey: ["admin-services"] });
    },
    onError: (error) => toast(apiErrorMessage(error, "Service could not be deleted."), "error"),
  });

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-600">Website content</p><h1 className="mt-2 text-3xl font-semibold tracking-tight text-[var(--text-primary)]">Services</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--text-muted)]">Create and publish service pages. Public reads include only published services that have not been deleted.</p></div><Button onClick={() => setEditing("new")}><Plus size={16} />Add service</Button></div>
      {services.isLoading ? <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"><Skeleton className="h-48" /><Skeleton className="h-48" /><Skeleton className="h-48" /></div> : services.isError ? <Card className="p-6"><p className="font-semibold text-[var(--text-primary)]">Services could not be loaded</p><p className="mt-2 text-sm text-rose-700">{apiErrorMessage(services.error)}</p><Button className="mt-4" onClick={() => services.refetch()}>Try again</Button></Card> : services.data?.length ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{services.data.map((item) => (
          <Card key={item.id} className="flex flex-col p-5"><div className="flex items-start justify-between gap-3"><span className="grid size-10 place-items-center rounded-xl border border-amber-500/20 bg-amber-500/10 text-amber-600"><BriefcaseBusiness size={18} /></span><Badge tone={item.published ? "green" : "amber"}>{item.published ? "Published" : "Draft"}</Badge></div><h2 className="mt-4 text-lg font-semibold text-[var(--text-primary)]">{item.title}</h2><p className="mt-1 font-mono text-xs text-[var(--text-muted)]">/{item.slug}</p><p className="mt-3 line-clamp-3 flex-1 text-sm leading-6 text-[var(--text-muted)]">{item.shortDescription || "No short description added."}</p><div className="mt-5 flex items-center justify-between border-t border-[var(--border-subtle)] pt-4"><span className="text-xs text-[var(--text-muted)]">Order {item.displayOrder}{item.featured ? " · Featured" : ""}</span><div className="flex gap-2"><Button variant="secondary" size="sm" onClick={() => setEditing(item)}><Pencil size={13} />Edit</Button><Button variant="danger" size="sm" aria-label={`Delete ${item.title}`} onClick={() => setDeleting(item)}><Trash2 size={13} /></Button></div></div></Card>
        ))}</div>
      ) : <Card><EmptyState icon={BriefcaseBusiness} title="No services yet" description="Create your first service, then publish it when the public copy is ready." action={<Button onClick={() => setEditing("new")}><Plus size={15} />Add service</Button>} /></Card>}

      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title={editing === "new" ? "Add service" : "Edit service"}>
        <form onSubmit={handleSubmit((values) => save.mutate(values))} className="max-h-[75vh] space-y-4 overflow-y-auto pr-1">
          <div className="grid gap-4 sm:grid-cols-2"><Input label="Service title" error={errors.title?.message} {...register("title")} /><Input label="URL slug" placeholder="web-application-development" error={errors.slug?.message} {...register("slug")} /><Input label="Icon name" placeholder="Code2" {...register("iconName")} /><Input type="number" min="0" label="Display order" {...register("displayOrder", { valueAsNumber: true })} /></div>
          <label className="block space-y-2"><span className="text-sm font-medium text-[var(--text-secondary)]">Short description</span><textarea rows={2} {...register("shortDescription")} className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3 text-sm leading-6 text-[var(--text-primary)] outline-none focus:border-amber-500" />{errors.shortDescription && <span role="alert" className="text-xs text-rose-600">{errors.shortDescription.message}</span>}</label>
          <label className="block space-y-2"><span className="text-sm font-medium text-[var(--text-secondary)]">Description (HTML allowed)</span><textarea rows={6} {...register("descriptionHtml")} className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3 text-sm leading-6 text-[var(--text-primary)] outline-none focus:border-amber-500" /><span className="block text-xs text-[var(--text-muted)]">Unsafe markup is removed by the server before storage.</span></label>
          <Input label="Public cover image media ID" hint="Optional: use a public verified image from Media Library." error={errors.coverMediaId?.message} {...register("coverMediaId")} />
          <div className="grid gap-3 sm:grid-cols-2"><label className="flex items-center gap-2 text-sm text-[var(--text-secondary)]"><input type="checkbox" className="accent-amber-400" {...register("published")} />Published on the public site</label><label className="flex items-center gap-2 text-sm text-[var(--text-secondary)]"><input type="checkbox" className="accent-amber-400" {...register("featured")} />Feature this service</label></div>
          <div className="border-t border-[var(--border-subtle)] pt-4"><p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Search metadata</p><div className="space-y-4"><Input label="SEO title" {...register("seoTitle")} /><label className="block space-y-2"><span className="text-sm font-medium text-[var(--text-secondary)]">SEO description</span><textarea rows={2} {...register("seoDescription")} className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3 text-sm text-[var(--text-primary)] outline-none focus:border-amber-500" /></label></div></div>
          <div className="flex justify-end gap-2 border-t border-[var(--border-subtle)] pt-4"><Button type="button" variant="ghost" onClick={() => setEditing(null)}>Cancel</Button><Button type="submit" disabled={save.isPending}>{save.isPending ? "Saving…" : "Save service"}</Button></div>
        </form>
      </Modal>
      <Modal open={Boolean(deleting)} onClose={() => setDeleting(null)} title="Delete service">
        <p className="text-sm leading-6 text-[var(--text-secondary)]">Move <strong className="text-[var(--text-primary)]">{deleting?.title}</strong> to deleted records? It will no longer be returned by public APIs.</p>
        <div className="mt-5 flex justify-end gap-2"><Button variant="ghost" onClick={() => setDeleting(null)}>Cancel</Button><Button variant="danger" disabled={remove.isPending} onClick={() => remove.mutate(deleting.id)}>{remove.isPending ? "Deleting…" : "Delete service"}</Button></div>
      </Modal>
    </div>
  );
}
