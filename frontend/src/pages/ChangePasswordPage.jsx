import { useState } from "react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound, ShieldCheck } from "lucide-react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import { Button, Card, Input } from "../components/ui.jsx";
import { apiClient, apiErrorMessage } from "../lib/api.js";

const schema = z.object({
  currentPassword: z.string().min(1, "Enter your current password"),
  newPassword: z.string().min(12, "Use at least 12 characters").max(128, "Use no more than 128 characters"),
  confirmPassword: z.string(),
}).refine((values) => values.newPassword === values.confirmPassword, {
  path: ["confirmPassword"],
  message: "Passwords do not match",
});

export default function ChangePasswordPage() {
  const { admin, updateSession } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema) });

  async function onSubmit(values) {
    setServerError("");
    try {
      const { data } = await apiClient.put("/auth/password", {
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      updateSession(data.data);
      navigate("/admin", { replace: true });
    } catch (error) {
      setServerError(apiErrorMessage(error, "Password could not be updated."));
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-[#090b17] px-4 py-10 text-slate-100">
      <Card className="w-full max-w-lg p-7 sm:p-9">
        <div className="mb-7 grid size-12 place-items-center rounded-2xl border border-violet-300/15 bg-violet-300/10 text-violet-200"><KeyRound size={20} /></div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-300">Secure your workspace</p>
        <h1 className="mt-3 text-2xl font-semibold text-white">Change your password</h1>
        <p className="mt-2 text-sm leading-6 text-slate-400">{admin?.forcePasswordChange ? "Set a new password to finish your first sign-in." : "Choose a new password for your admin account."}</p>
        <form className="mt-7 space-y-5" onSubmit={handleSubmit(onSubmit)} noValidate>
          <Input label="Current password" type="password" autoComplete="current-password" error={errors.currentPassword?.message} {...register("currentPassword")} />
          <Input label="New password" type="password" autoComplete="new-password" hint="At least 12 characters." error={errors.newPassword?.message} {...register("newPassword")} />
          <Input label="Confirm new password" type="password" autoComplete="new-password" error={errors.confirmPassword?.message} {...register("confirmPassword")} />
          {serverError && <p role="alert" className="rounded-xl border border-rose-300/20 bg-rose-400/[0.08] px-4 py-3 text-sm text-rose-200">{serverError}</p>}
          <Button type="submit" disabled={isSubmitting} className="w-full"><ShieldCheck size={16} />{isSubmitting ? "Updating…" : "Save new password"}</Button>
        </form>
      </Card>
    </main>
  );
}
