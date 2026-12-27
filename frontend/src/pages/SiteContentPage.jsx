import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { CircleHelp, Pencil, Plus, Trash2, Workflow } from "lucide-react";
import { Badge, Button, Card, EmptyState, Input, Modal, Skeleton, useToast } from "../components/ui.jsx";
import { apiClient, apiErrorMessage } from "../lib/api.js";

const definitions = {
  faqs: {
    title: "FAQs", singular: "FAQ", path: "/admin/content/faqs", queryKey: "admin-faqs",
    empty: { question: "", answerHtml: "", category: "", published: false, displayOrder: 0 },
    schema: z.object({ question: z.string().trim().min(1).max(500), answerHtml: z.string().trim().min(1).max(100_000), category: z.string().max(100), published: z.boolean(), displayOrder: z.number().int().min(0) }),
  },
  steps: {
    title: "Work-process steps", singular: "Step", path: "/admin/content/work-process", queryKey: "admin-work-process",
    empty: { title: "", descriptionHtml: "", iconName: "", published: false, displayOrder: 0 },
    schema: z.object({ title: z.string().trim().min(1).max(180), descriptionHtml: z.string().trim().min(1).max(100_000), iconName: z.string().max(80), published: z.boolean(), displayOrder: z.number().int().min(0) }),
  },
};

function ContentCollection({ mode }) {
  const config = definitions[mode];
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const queryClient = useQueryClient();
  const toast = useToast();
  const items = useQuery({ queryKey: [config.queryKey], queryFn: async () => (await apiClient.get(config.path)).data.data });
  const form = useForm({ resolver: zodResolver(config.schema), defaultValues: config.empty, mode: "onBlur" });
  const { register, handleSubmit, reset, formState: { errors } } = form;

  useEffect(() => {
    if (editing === null) return;
    reset(editing === "new" ? { ...config.empty } : editing);
  }, [editing, config.empty, reset]);

  const save = useMutation({
    mutationFn: async (values) => {
      const response = editing === "new"
        ? await apiClient.post(config.path, values)
        : await apiClient.put(`${config.path}/${editing.id}`, values);
      return response.data.data;
    },
    onSuccess: async () => {
      setEditing(null);
      toast(`${config.singular} saved.`);
      await queryClient.invalidateQueries({ queryKey: [config.queryKey] });
    },
    onError: (error) => toast(apiErrorMessage(error, `${config.singular} could not be saved.`), "error"),
  });
  const remove = useMutation({
    mutationFn: async (id) => apiClient.delete(`${config.path}/${id}`),
    onSuccess: async () => {
      setDeleting(null);
      toast(`${config.singular} deleted.`);
      await queryClient.invalidateQueries({ queryKey: [config.queryKey] });
    },
    onError: (error) => toast(apiErrorMessage(error, `${config.singular} could not be deleted.`), "error"),
  });
  const description = (item) => mode === "faqs" ? item.question : item.title;
  const body = (item) => mode === "faqs" ? item.answerHtml : item.descriptionHtml;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-600">Website content</p><h2 className="mt-2 text-2xl font-semibold text-[var(--text-primary)]">{config.title}</h2><p className="mt-2 text-sm text-[var(--text-muted)]">Draft entries stay private. HTML descriptions are sanitized before storage.</p></div><Button onClick={() => setEditing("new")}><Plus size={15} />Add {config.singular.toLowerCase()}</Button></div>
      {items.isLoading ? <div className="space-y-4"><Skeleton className="h-28" /><Skeleton className="h-28" /></div> : items.isError ? <Card className="p-6"><p className="font-semibold text-[var(--text-primary)]">{config.title} could not be loaded</p><p className="mt-2 text-sm text-rose-700">{apiErrorMessage(items.error)}</p><Button className="mt-4" onClick={() => items.refetch()}>Try again</Button></Card> : items.data?.length ? <div className="space-y-3">{items.data.map((item) => <Card key={item.id} className="flex flex-wrap items-start gap-4 p-5"><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h3 className="font-semibold text-[var(--text-primary)]">{description(item)}</h3><Badge tone={item.published ? "green" : "amber"}>{item.published ? "Published" : "Draft"}</Badge></div>{mode === "faqs" && item.category && <p className="mt-1 text-xs text-[var(--text-muted)]">{item.category}</p>}<p className="mt-2 line-clamp-2 text-sm leading-6 text-[var(--text-muted)]">{body(item).replace(/<[^>]*>/g, " ")}</p></div><div className="flex shrink-0 gap-2"><Button variant="secondary" size="sm" onClick={() => setEditing(item)}><Pencil size={13} />Edit</Button><Button variant="danger" size="sm" aria-label={`Delete ${config.singular}`} onClick={() => setDeleting(item)}><Trash2 size={13} /></Button></div></Card>)}</div> : <Card><EmptyState icon={mode === "faqs" ? CircleHelp : Workflow} title={`No ${config.title.toLowerCase()} yet`} description={`Add ${config.title.toLowerCase()} to the public website when the content is ready.`} action={<Button onClick={() => setEditing("new")}><Plus size={15} />Add {config.singular.toLowerCase()}</Button>} /></Card>}

      <Modal open={editing !== null} onClose={() => setEditing(null)} title={`${editing === "new" ? "Add" : "Edit"} ${config.singular}`}>
        <form onSubmit={handleSubmit((values) => save.mutate(values))} className="space-y-4">
          {mode === "faqs" ? <>
            <Input label="Question" error={errors.question?.message} {...register("question")} />
            <Input label="Category" {...register("category")} />
            <label className="block space-y-2"><span className="text-sm font-medium text-[var(--text-secondary)]">Answer (HTML allowed)</span><textarea rows={6} {...register("answerHtml")} className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3 text-sm leading-6 text-[var(--text-primary)] outline-none focus:border-amber-500" />{errors.answerHtml && <span role="alert" className="text-xs text-rose-600">{errors.answerHtml.message}</span>}</label>
          </> : <>
            <Input label="Step title" error={errors.title?.message} {...register("title")} />
            <Input label="Icon name" placeholder="Search, Code2, Send" {...register("iconName")} />
            <label className="block space-y-2"><span className="text-sm font-medium text-[var(--text-secondary)]">Description (HTML allowed)</span><textarea rows={6} {...register("descriptionHtml")} className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3 text-sm leading-6 text-[var(--text-primary)] outline-none focus:border-amber-500" />{errors.descriptionHtml && <span role="alert" className="text-xs text-rose-600">{errors.descriptionHtml.message}</span>}</label>
          </>}
          <Input type="number" min="0" label="Display order" {...register("displayOrder", { valueAsNumber: true })} />
          <label className="flex items-center gap-2 text-sm text-[var(--text-secondary)]"><input type="checkbox" className="accent-amber-400" {...register("published")} />Publish on the public site</label>
          <div className="flex justify-end gap-2 border-t border-[var(--border-subtle)] pt-4"><Button type="button" variant="ghost" onClick={() => setEditing(null)}>Cancel</Button><Button type="submit" disabled={save.isPending}>{save.isPending ? "Saving…" : `Save ${config.singular.toLowerCase()}`}</Button></div>
        </form>
      </Modal>
      <Modal open={deleting !== null} onClose={() => setDeleting(null)} title={`Delete ${config.singular.toLowerCase()}?`}>
        <p className="text-sm leading-6 text-[var(--text-secondary)]">Delete <strong className="text-[var(--text-primary)]">{deleting ? description(deleting) : ""}</strong>? This entry will be removed from the CMS.</p>
        <div className="mt-5 flex justify-end gap-2"><Button variant="ghost" onClick={() => setDeleting(null)}>Cancel</Button><Button variant="danger" disabled={remove.isPending} onClick={() => remove.mutate(deleting.id)}>{remove.isPending ? "Deleting…" : "Delete"}</Button></div>
      </Modal>
    </div>
  );
}

export default function SiteContentPage() {
  const [mode, setMode] = useState("faqs");
  return <div className="space-y-6"><div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-600">CMS</p><h1 className="mt-2 text-3xl font-semibold tracking-tight text-[var(--text-primary)]">FAQs & work process</h1></div><div className="flex gap-2 border-b border-[var(--border-subtle)] pb-3">{[["faqs", "FAQs"], ["steps", "Work process"]].map(([key, label]) => <Button key={key} variant={mode === key ? "primary" : "ghost"} size="sm" onClick={() => setMode(key)}>{label}</Button>)}</div><ContentCollection key={mode} mode={mode} /></div>;
}
