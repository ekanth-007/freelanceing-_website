import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { Save, Settings2 } from "lucide-react";
import { Button, Card, Input, Skeleton, useToast } from "../components/ui.jsx";
import { apiClient, apiErrorMessage } from "../lib/api.js";

const emptySettings = { siteTitle: "", siteDescription: "", siteUrl: "", contactEmail: "", contactPhone: "", defaultSeoTitle: "", defaultSeoDescription: "", privacyPolicyHtml: "", timezone: "Asia/Kolkata", defaultCurrency: "INR" };
const schema = z.object({
  siteTitle: z.string().max(180), siteDescription: z.string().max(320),
  siteUrl: z.string().max(500).refine((value) => value === "" || /^https:\/\/[^\s]+$/.test(value), "Use an https URL"),
  contactEmail: z.union([z.literal(""), z.email()]), contactPhone: z.string().max(50),
  defaultSeoTitle: z.string().max(180), defaultSeoDescription: z.string().max(320),
  privacyPolicyHtml: z.string().max(40000),
  timezone: z.string().trim().min(1).max(64), defaultCurrency: z.enum(["INR", "USD"]),
});

export default function WebsiteSettingsPage() {
  const queryClient = useQueryClient();
  const toast = useToast();
  const settings = useQuery({ queryKey: ["website-settings"], queryFn: async () => (await apiClient.get("/admin/settings/website")).data.data });
  const form = useForm({ resolver: zodResolver(schema), defaultValues: emptySettings, mode: "onBlur" });
  const { register, handleSubmit, reset, formState: { errors, isDirty } } = form;

  useEffect(() => {
    if (!settings.data) return;
    reset(Object.fromEntries(Object.entries({ ...emptySettings, ...settings.data }).map(([key, value]) => [key, value ?? ""])));
  }, [settings.data, reset]);

  const save = useMutation({
    mutationFn: async (values) => {
      const payload = Object.fromEntries(Object.entries(values).map(([key, value]) => [key, typeof value === "string" && value.trim() === "" ? null : value]));
      const { data } = await apiClient.put("/admin/settings/website", payload);
      return data.data;
    },
    onSuccess: async (data) => {
      queryClient.setQueryData(["website-settings"], data);
      reset(Object.fromEntries(Object.entries({ ...emptySettings, ...data }).map(([key, value]) => [key, value ?? ""])));
      toast("Website settings saved.");
      await queryClient.invalidateQueries({ queryKey: ["website-settings"] });
    },
    onError: (error) => toast(apiErrorMessage(error, "Website settings could not be saved."), "error"),
  });

  if (settings.isLoading) return <div className="space-y-5"><Skeleton className="h-20" /><Skeleton className="h-72" /></div>;
  if (settings.isError) return <Card className="p-6"><p className="font-semibold text-[var(--text-primary)]">Website settings could not be loaded</p><p className="mt-2 text-sm text-rose-700">{apiErrorMessage(settings.error)}</p><Button className="mt-4" onClick={() => settings.refetch()}>Try again</Button></Card>;

  return (
    <form onSubmit={handleSubmit((values) => save.mutate(values))} className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-600">Configuration</p><h1 className="mt-2 text-3xl font-semibold tracking-tight text-[var(--text-primary)]">Website settings</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--text-muted)]">Set public metadata, contact details, timezone, and the default currency used by the site.</p></div><Button type="submit" disabled={save.isPending || !isDirty}><Save size={16} />{save.isPending ? "Saving…" : "Save settings"}</Button></div>
      <Card className="p-5 sm:p-6"><div className="mb-5 flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl border border-amber-500/20 bg-amber-500/10 text-amber-600"><Settings2 size={18} /></span><div><h2 className="font-semibold text-[var(--text-primary)]">Public site identity</h2><p className="mt-1 text-xs text-[var(--text-muted)]">Read by the public settings API.</p></div></div>
        <div className="grid gap-4 md:grid-cols-2"><Input label="Site title" error={errors.siteTitle?.message} {...register("siteTitle")} /><Input type="url" label="Canonical site URL" placeholder="https://example.com" error={errors.siteUrl?.message} {...register("siteUrl")} /><Input type="email" label="Contact email" error={errors.contactEmail?.message} {...register("contactEmail")} /><Input label="Contact phone" {...register("contactPhone")} /><Input label="Timezone" placeholder="Asia/Kolkata" error={errors.timezone?.message} {...register("timezone")} /><div className="space-y-2"><label className="block text-sm font-medium text-[var(--text-secondary)]" htmlFor="default-currency">Default currency</label><select id="default-currency" {...register("defaultCurrency")} className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3 text-sm text-[var(--text-primary)] outline-none focus:border-amber-500"><option value="INR">INR — Indian rupee</option><option value="USD">USD — US dollar</option></select></div>
          <label className="block space-y-2 md:col-span-2"><span className="text-sm font-medium text-[var(--text-secondary)]">Site description</span><textarea rows={3} {...register("siteDescription")} className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3 text-sm leading-6 text-[var(--text-primary)] outline-none focus:border-amber-500" />{errors.siteDescription && <span role="alert" className="text-xs text-rose-600">{errors.siteDescription.message}</span>}</label>
        </div>
      </Card>
      <Card className="p-5 sm:p-6"><div className="mb-5"><h2 className="font-semibold text-[var(--text-primary)]">Default search metadata</h2><p className="mt-1 text-xs text-[var(--text-muted)]">Used by public pages that do not define their own SEO metadata.</p></div><div className="space-y-4"><Input label="Default SEO title" error={errors.defaultSeoTitle?.message} {...register("defaultSeoTitle")} /><label className="block space-y-2"><span className="text-sm font-medium text-[var(--text-secondary)]">Default SEO description</span><textarea rows={3} {...register("defaultSeoDescription")} className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3 text-sm leading-6 text-[var(--text-primary)] outline-none focus:border-amber-500" />{errors.defaultSeoDescription && <span role="alert" className="text-xs text-rose-600">{errors.defaultSeoDescription.message}</span>}</label></div></Card>
      <Card className="p-5 sm:p-6"><div className="mb-5"><h2 className="font-semibold text-[var(--text-primary)]">Privacy policy</h2><p className="mt-1 text-xs leading-5 text-[var(--text-muted)]">Published on the public privacy page. Keep it accurate for your services and the data you collect.</p></div><label className="block space-y-2"><span className="text-sm font-medium text-[var(--text-secondary)]">Policy content</span><textarea rows={14} maxLength={40000} {...register("privacyPolicyHtml")} aria-invalid={Boolean(errors.privacyPolicyHtml)} aria-describedby={errors.privacyPolicyHtml ? "privacy-policy-error" : "privacy-policy-hint"} className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3 text-sm leading-7 text-[var(--text-primary)] outline-none focus:border-amber-500" />{errors.privacyPolicyHtml ? <span id="privacy-policy-error" role="alert" className="text-xs text-rose-600">{errors.privacyPolicyHtml.message}</span> : <span id="privacy-policy-hint" className="text-xs text-[var(--text-muted)]">Basic HTML is sanitized before it is stored and displayed.</span>}</label></Card>
      <div className="flex justify-end"><Button type="submit" disabled={save.isPending || !isDirty}><Save size={16} />{save.isPending ? "Saving…" : "Save settings"}</Button></div>
    </form>
  );
}
