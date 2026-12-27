import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { BookOpenText, Pencil, Plus, Tag, Trash2 } from "lucide-react";
import { Badge, Button, Card, EmptyState, Input, Modal, Skeleton, useToast } from "../components/ui.jsx";
import { apiClient, apiErrorMessage } from "../lib/api.js";

const taxonomy = {
  categories: { label: "Categories", singular: "category", path: "/admin/blog/categories", queryKey: "admin-blog-categories", empty: { name: "", slug: "", description: "", active: true }, schema: z.object({ name: z.string().trim().min(1).max(120), slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(140), description: z.string().max(500), active: z.boolean() }) },
  tags: { label: "Tags", singular: "tag", path: "/admin/blog/tags", queryKey: "admin-blog-tags", empty: { name: "", slug: "", active: true }, schema: z.object({ name: z.string().trim().min(1).max(100), slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(120), active: z.boolean() }) },
};
const blankPost = { title: "", slug: "", excerpt: "", contentHtml: "", published: false, featured: false, coverMediaId: "", seoTitle: "", seoDescription: "", categoryIds: [], tagIds: [] };
const postSchema = z.object({
  title: z.string().trim().min(1).max(240), slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use a lowercase slug separated by hyphens").max(240),
  excerpt: z.string().max(600), contentHtml: z.string().trim().min(1).max(500_000), published: z.boolean(), featured: z.boolean(),
  coverMediaId: z.union([z.literal(""), z.uuid()]), seoTitle: z.string().max(180), seoDescription: z.string().max(320),
  categoryIds: z.array(z.uuid()).max(30), tagIds: z.array(z.uuid()).max(50),
});

function TaxonomyManager({ kind }) {
  const config = taxonomy[kind];
  const [editing, setEditing] = useState(null);
  const queryClient = useQueryClient();
  const toast = useToast();
  const items = useQuery({ queryKey: [config.queryKey], queryFn: async () => (await apiClient.get(config.path)).data.data });
  const form = useForm({ resolver: zodResolver(config.schema), defaultValues: config.empty, mode: "onBlur" });
  const { register, handleSubmit, reset, formState: { errors } } = form;
  useEffect(() => { if (editing !== null) reset(editing === "new" ? { ...config.empty } : editing); }, [editing, config.empty, reset]);
  const save = useMutation({
    mutationFn: async (values) => {
      const response = editing === "new" ? await apiClient.post(config.path, values) : await apiClient.put(`${config.path}/${editing.id}`, values);
      return response.data.data;
    },
    onSuccess: async () => { setEditing(null); toast(`Blog ${config.singular} saved.`); await queryClient.invalidateQueries({ queryKey: [config.queryKey] }); },
    onError: (error) => toast(apiErrorMessage(error, `Blog ${config.singular} could not be saved.`), "error"),
  });
  return <div className="space-y-5"><div className="flex items-end justify-between gap-4"><div><h2 className="text-xl font-semibold text-[var(--text-primary)]">{config.label}</h2><p className="mt-1 text-sm text-[var(--text-muted)]">Inactive entries remain assigned to old posts but do not appear in public taxonomy lists.</p></div><Button onClick={() => setEditing("new")}><Plus size={14} />Add {config.singular}</Button></div>
    {items.isLoading ? <div className="grid gap-3 sm:grid-cols-2"><Skeleton className="h-24" /><Skeleton className="h-24" /></div> : items.isError ? <Card className="p-5"><p className="font-semibold text-[var(--text-primary)]">{config.label} could not be loaded</p><p className="mt-2 text-sm text-rose-700">{apiErrorMessage(items.error)}</p></Card> : items.data?.length ? <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{items.data.map((item) => <Card key={item.id} className="flex items-center gap-3 p-4"><span className="grid size-9 place-items-center rounded-xl border border-amber-500/20 bg-amber-500/10 text-amber-600"><Tag size={16} /></span><div className="min-w-0 flex-1"><p className="truncate font-semibold text-[var(--text-primary)]">{item.name}</p><p className="mt-1 truncate font-mono text-[11px] text-[var(--text-muted)]">{item.slug}</p></div><Badge tone={item.active ? "green" : "slate"}>{item.active ? "Active" : "Inactive"}</Badge><Button size="sm" variant="secondary" aria-label={`Edit ${item.name}`} onClick={() => setEditing(item)}><Pencil size={13} /></Button></Card>)}</div> : <Card><EmptyState icon={Tag} title={`No ${config.label.toLowerCase()} yet`} description="Create a taxonomy entry to organize posts." /></Card>}
    <Modal open={editing !== null} onClose={() => setEditing(null)} title={`${editing === "new" ? "Add" : "Edit"} blog ${config.singular}`}><form onSubmit={handleSubmit((values) => save.mutate(values))} className="space-y-4"><Input label="Name" error={errors.name?.message} {...register("name")} /><Input label="Slug" error={errors.slug?.message} {...register("slug")} />{kind === "categories" && <label className="block space-y-2"><span className="text-sm font-medium text-[var(--text-secondary)]">Description</span><textarea rows={3} {...register("description")} className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3 text-sm text-[var(--text-primary)] outline-none focus:border-amber-500" /></label>}<label className="flex items-center gap-2 text-sm text-[var(--text-secondary)]"><input type="checkbox" className="accent-amber-400" {...register("active")} />Active in public taxonomy</label><div className="flex justify-end gap-2 border-t border-[var(--border-subtle)] pt-4"><Button type="button" variant="ghost" onClick={() => setEditing(null)}>Cancel</Button><Button type="submit" disabled={save.isPending}>{save.isPending ? "Saving…" : `Save ${config.singular}`}</Button></div></form></Modal>
  </div>;
}

function PostsManager() {
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const queryClient = useQueryClient();
  const toast = useToast();
  const posts = useQuery({ queryKey: ["admin-blog-posts"], queryFn: async () => (await apiClient.get("/admin/blog/posts")).data.data });
  const categories = useQuery({ queryKey: [taxonomy.categories.queryKey], queryFn: async () => (await apiClient.get(taxonomy.categories.path)).data.data });
  const tags = useQuery({ queryKey: [taxonomy.tags.queryKey], queryFn: async () => (await apiClient.get(taxonomy.tags.path)).data.data });
  const form = useForm({ resolver: zodResolver(postSchema), defaultValues: blankPost, mode: "onBlur" });
  const { register, handleSubmit, reset, formState: { errors } } = form;
  useEffect(() => {
    if (editing === null) return;
    reset(editing === "new" ? { ...blankPost, categoryIds: [], tagIds: [] } : {
      ...editing, excerpt: editing.excerpt ?? "", coverMediaId: editing.coverMediaId ?? "", seoTitle: editing.seoTitle ?? "", seoDescription: editing.seoDescription ?? "",
      categoryIds: editing.categories.map((item) => item.id), tagIds: editing.tags.map((item) => item.id),
    });
  }, [editing, reset]);
  const save = useMutation({
    mutationFn: async (values) => {
      const payload = { ...values, coverMediaId: values.coverMediaId || null };
      const response = editing === "new" ? await apiClient.post("/admin/blog/posts", payload) : await apiClient.put(`/admin/blog/posts/${editing.id}`, payload);
      return response.data.data;
    },
    onSuccess: async () => { setEditing(null); toast("Blog post saved."); await queryClient.invalidateQueries({ queryKey: ["admin-blog-posts"] }); },
    onError: (error) => toast(apiErrorMessage(error, "Blog post could not be saved."), "error"),
  });
  const remove = useMutation({
    mutationFn: async (id) => apiClient.delete(`/admin/blog/posts/${id}`),
    onSuccess: async () => { setDeleting(null); toast("Blog post moved to deleted records."); await queryClient.invalidateQueries({ queryKey: ["admin-blog-posts"] }); },
    onError: (error) => toast(apiErrorMessage(error, "Blog post could not be deleted."), "error"),
  });
  return <div className="space-y-5"><div className="flex items-end justify-between gap-4"><div><h2 className="text-xl font-semibold text-[var(--text-primary)]">Posts</h2><p className="mt-1 text-sm text-[var(--text-muted)]">Save drafts, publish, and unpublish posts. Re-publishing starts a new publish date.</p></div><Button onClick={() => setEditing("new")}><Plus size={14} />Write post</Button></div>
    {posts.isLoading ? <div className="space-y-3"><Skeleton className="h-28" /><Skeleton className="h-28" /></div> : posts.isError ? <Card className="p-5"><p className="font-semibold text-[var(--text-primary)]">Blog posts could not be loaded</p><p className="mt-2 text-sm text-rose-700">{apiErrorMessage(posts.error)}</p></Card> : posts.data?.length ? <div className="space-y-3">{posts.data.map((post) => <Card key={post.id} className="flex flex-wrap items-start gap-4 p-5"><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h3 className="font-semibold text-[var(--text-primary)]">{post.title}</h3><Badge tone={post.published ? "green" : "amber"}>{post.published ? "Published" : "Draft"}</Badge></div><p className="mt-1 font-mono text-xs text-[var(--text-muted)]">/{post.slug}</p><p className="mt-2 line-clamp-2 text-sm leading-6 text-[var(--text-muted)]">{post.excerpt || post.contentHtml.replace(/<[^>]*>/g, " ")}</p><p className="mt-2 text-xs text-[var(--text-muted)]">{post.categories.map((item) => item.name).join(", ") || "Uncategorized"}{post.tags.length ? ` · ${post.tags.map((item) => item.name).join(", ")}` : ""}{post.publishedAt ? ` · ${new Date(post.publishedAt).toLocaleDateString()}` : ""}</p></div><div className="flex gap-2"><Button variant="secondary" size="sm" onClick={() => setEditing(post)}><Pencil size={13} />Edit</Button><Button variant="danger" size="sm" aria-label={`Delete ${post.title}`} onClick={() => setDeleting(post)}><Trash2 size={13} /></Button></div></Card>)}</div> : <Card><EmptyState icon={BookOpenText} title="No blog posts yet" description="Write a draft, add categories and tags, then publish it when ready." action={<Button onClick={() => setEditing("new")}><Plus size={14} />Write post</Button>} /></Card>}
    <Modal open={editing !== null} onClose={() => setEditing(null)} title={`${editing === "new" ? "Write" : "Edit"} blog post`}>
      <form onSubmit={handleSubmit((values) => save.mutate(values))} className="max-h-[78vh] space-y-4 overflow-y-auto pr-1">
        <Input label="Post title" error={errors.title?.message} {...register("title")} /><Input label="URL slug" error={errors.slug?.message} {...register("slug")} />
        <label className="block space-y-2"><span className="text-sm font-medium text-[var(--text-secondary)]">Excerpt</span><textarea rows={2} {...register("excerpt")} className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3 text-sm text-[var(--text-primary)] outline-none focus:border-amber-500" /></label>
        <label className="block space-y-2"><span className="text-sm font-medium text-[var(--text-secondary)]">Article content (HTML allowed)</span><textarea rows={9} {...register("contentHtml")} className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3 text-sm leading-6 text-[var(--text-primary)] outline-none focus:border-amber-500" />{errors.contentHtml && <span role="alert" className="text-xs text-rose-600">{errors.contentHtml.message}</span>}<span className="block text-xs text-[var(--text-muted)]">The server sanitizes markup before storing it.</span></label>
        <Input label="Public cover image media ID" hint="Optional: use a public verified image from Media Library." error={errors.coverMediaId?.message} {...register("coverMediaId")} />
        <div className="grid gap-4 md:grid-cols-2"><div className="space-y-2"><label className="block text-sm font-medium text-[var(--text-secondary)]" htmlFor="blog-categories">Categories</label><select id="blog-categories" multiple {...register("categoryIds")} className="min-h-28 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-sm text-[var(--text-primary)]">{(categories.data ?? []).map((item) => <option key={item.id} value={item.id}>{item.name}{item.active ? "" : " (inactive)"}</option>)}</select></div><div className="space-y-2"><label className="block text-sm font-medium text-[var(--text-secondary)]" htmlFor="blog-tags">Tags</label><select id="blog-tags" multiple {...register("tagIds")} className="min-h-28 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-sm text-[var(--text-primary)]">{(tags.data ?? []).map((item) => <option key={item.id} value={item.id}>{item.name}{item.active ? "" : " (inactive)"}</option>)}</select></div></div><p className="text-xs text-[var(--text-muted)]">Use Ctrl/Cmd to select multiple. Manage lists in the Categories and Tags tabs.</p>
        <div className="grid gap-3 sm:grid-cols-2"><label className="flex items-center gap-2 text-sm text-[var(--text-secondary)]"><input type="checkbox" className="accent-amber-400" {...register("published")} />Published on the public site</label><label className="flex items-center gap-2 text-sm text-[var(--text-secondary)]"><input type="checkbox" className="accent-amber-400" {...register("featured")} />Featured post</label></div>
        <div className="border-t border-[var(--border-subtle)] pt-4"><p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Search metadata</p><div className="space-y-4"><Input label="SEO title" {...register("seoTitle")} /><label className="block space-y-2"><span className="text-sm font-medium text-[var(--text-secondary)]">SEO description</span><textarea rows={2} {...register("seoDescription")} className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3 text-sm text-[var(--text-primary)] outline-none focus:border-amber-500" /></label></div></div>
        <div className="flex justify-end gap-2 border-t border-[var(--border-subtle)] pt-4"><Button type="button" variant="ghost" onClick={() => setEditing(null)}>Cancel</Button><Button type="submit" disabled={save.isPending}>{save.isPending ? "Saving…" : "Save post"}</Button></div>
      </form>
    </Modal>
    <Modal open={deleting !== null} onClose={() => setDeleting(null)} title="Delete blog post?"><p className="text-sm leading-6 text-[var(--text-secondary)]">Move <strong className="text-[var(--text-primary)]">{deleting?.title}</strong> to deleted records?</p><div className="mt-5 flex justify-end gap-2"><Button variant="ghost" onClick={() => setDeleting(null)}>Cancel</Button><Button variant="danger" disabled={remove.isPending} onClick={() => remove.mutate(deleting.id)}>{remove.isPending ? "Deleting…" : "Delete post"}</Button></div></Modal>
  </div>;
}

export default function BlogPage() {
  const [tab, setTab] = useState("posts");
  return <div className="space-y-6"><div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-600">Website content</p><h1 className="mt-2 text-3xl font-semibold tracking-tight text-[var(--text-primary)]">Blog</h1></div><div className="flex flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-3">{[["posts", "Posts"], ["categories", "Categories"], ["tags", "Tags"]].map(([key, label]) => <Button key={key} variant={tab === key ? "primary" : "ghost"} size="sm" onClick={() => setTab(key)}>{label}</Button>)}</div>{tab === "posts" ? <PostsManager /> : <TaxonomyManager key={tab} kind={tab} />}</div>;
}
