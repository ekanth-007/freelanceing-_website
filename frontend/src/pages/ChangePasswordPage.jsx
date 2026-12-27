import { useState } from "react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Eye, EyeOff, KeyRound, Mail, ShieldCheck } from "lucide-react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import { Button, Card, Input } from "../components/ui.jsx";
import { apiClient, apiErrorMessage } from "../lib/api.js";

const emailSchema = z.object({
  newEmail: z.string().trim().email("Enter a valid email address").max(254),
  currentPassword: z.string().min(1, "Enter your current password to confirm"),
});

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password"),
    newPassword: z
      .string()
      .min(12, "Use at least 12 characters")
      .max(128, "Use no more than 128 characters"),
    confirmPassword: z.string(),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

function PasswordInput({ id, visible, onToggle, ...props }) {
  return (
    <Input
      id={id}
      type={visible ? "text" : "password"}
      trailing={
        <button
          type="button"
          onClick={onToggle}
          aria-label={visible ? "Hide password" : "Show password"}
          className="grid size-7 cursor-pointer place-items-center rounded-md text-[var(--text-muted)] transition hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
        >
          {visible ? <EyeOff size={15} /> : <Eye size={15} />}
        </button>
      }
      {...props}
    />
  );
}

export default function ChangePasswordPage({ embedded = false }) {
  const { admin, updateSession } = useAuth();
  const navigate = useNavigate();

  const [emailError, setEmailError] = useState("");
  const [emailSuccess, setEmailSuccess] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");
  const [showEmailPw, setShowEmailPw] = useState(false);
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);

  const emailForm = useForm({
    resolver: zodResolver(emailSchema),
    values: {
      newEmail: admin?.email || "",
      currentPassword: "",
    },
  });

  const passwordForm = useForm({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  async function onEmailSubmit(values) {
    setEmailError("");
    setEmailSuccess("");
    try {
      const { data } = await apiClient.put("/auth/account", {
        newEmail: values.newEmail.trim().toLowerCase(),
        currentPassword: values.currentPassword,
      });
      updateSession(data.data);
      emailForm.reset({ newEmail: data.data.admin.email, currentPassword: "" });
      setEmailSuccess(`Sign-in email updated to ${data.data.admin.email}.`);
    } catch (error) {
      setEmailError(apiErrorMessage(error, "Email could not be updated."));
    }
  }

  async function onPasswordSubmit(values) {
    setPasswordError("");
    setPasswordSuccess("");
    try {
      const { data } = await apiClient.put("/auth/password", {
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      updateSession(data.data);
      passwordForm.reset({ currentPassword: "", newPassword: "", confirmPassword: "" });
      if (!embedded || admin?.forcePasswordChange) {
        navigate("/admin", { replace: true });
        return;
      }
      setPasswordSuccess("Password updated. Other sessions have been signed out.");
    } catch (error) {
      setPasswordError(apiErrorMessage(error, "Password could not be updated."));
    }
  }

  const content = (
    <div className={embedded ? "max-w-5xl space-y-6" : "w-full max-w-md space-y-6"}>
      {embedded && (
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-600">
              System &amp; Settings
            </p>
            <h1 className="mt-1.5 text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
              Account &amp; Security
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm leading-6 text-[var(--text-muted)]">
              Update your admin sign-in email or change your password. Both actions require your current password.
            </p>
          </div>
          {admin?.email && (
            <div className="inline-flex max-w-full items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs text-[var(--text-secondary)]">
              <span className="size-2 shrink-0 rounded-full bg-emerald-500" aria-hidden="true" />
              <span className="truncate font-medium">{admin.email}</span>
            </div>
          )}
        </div>
      )}

      <div className={embedded ? "grid items-stretch gap-6 lg:grid-cols-2" : "space-y-6"}>
        {embedded && (
          <Card className="flex h-full flex-col overflow-hidden">
            <div className="flex items-center gap-3.5 border-b border-[var(--border-subtle)] px-6 py-5">
              <div className="grid size-10 shrink-0 place-items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-primary)]">
                <Mail size={18} />
              </div>
              <div className="min-w-0">
                <h2 className="text-base font-semibold text-[var(--text-primary)]">
                  Admin Email
                </h2>
                <p className="truncate text-xs text-[var(--text-muted)]">
                  Used to sign in to this dashboard
                </p>
              </div>
            </div>

            <form
              className="flex flex-1 flex-col p-6"
              onSubmit={emailForm.handleSubmit(onEmailSubmit)}
              noValidate
            >
              <div className="flex-1 space-y-4 pb-6">
                <Input
                  id="email-new-address"
                  label="New email address"
                  type="email"
                  autoComplete="email"
                  error={emailForm.formState.errors.newEmail?.message}
                  {...emailForm.register("newEmail")}
                />
                <PasswordInput
                  id="email-current-password"
                  label="Current password"
                  autoComplete="current-password"
                  hint="Required to confirm this email change."
                  visible={showEmailPw}
                  onToggle={() => setShowEmailPw((v) => !v)}
                  error={emailForm.formState.errors.currentPassword?.message}
                  {...emailForm.register("currentPassword")}
                />
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3.5 py-2.5 text-xs leading-5 text-[var(--text-muted)]">
                  Updating your sign-in email revokes all other active sessions. You will stay signed in on this device.
                </div>
                {emailError && (
                  <p
                    role="alert"
                    className="rounded-xl border border-rose-500/25 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-600"
                  >
                    {emailError}
                  </p>
                )}
                {emailSuccess && (
                  <p
                    role="status"
                    className="flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-medium text-emerald-700"
                  >
                    <CheckCircle2 size={15} className="shrink-0" />
                    <span>{emailSuccess}</span>
                  </p>
                )}
              </div>

              <div className="mt-auto flex flex-wrap items-center justify-end gap-3 border-t border-[var(--border-subtle)] pt-5">
                <Button
                  type="button"
                  variant="outline"
                  disabled={emailForm.formState.isSubmitting}
                  onClick={() => {
                    emailForm.reset({ newEmail: admin?.email || "", currentPassword: "" });
                    setEmailError("");
                    setEmailSuccess("");
                  }}
                >
                  Reset
                </Button>
                <Button
                  type="submit"
                  disabled={emailForm.formState.isSubmitting}
                  className="min-w-[148px]"
                >
                  <Mail size={15} />
                  {emailForm.formState.isSubmitting ? "Updating…" : "Update email"}
                </Button>
              </div>
            </form>
          </Card>
        )}

        <Card className={embedded ? "flex h-full flex-col overflow-hidden" : "w-full p-7 sm:p-8"}>
          {embedded ? (
            <div className="flex items-center gap-3.5 border-b border-[var(--border-subtle)] px-6 py-5">
              <div className="grid size-10 shrink-0 place-items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-primary)]">
                <KeyRound size={18} />
              </div>
              <div className="min-w-0">
                <h2 className="text-base font-semibold text-[var(--text-primary)]">
                  Change Password
                </h2>
                <p className="truncate text-xs text-[var(--text-muted)]">
                  Use a strong password with at least 12 characters
                </p>
              </div>
            </div>
          ) : (
            <div className="mb-6">
              <div className="mb-5 grid size-11 place-items-center rounded-2xl border border-amber-500/25 bg-amber-500/10 text-amber-300">
                <KeyRound size={20} />
              </div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-400">
                Secure your workspace
              </p>
              <h1 className="mt-2 text-2xl font-semibold text-white">
                Change your password
              </h1>
              <p className="mt-1.5 text-sm leading-6 text-slate-400">
                {admin?.forcePasswordChange
                  ? "Set a new password to finish your first sign-in."
                  : "Choose a new password for your admin account."}
              </p>
            </div>
          )}

          <form
            className={embedded ? "flex flex-1 flex-col p-6" : "space-y-4"}
            onSubmit={passwordForm.handleSubmit(onPasswordSubmit)}
            noValidate
          >
            <div className="flex-1 space-y-4 pb-6">
              <PasswordInput
                id="pw-current-password"
                label="Current password"
                autoComplete="current-password"
                visible={showCurrentPw}
                onToggle={() => setShowCurrentPw((v) => !v)}
                error={passwordForm.formState.errors.currentPassword?.message}
                {...passwordForm.register("currentPassword")}
              />
              <PasswordInput
                id="pw-new-password"
                label="New password"
                autoComplete="new-password"
                hint="At least 12 characters."
                visible={showNewPw}
                onToggle={() => setShowNewPw((v) => !v)}
                error={passwordForm.formState.errors.newPassword?.message}
                {...passwordForm.register("newPassword")}
              />
              <PasswordInput
                id="pw-confirm-password"
                label="Confirm new password"
                autoComplete="new-password"
                visible={showConfirmPw}
                onToggle={() => setShowConfirmPw((v) => !v)}
                error={passwordForm.formState.errors.confirmPassword?.message}
                {...passwordForm.register("confirmPassword")}
              />
              {passwordError && (
                <p
                  role="alert"
                  className={
                    embedded
                      ? "rounded-xl border border-rose-500/25 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-600"
                      : "rounded-xl border border-rose-300/20 bg-rose-400/[0.08] px-4 py-3 text-sm text-rose-200"
                  }
                >
                  {passwordError}
                </p>
              )}
              {passwordSuccess && (
                <p
                  role="status"
                  className="flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-medium text-emerald-700"
                >
                  <CheckCircle2 size={15} className="shrink-0" />
                  <span>{passwordSuccess}</span>
                </p>
              )}
            </div>

            {embedded ? (
              <div className="mt-auto flex flex-wrap items-center justify-end gap-3 border-t border-[var(--border-subtle)] pt-5">
                <Button
                  type="button"
                  variant="outline"
                  disabled={passwordForm.formState.isSubmitting}
                  onClick={() => {
                    passwordForm.reset({ currentPassword: "", newPassword: "", confirmPassword: "" });
                    setPasswordError("");
                    setPasswordSuccess("");
                  }}
                >
                  Clear
                </Button>
                <Button
                  type="submit"
                  disabled={passwordForm.formState.isSubmitting}
                  className="min-w-[168px]"
                >
                  <ShieldCheck size={15} />
                  {passwordForm.formState.isSubmitting ? "Updating…" : "Save new password"}
                </Button>
              </div>
            ) : (
              <div className="pt-2">
                <Button
                  type="submit"
                  disabled={passwordForm.formState.isSubmitting}
                  className="w-full"
                >
                  <ShieldCheck size={16} />
                  {passwordForm.formState.isSubmitting ? "Updating…" : "Save new password"}
                </Button>
              </div>
            )}
          </form>
        </Card>
      </div>
    </div>
  );

  if (embedded) return content;

  return (
    <main className="grid min-h-screen place-items-center bg-[#090b17] px-4 py-10 text-slate-100">
      {content}
    </main>
  );
}
