import { useEffect, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { FolderKanban, Pencil, Plus, Trash2 } from "lucide-react";
import { Badge, Button, Card, EmptyState, Input, Modal, Skeleton, useToast } from "../components/ui.jsx";
import { apiClient, apiErrorMessage } from "../lib/api.js";

const blank = { title: "", slug: "", shortDescription: "", descriptionHtml: "", clientName: "", projectType: "", projectUrl: "", completedAt: "", featured: false, published: false, displayOrder: 0, seoTitle: "", seoDescription: "", coverMediaId: "", images: [], technologyIds: [] };
const schema = z.object({
  title: z.string().trim().min(1).max(180),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use a lowercase slug separated by hyphens").max(180),
  shortDescription: z.string().max(500), descriptionHtml: z.string().max(100_000), clientName: z.string().max(180),
  projectType: z.string().max(80), projectUrl: z.string().max(2048).refine((value) => value === "" || /^https:\/\/[^\s]+$/.test(value), "Use an https URL"),
  completedAt: z.string(), featured: z.boolean(), published: z.boolean(), displayOrder: z.number().int().min(0),
  seoTitle: z.string().max(180), seoDescription: z.string().max(320), coverMediaId: z.union([z.literal(""), z.uuid()]),
  images: z.array(z.object({ mediaFileId: z.uuid(), altText: z.string().trim().min(1).max(255), caption: z.string().max(500) })).max(30),
  technologyIds: z.array(z.uuid()).max(50),
}).superRefine((value, context) => {
  if (new Set(value.technologyIds).size !== value.technologyIds.length) context.addIssue({ code: "custom", path: ["technologyIds"], message: "Select each technology once" });
  if (new Set(value.images.map((image) => image.mediaFileId)).size !== value.images.length) context.addIssue({ code: "custom", path: ["images"], message: "Use each image once" });
});
const newImage = () => ({ mediaFileId: "", altText: "", caption: "" });

export default function PortfolioPage() {
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const queryClient = useQueryClient();
  const toast = useToast();
  const projects = useQuery({ queryKey: ["admin-portfolio"], queryFn: async () => (await apiClient.get("/admin/portfolio/projects")).data.data });
  const technologies = useQuery({ queryKey: ["admin-technologies"], queryFn: async () => (await apiClient.get("/admin/technologies")).data.data });
  const form = useForm({ resolver: zodResolver(schema), defaultValues: blank, mode: "onBlur" });
  const { register, control, handleSubmit, reset, formState: { errors } } = form;
  const images = useFieldArray({ control, name: "images", keyName: "fieldKey" });

  useEffect(() => {
    if (editing === null) return;
    reset(editing === "new" ? { ...blank, images: [], technologyIds: [] } : {
      ...editing, shortDescription: editing.shortDescription ?? "", descriptionHtml: editing.descriptionHtml ?? "",
      clientName: editing.clientName ?? "", projectType: editing.projectType ?? "", projectUrl: editing.projectUrl ?? "",
      completedAt: editing.completedAt ?? "", seoTitle: editing.seoTitle ?? "", seoDescription: editing.seoDescription ?? "",
      coverMediaId: editing.coverMediaId ?? "", images: editing.images.map(({ mediaFileId, altText, caption }) => ({ mediaFileId, altText, caption: caption ?? "" })),
      technologyIds: editing.technologies.map((technology) => technology.id),
    });
  }, [editing, reset]);

  const save = useMutation({
    mutationFn: async (values) => {
      const payload = { ...values, projectUrl: values.projectUrl || null, completedAt: values.completedAt || null, coverMediaId: values.coverMediaId || null };
      const response = editing === "new" ? await apiClient.post("/admin/portfolio/projects", payload) : await apiClient.put(`/admin/portfolio/projects/${editing.id}`, payload);
      return response.data.data;
    },
    onSuccess: async () => { setEditing(null); toast("Portfolio project saved."); await queryClient.invalidateQueries({ queryKey: ["admin-portfolio"] }); },
    onError: (error) => toast(apiErrorMessage(error, "Portfolio project could not be saved."), "error"),
  });
  const remove = useMutation({
    mutationFn: async (id) => apiClient.delete(`/admin/portfolio/projects/${id}`),
    onSuccess: async () => { setDeleting(null); toast("Project moved to deleted records."); await queryClient.invalidateQueries({ queryKey: ["admin-portfolio"] }); },
    onError: (error) => toast(apiErrorMessage(error, "Project could not be deleted."), "error"),
  });

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-600">Website content</p><h1 className="mt-2 text-3xl font-semibold tracking-tight text-[var(--text-primary)]">Portfolio projects</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--text-muted)]">Showcase projects are separate from client delivery records. Projects require public images and technologies from the catalog.</p></div><Button onClick={() => setEditing("new")}><Plus size={15} />Add project</Button></div>
      {projects.isLoading ? <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"><Skeleton className="h-48" /><Skeleton className="h-48" /></div> : projects.isError ? <Card className="p-6"><p className="font-semibold text-[var(--text-primary)]">Portfolio could not be loaded</p><p className="mt-2 text-sm text-rose-700">{apiErrorMessage(projects.error)}</p><Button className="mt-4" onClick={() => projects.refetch()}>Try again</Button></Card> : projects.data?.length ? <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{projects.data.map((item) => <Card key={item.id} className="flex flex-col p-5"><div className="flex items-start justify-between gap-3"><span className="grid size-10 place-items-center rounded-xl border border-amber-500/20 bg-amber-500/10 text-amber-600"><FolderKanban size={18} /></span><Badge tone={item.published ? "green" : "amber"}>{item.published ? "Published" : "Draft"}</Badge></div><h2 className="mt-4 text-lg font-semibold text-[var(--text-primary)]">{item.title}</h2><p className="mt-1 font-mono text-xs text-[var(--text-muted)]">/{item.slug}</p><p className="mt-3 line-clamp-3 flex-1 text-sm leading-6 text-[var(--text-muted)]">{item.shortDescription || "No summary added."}</p><p className="mt-4 text-xs text-[var(--text-muted)]">{item.images.length} gallery images · {item.technologies.length} technologies</p><div className="mt-4 flex justify-end gap-2 border-t border-[var(--border-subtle)] pt-4"><Button variant="secondary" size="sm" onClick={() => setEditing(item)}><Pencil size={13} />Edit</Button><Button variant="danger" size="sm" aria-label={`Delete ${item.title}`} onClick={() => setDeleting(item)}><Trash2 size={13} /></Button></div></Card>)}</div> : <Card><EmptyState icon={FolderKanban} title="No portfolio projects yet" description="Create a showcase project and publish it when the case study is ready." action={<Button onClick={() => setEditing("new")}><Plus size={15} />Add project</Button>} /></Card>}

      <Modal open={editing !== null} onClose={() => setEditing(null)} title={`${editing === "new" ? "Add" : "Edit"} portfolio project`}>
        <form onSubmit={handleSubmit((values) => save.mutate(values))} className="max-h-[78vh] space-y-4 overflow-y-auto pr-1">
          <div className="grid gap-4 sm:grid-cols-2"><Input label="Project title" error={errors.title?.message} {...register("title")} /><Input label="URL slug" error={errors.slug?.message} {...register("slug")} /><Input label="Client name" {...register("clientName")} /><Input label="Project type" placeholder="Web application" {...register("projectType")} /><Input type="date" label="Completed date" {...register("completedAt")} /><Input type="url" label="Project URL" placeholder="https://example.com" error={errors.projectUrl?.message} {...register("projectUrl")} /></div>
          <label className="block space-y-2"><span className="text-sm font-medium text-[var(--text-secondary)]">Short description</span><textarea rows={2} {...register("shortDescription")} className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3 text-sm text-[var(--text-primary)] outline-none focus:border-amber-500" /></label>
          <label className="block space-y-2"><span className="text-sm font-medium text-[var(--text-secondary)]">Case study (HTML allowed)</span><textarea rows={5} {...register("descriptionHtml")} className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3 text-sm leading-6 text-[var(--text-primary)] outline-none focus:border-amber-500" /></label>
          <Input label="Cover image media ID" hint="Optional: use a public verified image ID from Media Library." error={errors.coverMediaId?.message} {...register("coverMediaId")} />
          <section className="rounded-xl border border-[var(--border-subtle)] p-4"><div className="mb-3 flex items-center justify-between"><div><h3 className="text-sm font-semibold text-[var(--text-primary)]">Project gallery</h3><p className="mt-1 text-xs text-[var(--text-muted)]">Each image must be public; add useful alt text.</p></div><Button type="button" variant="secondary" size="sm" onClick={() => images.append(newImage())}><Plus size={13} />Add image</Button></div>{errors.images?.message && <p role="alert" className="mb-3 text-xs text-rose-600">{errors.images.message}</p>}{images.fields.length ? <div className="space-y-3">{images.fields.map((field, index) => <div key={field.fieldKey} className="grid gap-3 rounded-lg border border-[var(--border-subtle)] p-3 sm:grid-cols-2"><Input label="Media file ID" error={errors.images?.[index]?.mediaFileId?.message} {...register(`images.${index}.mediaFileId`)} /><Input label="Alt text" error={errors.images?.[index]?.altText?.message} {...register(`images.${index}.altText`)} /><Input label="Caption" {...register(`images.${index}.caption`)} /><Button type="button" variant="danger" size="sm" className="justify-self-start" onClick={() => images.remove(index)}><Trash2 size={13} />Remove image</Button></div>)}</div> : <p className="text-xs text-[var(--text-muted)]">No gallery images added.</p>}</section>
          <div className="space-y-2"><label className="block text-sm font-medium text-[var(--text-secondary)]" htmlFor="project-technologies">Technologies</label><select id="project-technologies" multiple {...register("technologyIds")} className="min-h-28 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-amber-500">{(technologies.data ?? []).map((item) => <option key={item.id} value={item.id} disabled={!item.active}>{item.name}{item.active ? "" : " (inactive)"}</option>)}</select><p className="text-xs text-slate-500">Use Ctrl/Cmd to select multiple technologies. Add catalog entries in Technologies.</p>{errors.technologyIds?.message && <p role="alert" className="text-xs text-rose-300">{errors.technologyIds.message}</p>}</div>
          <div className="grid gap-3 sm:grid-cols-2"><label className="flex items-center gap-2 text-sm text-[var(--text-secondary)]"><input type="checkbox" className="accent-amber-400" {...register("published")} />Published on the public site</label><label className="flex items-center gap-2 text-sm text-[var(--text-secondary)]"><input type="checkbox" className="accent-amber-400" {...register("featured")} />Featured project</label></div>
          <div className="grid gap-4 sm:grid-cols-2"><Input type="number" min="0" label="Display order" {...register("displayOrder", { valueAsNumber: true })} /><Input label="SEO title" {...register("seoTitle")} /></div><label className="block space-y-2"><span className="text-sm font-medium text-[var(--text-secondary)]">SEO description</span><textarea rows={2} {...register("seoDescription")} className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3 text-sm text-[var(--text-primary)] outline-none focus:border-amber-500" /></label>
          <div className="flex justify-end gap-2 border-t border-[var(--border-subtle)] pt-4"><Button type="button" variant="ghost" onClick={() => setEditing(null)}>Cancel</Button><Button type="submit" disabled={save.isPending}>{save.isPending ? "Saving…" : "Save project"}</Button></div>
        </form>
      </Modal>
      <Modal open={deleting !== null} onClose={() => setDeleting(null)} title="Delete portfolio project?">
        <p className="text-sm leading-6 text-[var(--text-secondary)]">Move <strong className="text-[var(--text-primary)]">{deleting?.title}</strong> to deleted records?</p><div className="mt-5 flex justify-end gap-2"><Button variant="ghost" onClick={() => setDeleting(null)}>Cancel</Button><Button variant="danger" disabled={remove.isPending} onClick={() => remove.mutate(deleting.id)}>{remove.isPending ? "Deleting…" : "Delete project"}</Button></div>
      </Modal>
    </div>
  );
}
