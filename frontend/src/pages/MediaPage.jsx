import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Download, ExternalLink, FileImage, FileText, Trash2, UploadCloud } from "lucide-react";
import { useForm } from "react-hook-form";
import { useState } from "react";
import { Badge, Button, Card, EmptyState, Modal, Skeleton, Table, useToast } from "../components/ui.jsx";
import { apiClient, apiErrorMessage } from "../lib/api.js";

const mediaSchema = z.object({
  file: z.custom((value) => value && typeof value === "object" && value.length === 1, "Choose one file to upload"),
  purpose: z.enum(["PROFILE_IMAGE", "RESUME", "PORTFOLIO_IMAGE", "BLOG_IMAGE", "PROJECT_DOCUMENT", "INQUIRY_ATTACHMENT"]),
  visibility: z.enum(["PRIVATE", "PUBLIC"]),
}).superRefine((values, context) => {
  if (values.file?.[0]?.size > 10 * 1024 * 1024) {
    context.addIssue({ code: "custom", path: ["file"], message: "Choose a file under 10 MB" });
  }
  if (values.visibility === "PUBLIC" && ["PROJECT_DOCUMENT", "INQUIRY_ATTACHMENT"].includes(values.purpose)) {
    context.addIssue({ code: "custom", path: ["visibility"], message: "Only images and resume PDFs can be public" });
  }
});

const purposeLabels = {
  PROFILE_IMAGE: "Profile image",
  RESUME: "Public resume (PDF)",
  PORTFOLIO_IMAGE: "Portfolio image",
  BLOG_IMAGE: "Blog image",
  PROJECT_DOCUMENT: "Project document",
  INQUIRY_ATTACHMENT: "Inquiry attachment",
};

export default function MediaPage() {
  const [page, setPage] = useState(0);
  const [deleting, setDeleting] = useState(null);
  const toast = useToast();
  const queryClient = useQueryClient();
  const { register, handleSubmit, reset, setValue, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(mediaSchema),
    defaultValues: { purpose: "PROFILE_IMAGE", visibility: "PUBLIC" },
  });
  const media = useQuery({
    queryKey: ["media", page],
    queryFn: async () => {
      const { data } = await apiClient.get(`/admin/media?page=${page}&size=25`);
      return data.data;
    },
  });
  const upload = useMutation({
    mutationFn: async (values) => {
      const body = new FormData();
      body.append("file", values.file[0]);
      body.append("purpose", values.purpose);
      body.append("visibility", values.visibility);
      const { data } = await apiClient.post("/admin/media", body);
      return data.data;
    },
    onSuccess: async () => {
      toast("Media file uploaded");
      setPage(0);
      reset({ purpose: "PROFILE_IMAGE", visibility: "PUBLIC", file: undefined });
      await queryClient.invalidateQueries({ queryKey: ["media"] });
      await queryClient.invalidateQueries({ queryKey: ["public"] });
      await queryClient.invalidateQueries({ queryKey: ["public", "profile"] });
    },
    onError: (error) => toast(apiErrorMessage(error, "Upload failed"), "error"),
  });
  const toggleVisibility = useMutation({
    mutationFn: async (row) => {
      const next = row.visibility === "PUBLIC" ? "PRIVATE" : "PUBLIC";
      const { data } = await apiClient.patch(`/admin/media/${row.id}/visibility?visibility=${next}`);
      return data.data;
    },
    onSuccess: () => {
      toast("Media visibility updated");
      queryClient.invalidateQueries({ queryKey: ["media"] });
      queryClient.invalidateQueries({ queryKey: ["public"] });
      queryClient.invalidateQueries({ queryKey: ["public", "profile"] });
    },
    onError: (error) => toast(apiErrorMessage(error, "Cannot change visibility"), "error"),
  });
  const remove = useMutation({
    mutationFn: async (id) => apiClient.delete(`/admin/media/${id}`),
    onSuccess: async () => {
      toast("Media file deleted");
      setDeleting(null);
      if (media.data?.content?.length === 1 && page > 0) {
        setPage((p) => p - 1);
      }
      await queryClient.invalidateQueries({ queryKey: ["media"] });
      await queryClient.invalidateQueries({ queryKey: ["public"] });
      await queryClient.invalidateQueries({ queryKey: ["public", "profile"] });
    },
    onError: (error) => toast(apiErrorMessage(error, "Failed to delete file"), "error"),
  });

  async function downloadPrivateMedia(row) {
    try {
      const { data } = await apiClient.get(`/admin/media/${row.id}/download`, { responseType: "blob" });
      const objectUrl = window.URL.createObjectURL(new Blob([data], { type: row.contentType }));
      const a = document.createElement("a");
      a.href = objectUrl;
      a.download = row.originalFilename;
      a.click();
      window.URL.revokeObjectURL(objectUrl);
    } catch (err) {
      toast(apiErrorMessage(err, "Failed to download file"), "error");
    }
  }

  async function onSubmit(values) {
    try {
      await upload.mutateAsync(values);
    } catch {
      // The mutation error is already surfaced through its toast handler.
    }
  }

  const columns = [
    {
      key: "name",
      label: "File",
      render: (row) => (
        <div className="flex items-center gap-3">
          {row.contentType.startsWith("image/") && row.visibility === "PUBLIC" ? (
            <img
              src={row.downloadUrl}
              alt={row.originalFilename}
              className="size-10 shrink-0 rounded-xl object-cover border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
              onError={(e) => { e.currentTarget.style.display = "none"; }}
            />
          ) : (
            <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-muted)]">
              {row.contentType.startsWith("image/") ? <FileImage size={18} /> : <FileText size={18} />}
            </span>
          )}
          <div className="min-w-0">
            <p className="max-w-[18rem] truncate font-medium text-[var(--text-secondary)]">{row.originalFilename}</p>
            <p className="mt-1 text-xs text-[var(--text-muted)]">{row.contentType} · {formatBytes(row.byteSize)}</p>
            <p className="mt-1 max-w-[18rem] select-all truncate font-mono text-[10px] text-[var(--text-muted)]" title={row.id}>{row.id}</p>
          </div>
        </div>
      ),
    },
    { key: "purpose", label: "Purpose", render: (row) => <span className="text-[var(--text-muted)]">{purposeLabels[row.purpose]}</span> },
    {
      key: "visibility",
      label: "Visibility",
      render: (row) => {
        const isDoc = ["PROJECT_DOCUMENT", "INQUIRY_ATTACHMENT"].includes(row.purpose);
        return (
          <button
            type="button"
            disabled={isDoc || toggleVisibility.isPending}
            title={isDoc ? "Documents must be private" : "Click to toggle Public / Private"}
            onClick={() => toggleVisibility.mutate(row)}
            className={isDoc ? "cursor-default" : "cursor-pointer transition-opacity hover:opacity-80"}
          >
            <Badge tone={row.visibility === "PUBLIC" ? "green" : "slate"}>
              {row.visibility.toLowerCase()}
            </Badge>
          </button>
        );
      },
    },
    { key: "createdAt", label: "Added", render: (row) => <time className="text-xs text-[var(--text-muted)]">{new Date(row.createdAt).toLocaleDateString()}</time> },
    {
      key: "actions",
      label: "Actions",
      render: (row) => (
        <div className="flex items-center gap-1">
          {row.visibility === "PUBLIC" ? (
            <a
              href={row.downloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg p-2 text-[var(--text-muted)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)]"
              title="Open file in new tab"
            >
              <ExternalLink size={14} />
            </a>
          ) : (
            <button
              type="button"
              onClick={() => downloadPrivateMedia(row)}
              className="rounded-lg p-2 text-[var(--text-muted)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)]"
              title="Download private file"
            >
              <Download size={14} />
            </button>
          )}
          <Button
            size="sm"
            variant="ghost"
            aria-label={`Delete ${row.originalFilename}`}
            className="text-rose-400 hover:bg-rose-500/10 hover:text-rose-300"
            onClick={() => setDeleting(row)}
          >
            <Trash2 size={13} />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-7">
      <div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-600">System</p><h1 className="mt-2 text-3xl font-semibold tracking-tight text-[var(--text-primary)]">Media library</h1><p className="mt-2 text-sm text-[var(--text-muted)]">Files are stored outside the web root with content verified before upload.</p></div>
      <Card className="p-5 sm:p-6">
        <div className="mb-5 flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl border border-amber-500/20 bg-amber-500/10 text-amber-600"><UploadCloud size={18} /></span><div><h2 className="font-semibold text-[var(--text-primary)]">Upload a file</h2><p className="mt-1 text-xs text-[var(--text-muted)]">PNG, JPEG, GIF, WebP up to 5 MB; PDF up to 10 MB. Only resume PDFs may be public.</p></div></div>
        <form className="grid gap-4 md:grid-cols-2 xl:grid-cols-[1.5fr_1fr_1fr_auto] xl:items-end" onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="space-y-2"><label htmlFor="media-file" className="block text-sm font-medium text-[var(--text-secondary)]">File</label><input id="media-file" type="file" accept="image/png,image/jpeg,image/gif,image/webp,application/pdf" className="block w-full cursor-pointer rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-[9px] text-xs text-[var(--text-muted)] file:mr-3 file:rounded-lg file:border-0 file:bg-white/[0.08] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-slate-200" {...register("file")} />{errors.file && <p role="alert" className="text-xs text-rose-600">{errors.file.message}</p>}</div>
          <div className="space-y-2">
            <label htmlFor="media-purpose" className="block text-sm font-medium text-[var(--text-secondary)]">Purpose</label>
            <select
              id="media-purpose"
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3 text-sm text-[var(--text-primary)] outline-none focus:border-amber-500"
              {...register("purpose", {
                onChange: (e) => {
                  const p = e.target.value;
                  setValue("visibility", ["PROJECT_DOCUMENT", "INQUIRY_ATTACHMENT"].includes(p) ? "PRIVATE" : "PUBLIC");
                },
              })}
            >
              {Object.entries(purposeLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </div>
          <div className="space-y-2"><label htmlFor="media-visibility" className="block text-sm font-medium text-[var(--text-secondary)]">Visibility</label><select id="media-visibility" className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3 text-sm text-[var(--text-primary)] outline-none focus:border-amber-500" {...register("visibility")}><option value="PRIVATE">Private</option><option value="PUBLIC">Public image</option></select>{errors.visibility && <p role="alert" className="text-xs text-rose-600">{errors.visibility.message}</p>}</div>
          <Button type="submit" disabled={isSubmitting || upload.isPending} className="h-[46px]">{isSubmitting || upload.isPending ? "Uploading…" : "Upload"}</Button>
        </form>
      </Card>
      <Card className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-4"><div><h2 className="font-semibold text-[var(--text-primary)]">Uploaded files</h2><p className="mt-1 text-xs text-[var(--text-muted)]">{media.data ? `${media.data.totalElements} total files` : "Stored media"}</p></div></div>
        {media.isLoading ? <div className="space-y-4 p-5"><Skeleton /><Skeleton /><Skeleton /></div> : media.isError ? <EmptyState title="Could not load media" description="Check your connection and refresh this page." /> : <Table columns={columns} rows={media.data?.content ?? []} empty={<EmptyState icon={FileImage} title="No media files yet" description="Uploaded files will appear here." />} />}
        {media.data?.totalPages > 1 && <div className="flex items-center justify-between border-t border-[var(--border-subtle)] px-5 py-4"><p className="text-xs text-[var(--text-muted)]">Page {media.data.page + 1} of {media.data.totalPages}</p><div className="flex gap-2"><Button variant="secondary" size="sm" disabled={page === 0} onClick={() => setPage((value) => value - 1)}>Previous</Button><Button variant="secondary" size="sm" disabled={page + 1 >= media.data.totalPages} onClick={() => setPage((value) => value + 1)}>Next</Button></div></div>}
      </Card>
      <Modal open={Boolean(deleting)} onClose={() => setDeleting(null)} title="Delete media file?">
        <p className="text-sm leading-6 text-[var(--text-secondary)]">
          Are you sure you want to delete <span className="font-semibold text-[var(--text-primary)]">{deleting?.originalFilename}</span>? This permanently removes the file from storage.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setDeleting(null)}>Cancel</Button>
          <Button variant="danger" disabled={remove.isPending} onClick={() => remove.mutate(deleting.id)}>
            {remove.isPending ? "Deleting…" : "Delete file"}
          </Button>
        </div>
      </Modal>
    </div>
  );
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
