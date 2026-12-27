import { useState } from "react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, CheckCircle2, KeyRound } from "lucide-react";
import { useForm } from "react-hook-form";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Button, Card, Input } from "../components/ui.jsx";
import { apiClient, apiErrorMessage } from "../lib/api.js";

const requestSchema = z.object({ email: z.string().email("Enter a valid email address") });
const completeSchema = z.object({
  newPassword: z.string().min(12, "Use at least 12 characters").max(128, "Use no more than 128 characters"),
  confirmPassword: z.string(),
}).refine((values) => values.newPassword === values.confirmPassword, {
  path: ["confirmPassword"],
  message: "Passwords do not match",
});

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const schema = token ? completeSchema : requestSchema;
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
  });

  async function onSubmit(values) {
    setError("");
    setMessage("");
    try {
      if (token) {
        await apiClient.post("/auth/password-reset/complete", {
          token,
          newPassword: values.newPassword,
        }, { _skipAuthRefresh: true });
        setMessage("Password updated. You can now sign in.");
        window.setTimeout(() => navigate("/admin/login", { replace: true }), 900);
      } else {
        await apiClient.post("/auth/password-reset", { email: values.email }, { _skipAuthRefresh: true });
        setMessage("If an admin account matches that address, a reset link is on its way.");
      }
    } catch (requestError) {
      setError(apiErrorMessage(requestError, "We could not complete that request."));
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-[#090b17] px-4 py-10 text-slate-100">
      <Card className="w-full max-w-md p-7 sm:p-9">
        <div className="mb-7 grid size-12 place-items-center rounded-2xl border border-violet-300/15 bg-violet-300/10 text-violet-200"><KeyRound size={20} /></div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-300">Account recovery</p>
        <h1 className="mt-3 text-2xl font-semibold text-white">{token ? "Choose a new password" : "Reset your password"}</h1>
        <p className="mt-2 text-sm leading-6 text-slate-400">{token ? "Set a new password for your admin account." : "We’ll send a secure reset link if the address belongs to an admin."}</p>
        <form className="mt-7 space-y-5" onSubmit={handleSubmit(onSubmit)} noValidate>
          {!token && <Input label="Admin email" type="email" autoComplete="email" placeholder="you@example.com" error={errors.email?.message} {...register("email")} />}
          {token && <>
            <Input label="New password" type="password" autoComplete="new-password" hint="At least 12 characters." error={errors.newPassword?.message} {...register("newPassword")} />
            <Input label="Confirm new password" type="password" autoComplete="new-password" error={errors.confirmPassword?.message} {...register("confirmPassword")} />
          </>}
          {message && <p role="status" className="flex gap-2 rounded-xl border border-emerald-300/15 bg-emerald-300/[0.07] px-4 py-3 text-sm text-emerald-200"><CheckCircle2 size={17} className="mt-0.5 shrink-0" />{message}</p>}
          {error && <p role="alert" className="rounded-xl border border-rose-300/20 bg-rose-400/[0.08] px-4 py-3 text-sm text-rose-200">{error}</p>}
          <Button type="submit" disabled={isSubmitting} className="w-full">{isSubmitting ? "Please wait…" : token ? "Update password" : "Send reset link"}</Button>
        </form>
        <Link to="/admin/login" className="mt-6 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"><ArrowLeft size={15} /> Back to sign in</Link>
      </Card>
    </main>
  );
}
