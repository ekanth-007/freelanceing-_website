import { useEffect, useRef } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { FileImage, Plus, Save, Trash2, UploadCloud, X } from "lucide-react";
import { Button, Card, Input, Skeleton, useToast } from "../components/ui.jsx";
import { apiClient, apiErrorMessage, publicMediaUrl } from "../lib/api.js";

const emptyProfile = {
  fullName: "", professionalTitle: "", tagline: "", biographyHtml: "", email: "", phone: "",
  location: "", timezone: "", yearsExperience: null, profileImageId: "", resumeMediaId: "",
  skills: [], experiences: [], education: [], socialLinks: [],
};
const blankProfile = () => ({ ...emptyProfile, skills: [], experiences: [], education: [], socialLinks: [] });

const optionalText = z.string().max(100_000);
const itemId = z.union([z.string().uuid(), z.literal(""), z.null()]);
const numberOrNull = z.number().min(0).max(999).nullable();
const schema = z.object({
  fullName: z.string().trim().min(1, "Enter your name").max(160),
  professionalTitle: z.string().max(200), tagline: z.string().max(320), biographyHtml: optionalText,
  email: z.union([z.literal(""), z.email()]), phone: z.string().max(50), location: z.string().max(180),
  timezone: z.string().max(64), yearsExperience: z.number().int().min(0).max(80).nullable(),
  profileImageId: z.union([z.literal(""), z.uuid()]), resumeMediaId: z.union([z.literal(""), z.uuid()]),
  skills: z.array(z.object({
    id: itemId, name: z.string().trim().min(1, "Enter a skill name").max(100), category: z.string().max(80),
    proficiency: z.string().max(30), yearsExperience: numberOrNull, featured: z.boolean(), displayOrder: z.number().int().min(0),
  })),
  experiences: z.array(z.object({
    id: itemId, company: z.string().trim().min(1).max(180), roleTitle: z.string().trim().min(1).max(180),
    descriptionHtml: optionalText, location: z.string().max(180), employmentType: z.string().max(40),
    startDate: z.string().min(1, "Start date is required"), endDate: z.string(), current: z.boolean(), displayOrder: z.number().int().min(0),
  })),
  education: z.array(z.object({
    id: itemId, institution: z.string().trim().min(1).max(180), degree: z.string().max(160), fieldOfStudy: z.string().max(160),
    descriptionHtml: optionalText, startDate: z.string(), endDate: z.string(), displayOrder: z.number().int().min(0),
  })),
  socialLinks: z.array(z.object({
    id: itemId, platform: z.string().trim().min(1).max(60), label: z.string().max(100),
    url: z.string().regex(/^https:\/\/[^\s]+$/, "Use a complete https URL").max(2048), displayOrder: z.number().int().min(0), visible: z.boolean(),
  })),
});

function toForm(profile) {
  return {
    ...emptyProfile,
    ...profile,
    profileImageId: profile.profileImageId ?? "",
    resumeMediaId: profile.resumeMediaId ?? "",
    skills: (profile.skills ?? []).map((item) => ({ ...item, yearsExperience: item.yearsExperience ?? null })),
    experiences: (profile.experiences ?? []).map((item) => ({ ...item, startDate: item.startDate ?? "", endDate: item.endDate ?? "" })),
    education: (profile.education ?? []).map((item) => ({ ...item, startDate: item.startDate ?? "", endDate: item.endDate ?? "" })),
    socialLinks: profile.socialLinks ?? [],
  };
}

function parseNumber(value) {
  if (value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function Section({ title, description, action, children }) {
  return <Card className="p-5 sm:p-6"><div className="mb-5 flex flex-wrap items-start justify-between gap-3"><div><h2 className="font-semibold text-[var(--text-primary)]">{title}</h2><p className="mt-1 text-xs leading-5 text-[var(--text-muted)]">{description}</p></div>{action}</div>{children}</Card>;
}

function TextArea({ label, register, name, rows = 4, hint }) {
  return <label className="block space-y-2"><span className="text-sm font-medium text-[var(--text-secondary)]">{label}</span><textarea rows={rows} {...register(name)} className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3 text-sm leading-6 text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] focus:border-amber-500 focus:ring-2 focus:ring-amber-400/15" />{hint && <span className="block text-xs text-[var(--text-muted)]">{hint}</span>}</label>;
}

function NumberInput({ label, name, register, min = 0, step = 1 }) {
  return <Input type="number" min={min} step={step} label={label} {...register(name, { setValueAs: parseNumber })} />;
}

function ProfileArray({ name, label, description, control, register, errors, append, children }) {
  const array = useFieldArray({ control, name, keyName: "fieldKey" });
  return (
    <Section title={label} description={description} action={<Button type="button" variant="secondary" size="sm" onClick={() => array.append(append())}><Plus size={14} />Add</Button>}>
      {array.fields.length === 0 ? <p className="rounded-xl border border-dashed border-[var(--border-subtle)] px-4 py-6 text-center text-sm text-[var(--text-muted)]">No {label.toLowerCase()} added yet.</p> : <div className="space-y-4">{array.fields.map((field, index) => (
        <div key={field.fieldKey} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4">
          <input type="hidden" {...register(`${name}.${index}.id`)} />
          <div className="mb-4 flex items-center justify-between"><p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">{label.slice(0, -1)} {index + 1}</p><button type="button" onClick={() => array.remove(index)} className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs text-rose-600 hover:bg-rose-400/10" aria-label={`Remove ${label.slice(0, -1)} ${index + 1}`}><Trash2 size={13} />Remove</button></div>
          {children(index, errors?.[name]?.[index], register)}
        </div>
      ))}</div>}
    </Section>
  );
}

const newSkill = () => ({ id: null, name: "", category: "", proficiency: "", yearsExperience: null, featured: false, displayOrder: 0 });
const newExperience = () => ({ id: null, company: "", roleTitle: "", descriptionHtml: "", location: "", employmentType: "", startDate: "", endDate: "", current: false, displayOrder: 0 });
const newEducation = () => ({ id: null, institution: "", degree: "", fieldOfStudy: "", descriptionHtml: "", startDate: "", endDate: "", displayOrder: 0 });
const newSocialLink = () => ({ id: null, platform: "", label: "", url: "", displayOrder: 0, visible: true });

export default function ProfilePage() {
  const queryClient = useQueryClient();
  const toast = useToast();
  const profile = useQuery({
    queryKey: ["admin-profile"],
    queryFn: async () => {
      try {
        const { data } = await apiClient.get("/admin/profile");
        return toForm(data.data);
      } catch (error) {
        if (error.response?.status === 404) return blankProfile();
        throw error;
      }
    },
  });
  const form = useForm({ resolver: zodResolver(schema), defaultValues: blankProfile(), mode: "onBlur" });
  const { register, control, handleSubmit, reset, watch, setValue, formState: { errors, isDirty } } = form;
  const imageFileInputRef = useRef(null);

  useEffect(() => { if (profile.data) reset(profile.data); }, [profile.data, reset]);

  const mediaQuery = useQuery({
    queryKey: ["admin-media-options"],
    queryFn: async () => {
      try {
        const { data } = await apiClient.get("/admin/media?page=0&size=50");
        return data.data?.content || [];
      } catch {
        return [];
      }
    },
  });

  const uploadImage = useMutation({
    mutationFn: async (file) => {
      const body = new FormData();
      body.append("file", file);
      body.append("purpose", "PROFILE_IMAGE");
      body.append("visibility", "PUBLIC");
      const { data } = await apiClient.post("/admin/media", body);
      return data.data;
    },
    onSuccess: (uploaded) => {
      toast("Profile image uploaded and selected.");
      setValue("profileImageId", uploaded.id, { shouldDirty: true, shouldValidate: true });
      queryClient.invalidateQueries({ queryKey: ["admin-media-options"] });
      queryClient.invalidateQueries({ queryKey: ["media"] });
      queryClient.invalidateQueries({ queryKey: ["public"] });
      queryClient.invalidateQueries({ queryKey: ["public", "profile"] });
    },
    onError: (error) => toast(apiErrorMessage(error, "Failed to upload image"), "error"),
  });

  const currentProfileImageId = watch("profileImageId");
  const currentResumeMediaId = watch("resumeMediaId");

  const publicImages = (mediaQuery.data || []).filter(
    (item) => item.visibility === "PUBLIC" && item.contentType?.startsWith("image/")
  );
  const publicResumes = (mediaQuery.data || []).filter(
    (item) => item.visibility === "PUBLIC" && item.purpose === "RESUME"
  );

  const save = useMutation({
    mutationFn: async (values) => {
      const payload = {
        ...values,
        profileImageId: values.profileImageId || null,
        resumeMediaId: values.resumeMediaId || null,
        skills: values.skills.map((item, displayOrder) => ({ ...item, id: item.id || null, displayOrder })),
        experiences: values.experiences.map((item, displayOrder) => ({ ...item, id: item.id || null, endDate: item.current ? null : item.endDate || null, displayOrder })),
        education: values.education.map((item, displayOrder) => ({ ...item, id: item.id || null, startDate: item.startDate || null, endDate: item.endDate || null, displayOrder })),
        socialLinks: values.socialLinks.map((item, displayOrder) => ({ ...item, id: item.id || null, displayOrder })),
      };
      const { data } = await apiClient.put("/admin/profile", payload);
      return toForm(data.data);
    },
    onSuccess: (data) => {
      queryClient.setQueryData(["admin-profile"], data);
      queryClient.invalidateQueries({ queryKey: ["public", "profile"] });
      queryClient.invalidateQueries({ queryKey: ["public"] });
      reset(data);
      toast("Profile content saved.");
    },
    onError: (error) => toast(apiErrorMessage(error, "Profile could not be saved."), "error"),
  });

  if (profile.isLoading) return <div className="space-y-5"><Skeleton className="h-20" /><Skeleton className="h-64" /><Skeleton className="h-64" /></div>;
  if (profile.isError) return <Card className="p-6"><p className="font-semibold text-[var(--text-primary)]">Profile could not be loaded</p><p className="mt-2 text-sm text-rose-700">{apiErrorMessage(profile.error)}</p><Button className="mt-4" onClick={() => profile.refetch()}>Try again</Button></Card>;

  return (
    <form onSubmit={handleSubmit((values) => save.mutate(values))} className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-600">Website content</p><h1 className="mt-2 text-3xl font-semibold tracking-tight text-[var(--text-primary)]">Profile & experience</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--text-muted)]">Manage the professional profile returned by the public profile API. Rich text is sanitized on the server before it is stored.</p></div><Button type="submit" disabled={save.isPending || (!isDirty && !profile.isFetchedAfterMount)}><Save size={16} />{save.isPending ? "Saving…" : "Save profile"}</Button></div>

      <Section title="Profile details" description="Your name, role, public contact details and introductory copy.">
        <div className="grid gap-4 md:grid-cols-2"><Input label="Full name" error={errors.fullName?.message} {...register("fullName")} /><Input label="Professional title" {...register("professionalTitle")} /><Input label="Tagline" {...register("tagline")} /><Input label="Public email" type="email" error={errors.email?.message} {...register("email")} /><Input label="Phone" {...register("phone")} /><Input label="Location" {...register("location")} /><Input label="Timezone" placeholder="Asia/Kolkata" {...register("timezone")} /><NumberInput label="Years of experience" name="yearsExperience" register={register} /></div>
        <div className="mt-4"><TextArea label="Biography (HTML allowed)" register={register} name="biographyHtml" rows={7} hint="The server removes scripts and unsafe attributes before storage." /></div>
        
        <div className="mt-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-5">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">Public profile image</h3>
          <p className="mt-1 text-xs text-[var(--text-muted)]">Shown prominently on the home page hero card and the about page sidebar.</p>
          <div className="mt-4 flex flex-col gap-5 sm:flex-row sm:items-center">
            {currentProfileImageId ? (
              <div className="relative size-24 shrink-0 overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-md">
                <img
                  src={publicMediaUrl(currentProfileImageId)}
                  alt="Profile preview"
                  className="size-full object-cover"
                  onError={(e) => { e.currentTarget.style.display = "none"; }}
                />
                <button
                  type="button"
                  onClick={() => setValue("profileImageId", "", { shouldDirty: true, shouldValidate: true })}
                  className="absolute right-1 top-1 grid size-5 place-items-center rounded-full bg-[var(--bg-surface-elevated)] text-rose-600 hover:text-rose-700"
                  title="Remove selected profile image"
                >
                  <X size={12} />
                </button>
              </div>
            ) : (
              <div className="grid size-24 shrink-0 place-items-center rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface-subtle)] text-[var(--text-muted)]">
                <FileImage size={28} />
              </div>
            )}
            <div className="min-w-0 flex-1 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="file"
                  ref={imageFileInputRef}
                  accept="image/png,image/jpeg,image/gif,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) uploadImage.mutate(file);
                    e.target.value = "";
                  }}
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={uploadImage.isPending}
                  onClick={() => imageFileInputRef.current?.click()}
                >
                  <UploadCloud size={14} />
                  {uploadImage.isPending ? "Uploading…" : "Upload new image"}
                </Button>
                {currentProfileImageId && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setValue("profileImageId", "", { shouldDirty: true, shouldValidate: true })}
                    className="text-rose-600 hover:text-rose-700"
                  >
                    Clear
                  </Button>
                )}
              </div>
              {publicImages.length > 0 && (
                <div>
                  <label htmlFor="profile-image-select" className="block text-xs font-medium text-[var(--text-muted)]">
                    Or choose an uploaded image from Media Library:
                  </label>
                  <select
                    id="profile-image-select"
                    className="mt-1 w-full max-w-md rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-xs text-[var(--text-primary)] outline-none focus:border-amber-500"
                    value={currentProfileImageId || ""}
                    onChange={(e) => setValue("profileImageId", e.target.value, { shouldDirty: true, shouldValidate: true })}
                  >
                    <option value="">-- No explicit image (uses latest public profile image) --</option>
                    {publicImages.map((img) => (
                      <option key={img.id} value={img.id}>
                        {img.originalFilename} ({img.purpose === "PROFILE_IMAGE" ? "Profile image" : img.purpose})
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-[var(--border-subtle)]">
            <Input
              label="Profile image media ID (UUID)"
              hint="You can also paste a media UUID directly."
              error={errors.profileImageId?.message}
              {...register("profileImageId")}
            />
          </div>
        </div>

        <div className="mt-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-5">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">Public resume (PDF)</h3>
          <p className="mt-1 text-xs text-[var(--text-muted)]">Linked as a download on the about page.</p>
          {publicResumes.length > 0 && (
            <div className="mt-3">
              <label htmlFor="resume-pdf-select" className="block text-xs font-medium text-[var(--text-muted)]">
                Choose an uploaded resume PDF:
              </label>
              <select
                id="resume-pdf-select"
                className="mt-1 w-full max-w-md rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-xs text-[var(--text-primary)] outline-none focus:border-amber-500"
                value={currentResumeMediaId || ""}
                onChange={(e) => setValue("resumeMediaId", e.target.value, { shouldDirty: true, shouldValidate: true })}
              >
                <option value="">-- No explicit resume (uses latest public resume PDF) --</option>
                {publicResumes.map((pdf) => (
                  <option key={pdf.id} value={pdf.id}>
                    {pdf.originalFilename}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div className="mt-4 pt-3 border-t border-[var(--border-subtle)]">
            <Input
              label="Resume media ID (UUID)"
              hint="Paste the ID of a public PDF uploaded with the Resume purpose."
              error={errors.resumeMediaId?.message}
              {...register("resumeMediaId")}
            />
          </div>
        </div>
      </Section>

      <ProfileArray name="skills" label="Skills" description="Skills shown with the profile. Drag ordering is represented by their saved order." control={control} register={register} errors={errors} append={newSkill}>
        {(i, error, r) => <div className="grid gap-4 md:grid-cols-2"><Input label="Name" error={error?.name?.message} {...r(`skills.${i}.name`)} /><Input label="Category" {...r(`skills.${i}.category`)} /><Input label="Proficiency" placeholder="Advanced" {...r(`skills.${i}.proficiency`)} /><NumberInput label="Years" name={`skills.${i}.yearsExperience`} register={r} step={0.1} /><label className="flex items-center gap-2 text-sm text-[var(--text-secondary)]"><input type="checkbox" className="accent-amber-400" {...r(`skills.${i}.featured`)} />Feature this skill</label></div>}
      </ProfileArray>

      <ProfileArray name="experiences" label="Experiences" description="Work history and role descriptions." control={control} register={register} errors={errors} append={newExperience}>
        {(i, error, r) => <div className="grid gap-4 md:grid-cols-2"><Input label="Company" error={error?.company?.message} {...r(`experiences.${i}.company`)} /><Input label="Role title" error={error?.roleTitle?.message} {...r(`experiences.${i}.roleTitle`)} /><Input label="Location" {...r(`experiences.${i}.location`)} /><Input label="Employment type" placeholder="Full-time" {...r(`experiences.${i}.employmentType`)} /><Input type="date" label="Start date" error={error?.startDate?.message} {...r(`experiences.${i}.startDate`)} /><Input type="date" label="End date" {...r(`experiences.${i}.endDate`)} /><label className="flex items-center gap-2 text-sm text-[var(--text-secondary)]"><input type="checkbox" className="accent-amber-400" {...r(`experiences.${i}.current`)} />Current role</label><div className="md:col-span-2"><TextArea label="Description (HTML allowed)" register={r} name={`experiences.${i}.descriptionHtml`} rows={4} /></div></div>}
      </ProfileArray>

      <ProfileArray name="education" label="Education" description="Degrees, institutions and study history." control={control} register={register} errors={errors} append={newEducation}>
        {(i, error, r) => <div className="grid gap-4 md:grid-cols-2"><Input label="Institution" error={error?.institution?.message} {...r(`education.${i}.institution`)} /><Input label="Degree" {...r(`education.${i}.degree`)} /><Input label="Field of study" {...r(`education.${i}.fieldOfStudy`)} /><Input type="date" label="Start date" {...r(`education.${i}.startDate`)} /><Input type="date" label="End date" {...r(`education.${i}.endDate`)} /><div className="md:col-span-2"><TextArea label="Description (HTML allowed)" register={r} name={`education.${i}.descriptionHtml`} rows={3} /></div></div>}
      </ProfileArray>

      <ProfileArray name="socialLinks" label="Social links" description="Public profile links; hidden entries remain editable in the admin area." control={control} register={register} errors={errors} append={newSocialLink}>
        {(i, error, r) => <div className="grid gap-4 md:grid-cols-2"><Input label="Platform" error={error?.platform?.message} {...r(`socialLinks.${i}.platform`)} /><Input label="Label" {...r(`socialLinks.${i}.label`)} /><Input label="URL" type="url" error={error?.url?.message} {...r(`socialLinks.${i}.url`)} /><label className="flex items-center gap-2 text-sm text-[var(--text-secondary)]"><input type="checkbox" className="accent-amber-400" {...r(`socialLinks.${i}.visible`)} />Visible on the public profile</label></div>}
      </ProfileArray>

      <div className="flex justify-end"><Button type="submit" disabled={save.isPending}><Save size={16} />{save.isPending ? "Saving…" : "Save profile"}</Button></div>
    </form>
  );
}
