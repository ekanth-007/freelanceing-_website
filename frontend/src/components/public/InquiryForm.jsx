import { useCallback, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { Link, useOutletContext } from "react-router-dom";
import { z } from "zod";
import { apiClient, apiErrorMessage } from "../../lib/api.js";
import { isOriginalEmail } from "../../lib/emailValidation.js";
import { trackConversionEvent } from "../../lib/trackEvent.js";
import Button from "./Button.jsx";
import FormField from "./FormField.jsx";
import TurnstileWidget from "./TurnstileWidget.jsx";

const readPublic = (path) => apiClient.get(path).then(({ data }) => data.data);

const baseSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter at least 2 characters.")
    .max(120, "Keep the name under 120 characters."),
  email: z
    .string()
    .trim()
    .email("Enter a valid email address.")
    .max(254, "Email is too long.")
    .refine(
      isOriginalEmail,
      "Temporary, disposable, or fake email addresses are not accepted. Please enter your real email address.",
    ),
  phone: z.string().trim().max(40, "Keep the phone number under 40 characters.").optional().or(z.literal("")),
  company: z.string().trim().max(160, "Keep the company name under 160 characters.").optional().or(z.literal("")),
  projectType: z.string().trim().max(160).optional().or(z.literal("")),
  budgetRange: z.string().trim().max(120).optional().or(z.literal("")),
  expectedTimeline: z.string().trim().max(120).optional().or(z.literal("")),
  message: z
    .string()
    .trim()
    .min(20, "Add a little more detail (at least 20 characters).")
    .max(5000, "Keep the message under 5,000 characters."),
  privacyConsent: z.boolean().refine((val) => val === true, {
    message: "Please agree to the privacy policy before sending.",
  }),
  website: z.string().optional(),
});

const quoteSchema = baseSchema.extend({
  projectTitle: z.string().trim().max(200).optional().or(z.literal("")),
  projectType: z.string().trim().min(2, "Choose or enter a project type."),
  requiredFeatures: z.string().trim().max(2000).optional().or(z.literal("")),
  budgetAmount: z.number().nonnegative("Budget cannot be negative.").optional(),
  currency: z.enum(["INR", "USD"]),
  expectedStartDate: z.string().optional(),
  expectedCompletionDate: z.string().optional(),
  attachments: z
    .custom((files) => {
      if (!files?.length) return true;
      return (
        files.length <= 5 &&
        Array.from(files).every((file) => {
          const supported = [
            "image/png",
            "image/jpeg",
            "image/gif",
            "image/webp",
            "application/pdf",
          ].includes(file.type);
          const limit = file.type === "application/pdf" ? 10 : 5;
          return supported && file.size <= limit * 1024 * 1024;
        })
      );
    }, "Use up to 5 PNG, JPEG, GIF, WebP, or PDF files. Images can be up to 5 MB; PDFs can be up to 10 MB.")
    .optional(),
});

const QUOTE_STEPS = [
  { id: 0, label: "Client Details", fields: ["name", "email", "phone", "company"] },
  { id: 1, label: "Project Details", fields: ["projectTitle", "projectType", "message", "requiredFeatures"] },
  {
    id: 2,
    label: "Budget & Timeline",
    fields: ["budgetRange", "budgetAmount", "currency", "expectedStartDate", "expectedCompletionDate"],
  },
  { id: 3, label: "Attachments", fields: ["attachments"] },
  { id: 4, label: "Review & Submit", fields: ["privacyConsent"] },
];

export default function InquiryForm({ quote = false }) {
  const { settings } = useOutletContext() || {};
  const config = useQuery({
    queryKey: ["public", "inquiry-config"],
    queryFn: () => readPublic("/public/inquiries/config"),
  });

  const [receipt, setReceipt] = useState(null);
  const [formError, setFormError] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [captchaLoadError, setCaptchaLoadError] = useState(false);
  const [captchaReset, setCaptchaReset] = useState(0);
  const [step, setStep] = useState(0);

  const receiveToken = useCallback((token) => {
    setTurnstileToken(token);
    setCaptchaLoadError(false);
  }, []);
  const failCaptcha = useCallback(() => {
    setTurnstileToken("");
    setCaptchaLoadError(true);
  }, []);

  const {
    register,
    handleSubmit,
    reset,
    trigger,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(quote ? quoteSchema : baseSchema),
    mode: "onBlur",
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      company: "",
      message: "",
      projectTitle: "",
      projectType: "",
      requiredFeatures: "",
      budgetRange: "",
      expectedTimeline: "",
      budgetAmount: undefined,
      currency: settings?.defaultCurrency === "USD" ? "USD" : "INR",
      expectedStartDate: "",
      expectedCompletionDate: "",
      privacyConsent: false,
      website: "",
    },
  });

  const handleNextStep = async () => {
    const fields = QUOTE_STEPS[step]?.fields || [];
    const valid = fields.length === 0 ? true : await trigger(fields);
    if (valid) setStep((s) => Math.min(QUOTE_STEPS.length - 1, s + 1));
  };

  const onSubmit = async (values) => {
    setFormError("");
    if (config.isError) {
      setFormError("The form service is unavailable. Please try again later.");
      return;
    }
    if (config.data?.turnstileEnabled && (!turnstileToken || captchaLoadError)) {
      setFormError("Complete the spam protection challenge before sending.");
      return;
    }
    const payload = new FormData();
    payload.append("name", values.name);
    payload.append("email", values.email);
    payload.append("phone", values.phone || "");
    payload.append("company", values.company || "");
    payload.append("projectType", values.projectType || "");
    payload.append("budgetRange", values.budgetRange || "");
    payload.append("expectedTimeline", values.expectedTimeline || "");
    payload.append("description", values.message);
    payload.append("privacyConsent", values.privacyConsent ? "true" : "false");
    payload.append("website", values.website || "");
    payload.append("turnstileToken", turnstileToken);

    if (quote) {
      if (values.projectTitle) payload.append("projectTitle", values.projectTitle);
      if (values.requiredFeatures) payload.append("requiredFeatures", values.requiredFeatures);
      payload.append("currency", values.currency);
      if (values.budgetAmount !== undefined) {
        payload.append("budgetAmount", String(values.budgetAmount));
      }
      if (values.expectedStartDate) payload.append("expectedStartDate", values.expectedStartDate);
      if (values.expectedCompletionDate) {
        payload.append("expectedCompletionDate", values.expectedCompletionDate);
      }
      for (const file of Array.from(values.attachments || [])) {
        payload.append("attachments", file);
      }
    }

    try {
      const { data } = await apiClient.post(
        `/public/inquiries/${quote ? "quote" : "contact"}`,
        payload,
      );
      trackConversionEvent(quote ? "QUOTE_SUBMIT" : "CONTACT_SUBMIT", {
        label: quote ? values.projectType : values.projectType || "contact",
      });
      setReceipt(data.data);
      reset();
      setStep(0);
      setTurnstileToken("");
      setCaptchaReset((v) => v + 1);
    } catch (error) {
      setFormError(apiErrorMessage(error, "Your message could not be sent. Please try again."));
      setTurnstileToken("");
      setCaptchaReset((v) => v + 1);
    }
  };

  const showStep = (idx) => !quote || step === idx;
  const reviewValues = quote && step === 4 ? getValues() : null;

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {quote && (
        <div className="space-y-3" aria-label="Quote form progress">
          <div className="flex items-center justify-between text-xs font-medium text-[var(--pub-muted)]">
            <span>
              Step {step + 1} of {QUOTE_STEPS.length}: {QUOTE_STEPS[step].label}
            </span>
            <span>{Math.round(((step + 1) / QUOTE_STEPS.length) * 100)}%</span>
          </div>
          <div
            role="progressbar"
            aria-valuenow={step + 1}
            aria-valuemin={1}
            aria-valuemax={QUOTE_STEPS.length}
            aria-label={`Step ${step + 1} of ${QUOTE_STEPS.length}`}
            className="grid grid-cols-5 gap-1.5"
          >
            {QUOTE_STEPS.map((s) => (
              <button
                key={s.id}
                type="button"
                disabled={s.id > step}
                onClick={() => s.id <= step && setStep(s.id)}
                title={s.label}
                aria-label={`Go to step ${s.id + 1}: ${s.label}`}
                className={`h-2 rounded-full transition-colors disabled:cursor-default ${
                  s.id <= step ? "bg-[var(--pub-primary)]" : "bg-[var(--pub-surface-subtle)]"
                }`}
              />
            ))}
          </div>
        </div>
      )}

      {receipt && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-2xl border border-[var(--pub-ok)]/30 bg-[var(--pub-ok-soft)] p-4 text-sm text-[var(--pub-ink)]"
        >
          <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-[var(--pub-ok)]" />
          <div>
            <p className="font-medium">{receipt.message}</p>
            {receipt.inquiryNumber && (
              <span className="mt-1 block font-mono text-xs text-[var(--pub-muted)]">
                Reference: {receipt.inquiryNumber}
              </span>
            )}
          </div>
        </div>
      )}

      {formError && (
        <p
          role="alert"
          className="rounded-xl border border-[var(--pub-bad)]/30 bg-[var(--pub-bad-soft)] p-3.5 text-sm text-[var(--pub-bad)]"
        >
          {formError}
        </p>
      )}

      {/* Honeypot */}
      <div
        className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden"
        aria-hidden="true"
      >
        <label htmlFor="website">Leave this field empty</label>
        <input id="website" tabIndex={-1} autoComplete="off" {...register("website")} />
      </div>

      {/* Step 1: Client Details */}
      <div className={showStep(0) ? "space-y-4" : "hidden"}>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Your name"
            error={errors.name?.message}
            autoComplete="name"
            placeholder="Full name"
            {...register("name")}
          />
          <FormField
            label="Email address"
            type="email"
            error={errors.email?.message}
            autoComplete="email"
            placeholder="you@example.com"
            {...register("email")}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Phone (optional)"
            type="tel"
            error={errors.phone?.message}
            autoComplete="tel"
            placeholder="+91…"
            {...register("phone")}
          />
          <FormField
            label="Company (optional)"
            error={errors.company?.message}
            autoComplete="organization"
            placeholder="Company or team"
            {...register("company")}
          />
        </div>
      </div>

      {/* Step 2 / Contact Project Details */}
      <div className={!quote || step === 1 ? "space-y-4" : "hidden"}>
        {!quote && (
          <div className="grid gap-4 sm:grid-cols-3">
            <FormField
              label="Project type (optional)"
              as="select"
              error={errors.projectType?.message}
              {...register("projectType")}
            >
              <option value="">Choose a service</option>
              <option value="Business Website">Business Website</option>
              <option value="Admin Panel / Management System">Admin Panel / System</option>
              <option value="Booking / Online Ordering">Booking / Ordering</option>
              <option value="Backend API / Existing Project">Backend API / Help</option>
              <option value="E-commerce Development">E-commerce Store</option>
              <option value="Maintenance & Optimization">Maintenance</option>
            </FormField>
            <FormField
              label="Budget range (optional)"
              as="select"
              error={errors.budgetRange?.message}
              {...register("budgetRange")}
            >
              <option value="">Select range</option>
              <option value="Under ₹15,000 / $200">Under ₹15,000 / $200</option>
              <option value="₹15,000 – ₹35,000 / $200 – $500">₹15k – ₹35k</option>
              <option value="₹35,000 – ₹75,000 / $500 – $1,000">₹35k – ₹75k</option>
              <option value="₹75,000+ / $1,000+">₹75,000+</option>
            </FormField>
            <FormField
              label="Expected timeline (optional)"
              error={errors.expectedTimeline?.message}
              placeholder="e.g., Next month"
              {...register("expectedTimeline")}
            />
          </div>
        )}

        {quote && (
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label="Project title (optional)"
              error={errors.projectTitle?.message}
              placeholder="e.g., Clinic booking portal"
              {...register("projectTitle")}
            />
            <FormField
              label="Project category"
              error={errors.projectType?.message}
              placeholder="Website, admin panel, API…"
              {...register("projectType")}
            />
          </div>
        )}

        <FormField
          label={quote ? "Project details" : "How can I help?"}
          as="textarea"
          rows={5}
          error={errors.message?.message}
          placeholder={
            quote
              ? "What are you hoping to build, and what would success look like?"
              : "Share a little about what you have in mind…"
          }
          {...register("message")}
        />

        {quote && (
          <FormField
            label="Required features (optional)"
            as="textarea"
            rows={3}
            error={errors.requiredFeatures?.message}
            placeholder="Login, dashboard, booking form, reports, REST API…"
            {...register("requiredFeatures")}
          />
        )}
      </div>

      {/* Step 3: Budget & Timeline (Quote only) */}
      {quote && (
        <div className={step === 2 ? "grid gap-4 sm:grid-cols-2" : "hidden"}>
          <FormField
            label="Budget range (optional)"
            as="select"
            error={errors.budgetRange?.message}
            {...register("budgetRange")}
          >
            <option value="">Select a range (optional)</option>
            <option value="Under ₹15,000 / $200">Under ₹15,000 / $200</option>
            <option value="₹15,000 – ₹35,000 / $200 – $500">₹15,000 – ₹35,000 / $200 – $500</option>
            <option value="₹35,000 – ₹75,000 / $500 – $1,000">₹35,000 – ₹75,000 / $500 – $1,000</option>
            <option value="₹75,000+ / $1,000+">₹75,000+ / $1,000+</option>
          </FormField>
          <FormField
            label="Budget amount (optional)"
            type="number"
            min="0"
            step="0.01"
            error={errors.budgetAmount?.message}
            hint="Enter an approximate amount."
            {...register("budgetAmount", {
              setValueAs: (value) => (value === "" ? undefined : Number(value)),
            })}
          />
          <FormField
            label="Currency"
            as="select"
            error={errors.currency?.message}
            {...register("currency")}
          >
            <option value="INR">INR (Indian rupee)</option>
            <option value="USD">USD (US dollar)</option>
          </FormField>
          <FormField
            label="Expected start date (optional)"
            type="date"
            error={errors.expectedStartDate?.message}
            {...register("expectedStartDate")}
          />
          <FormField
            label="Project deadline (optional)"
            type="date"
            error={errors.expectedCompletionDate?.message}
            {...register("expectedCompletionDate")}
          />
        </div>
      )}

      {/* Step 4: Attachments (Quote only) */}
      {quote && (
        <div className={step === 3 ? "space-y-4" : "hidden"}>
          <FormField
            label="Attachments (optional)"
            type="file"
            multiple
            accept="image/png,image/jpeg,image/gif,image/webp,application/pdf"
            hint="Up to 5 files. Images up to 5 MB; PDFs up to 10 MB each."
            error={errors.attachments?.message}
            {...register("attachments")}
          />
        </div>
      )}

      {/* Step 5: Review & Submit (Quote only) */}
      {quote && step === 4 && reviewValues && (
        <div className="space-y-3 rounded-2xl border border-[var(--pub-border)] bg-[var(--pub-surface-alt)] p-5 text-sm">
          <h3 className="text-base font-semibold text-[var(--pub-ink)]">Review your request</h3>
          <dl className="grid gap-2.5 sm:grid-cols-2">
            <div>
              <dt className="text-xs text-[var(--pub-muted)]">Name</dt>
              <dd className="font-medium text-[var(--pub-ink)]">{reviewValues.name || "—"}</dd>
            </div>
            <div>
              <dt className="text-xs text-[var(--pub-muted)]">Email</dt>
              <dd className="break-all font-medium text-[var(--pub-ink)]">
                {reviewValues.email || "—"}
              </dd>
            </div>
            {reviewValues.phone && (
              <div>
                <dt className="text-xs text-[var(--pub-muted)]">Phone</dt>
                <dd className="font-medium text-[var(--pub-ink)]">{reviewValues.phone}</dd>
              </div>
            )}
            {reviewValues.company && (
              <div>
                <dt className="text-xs text-[var(--pub-muted)]">Company</dt>
                <dd className="font-medium text-[var(--pub-ink)]">{reviewValues.company}</dd>
              </div>
            )}
            {reviewValues.projectTitle && (
              <div>
                <dt className="text-xs text-[var(--pub-muted)]">Project title</dt>
                <dd className="font-medium text-[var(--pub-ink)]">{reviewValues.projectTitle}</dd>
              </div>
            )}
            <div>
              <dt className="text-xs text-[var(--pub-muted)]">Project category</dt>
              <dd className="font-medium text-[var(--pub-ink)]">
                {reviewValues.projectType || "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[var(--pub-muted)]">Currency / Budget</dt>
              <dd className="font-medium text-[var(--pub-ink)]">
                {reviewValues.currency}
                {reviewValues.budgetRange ? ` · ${reviewValues.budgetRange}` : ""}
                {reviewValues.budgetAmount ? ` (${reviewValues.budgetAmount})` : ""}
              </dd>
            </div>
            {(reviewValues.expectedStartDate || reviewValues.expectedCompletionDate) && (
              <div>
                <dt className="text-xs text-[var(--pub-muted)]">Timeline</dt>
                <dd className="font-medium text-[var(--pub-ink)]">
                  {reviewValues.expectedStartDate || "TBD"} →{" "}
                  {reviewValues.expectedCompletionDate || "TBD"}
                </dd>
              </div>
            )}
            <div className="sm:col-span-2">
              <dt className="text-xs text-[var(--pub-muted)]">Project details</dt>
              <dd className="mt-0.5 whitespace-pre-wrap text-[var(--pub-ink-2)]">
                {reviewValues.message || "—"}
              </dd>
            </div>
            {reviewValues.requiredFeatures && (
              <div className="sm:col-span-2">
                <dt className="text-xs text-[var(--pub-muted)]">Required features</dt>
                <dd className="mt-0.5 whitespace-pre-wrap text-[var(--pub-ink-2)]">
                  {reviewValues.requiredFeatures}
                </dd>
              </div>
            )}
            <div className="sm:col-span-2">
              <dt className="text-xs text-[var(--pub-muted)]">Attachments</dt>
              <dd className="font-medium text-[var(--pub-ink)]">
                {reviewValues.attachments?.length
                  ? `${reviewValues.attachments.length} file(s) attached`
                  : "None"}
              </dd>
            </div>
          </dl>
        </div>
      )}

      {/* Required Privacy Consent Checkbox (shown on Contact form and Quote Step 5) */}
      {(!quote || step === 4) && (
        <div className="space-y-1">
          <label
            htmlFor="privacyConsent"
            className="flex cursor-pointer items-start gap-2.5 text-sm leading-6 text-[var(--pub-ink-2)]"
          >
            <input
              id="privacyConsent"
              type="checkbox"
              className="mt-1 size-4 shrink-0 rounded border-[var(--pub-border-strong)] accent-[var(--pub-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pub-primary)]"
              aria-invalid={Boolean(errors.privacyConsent)}
              aria-describedby={errors.privacyConsent ? "privacyConsent-error" : undefined}
              {...register("privacyConsent")}
            />
            <span>
              I agree that my details may be used to respond to this inquiry in accordance with the{" "}
              <Link
                to="/privacy"
                className="font-medium text-[var(--pub-primary)] underline underline-offset-2 hover:text-[var(--pub-primary-hover)]"
              >
                Privacy Policy
              </Link>{" "}
              and{" "}
              <Link
                to="/terms"
                className="font-medium text-[var(--pub-primary)] underline underline-offset-2 hover:text-[var(--pub-primary-hover)]"
              >
                Terms &amp; Conditions
              </Link>
              .
            </span>
          </label>
          {errors.privacyConsent && (
            <span
              id="privacyConsent-error"
              role="alert"
              className="block text-xs text-[var(--pub-bad)]"
            >
              {errors.privacyConsent.message}
            </span>
          )}
        </div>
      )}

      {(!quote || step === 4) && config.data?.turnstileEnabled && (
        <div>
          <TurnstileWidget
            key={captchaReset}
            siteKey={config.data.turnstileSiteKey}
            action={quote ? "quote" : "contact"}
            onToken={receiveToken}
            onError={failCaptcha}
            resetKey={captchaReset}
          />
          {captchaLoadError && (
            <p role="alert" className="mt-2 text-xs text-[var(--pub-bad)]">
              Spam protection could not load. Refresh the page and try again.
            </p>
          )}
        </div>
      )}

      <div className="flex flex-col gap-3 border-t border-[var(--pub-border)] pt-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          {quote && step > 0 && (
            <Button
              type="button"
              variant="secondary"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
            >
              <ArrowLeft size={16} /> Back
            </Button>
          )}
          {quote && step < QUOTE_STEPS.length - 1 ? (
            <Button type="button" onClick={handleNextStep}>
              Next <ArrowRight size={16} />
            </Button>
          ) : (
            <Button
              disabled={isSubmitting || config.isPending || config.isError}
              type="submit"
            >
              {isSubmitting
                ? "Sending…"
                : quote
                  ? "Send quote request"
                  : "Send message"}
              <ArrowRight size={16} />
            </Button>
          )}
        </div>
        <p className="text-xs text-[var(--pub-muted)]">
          Your message is sent securely to the site owner.
        </p>
      </div>
    </form>
  );
}
