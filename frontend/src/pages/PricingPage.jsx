import { useEffect, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Modal,
  Skeleton,
  useToast,
} from "../components/ui.jsx";
import { apiClient, apiErrorMessage } from "../lib/api.js";
import { CircleDollarSign, Minus, Pencil, Plus } from "lucide-react";

const blank = {
  name: "",
  slug: "",
  summary: "",
  descriptionHtml: "",
  featured: false,
  active: true,
  customQuote: false,
  displayOrder: 0,
  seoTitle: "",
  seoDescription: "",
  prices: [],
  features: [],
};
const schema = z
  .object({
    name: z.string().trim().min(1).max(160),
    slug: z
      .string()
      .regex(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        "Use a lowercase slug separated by hyphens",
      )
      .max(180),
    summary: z.string().max(500),
    descriptionHtml: z.string().max(100_000),
    featured: z.boolean(),
    active: z.boolean(),
    customQuote: z.boolean(),
    displayOrder: z.number().int().min(0),
    seoTitle: z.string().max(180),
    seoDescription: z.string().max(320),
    prices: z
      .array(
        z.object({
          currency: z.enum(["INR", "USD"]),
          amount: z.number().min(0).nullable(),
          billingType: z.enum([
            "ONE_TIME",
            "HOURLY",
            "DAILY",
            "MONTHLY",
            "CUSTOM",
          ]),
          billingLabel: z.string().max(80),
        }),
      )
      .max(2),
    features: z
      .array(
        z.object({
          featureText: z.string().trim().min(1).max(240),
          included: z.boolean(),
        }),
      )
      .max(80),
  })
  .superRefine((value, context) => {
    const currencies = new Set();
    value.prices.forEach((price, index) => {
      if (currencies.has(price.currency))
        context.addIssue({
          code: "custom",
          path: ["prices", index, "currency"],
          message: "Use one row per currency",
        });
      currencies.add(price.currency);
    });
    if (!value.customQuote && value.prices.length === 0) {
      context.addIssue({
        code: "custom",
        path: ["prices"],
        message: "Add at least one price or mark this package as custom quote",
      });
    }
    if (
      !value.customQuote &&
      value.prices.some((price) => price.amount === null)
    ) {
      context.addIssue({
        code: "custom",
        path: ["prices"],
        message: "Fixed-price packages need an amount for each listed currency",
      });
    }
  });
const toNumberOrNull = (value) => (value === "" ? null : Number(value));
const newPrice = () => ({
  currency: "INR",
  amount: null,
  billingType: "ONE_TIME",
  billingLabel: "",
});
const newFeature = () => ({ featureText: "", included: true });

export default function PricingPage() {
  const [editing, setEditing] = useState(null);
  const queryClient = useQueryClient();
  const toast = useToast();
  const packages = useQuery({
    queryKey: ["admin-pricing"],
    queryFn: async () =>
      (await apiClient.get("/admin/pricing/packages")).data.data,
  });
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: blank,
    mode: "onBlur",
  });
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = form;
  const prices = useFieldArray({
    control,
    name: "prices",
    keyName: "fieldKey",
  });
  const features = useFieldArray({
    control,
    name: "features",
    keyName: "fieldKey",
  });

  useEffect(() => {
    if (editing === null) return;
    reset(
      editing === "new"
        ? { ...blank, prices: [], features: [] }
        : {
            ...editing,
            summary: editing.summary ?? "",
            descriptionHtml: editing.descriptionHtml ?? "",
            seoTitle: editing.seoTitle ?? "",
            seoDescription: editing.seoDescription ?? "",
            prices: editing.prices.map(
              ({ currency, amount, billingType, billingLabel }) => ({
                currency,
                amount,
                billingType,
                billingLabel: billingLabel ?? "",
              }),
            ),
            features: editing.features.map(({ featureText, included }) => ({
              featureText,
              included,
            })),
          },
    );
  }, [editing, reset]);

  const save = useMutation({
    mutationFn: async (values) => {
      const response =
        editing === "new"
          ? await apiClient.post("/admin/pricing/packages", values)
          : await apiClient.put(
              `/admin/pricing/packages/${editing.id}`,
              values,
            );
      return response.data.data;
    },
    onSuccess: async () => {
      setEditing(null);
      toast("Pricing package saved.");
      await queryClient.invalidateQueries({ queryKey: ["admin-pricing"] });
    },
    onError: (error) =>
      toast(
        apiErrorMessage(error, "Pricing package could not be saved."),
        "error",
      ),
  });

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-600">
            Website content
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
            Pricing packages
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--text-muted)]">
            Manage fixed or custom-quote packages in INR and USD. Inactive
            packages are hidden from public reads.
          </p>
        </div>
        <Button onClick={() => setEditing("new")}>
          <Plus size={15} />
          Add package
        </Button>
      </div>
      {packages.isLoading ? (
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-48" />
          <Skeleton className="h-48" />
        </div>
      ) : packages.isError ? (
        <Card className="p-6">
          <p className="font-semibold text-[var(--text-primary)]">
            Pricing packages could not be loaded
          </p>
          <p className="mt-2 text-sm text-rose-700">
            {apiErrorMessage(packages.error)}
          </p>
          <Button className="mt-4" onClick={() => packages.refetch()}>
            Try again
          </Button>
        </Card>
      ) : packages.data?.length ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {packages.data.map((item) => (
            <Card key={item.id} className="flex flex-col p-5">
              <div className="flex items-start justify-between gap-3">
                <span className="grid size-10 place-items-center rounded-xl border border-amber-500/20 bg-amber-500/10 text-amber-600">
                  <CircleDollarSign size={18} />
                </span>
                <Badge tone={item.active ? "green" : "slate"}>
                  {item.active ? "Active" : "Hidden"}
                </Badge>
              </div>
              <h2 className="mt-4 text-lg font-semibold text-[var(--text-primary)]">
                {item.name}
              </h2>
              <p className="mt-1 font-mono text-xs text-[var(--text-muted)]">
                /{item.slug}
              </p>
              <div className="mt-4 space-y-1">
                {item.prices.map((price) => (
                  <p key={price.id} className="text-sm text-[var(--text-secondary)]">
                    {price.currency} {price.amount ?? "Custom quote"}
                    <span className="ml-1 text-xs text-[var(--text-muted)]">
                      {price.billingLabel ||
                        price.billingType.toLowerCase().replaceAll("_", " ")}
                    </span>
                  </p>
                ))}
              </div>
              <p className="mt-3 line-clamp-2 flex-1 text-sm leading-6 text-[var(--text-muted)]">
                {item.summary || "No summary added."}
              </p>
              <div className="mt-5 flex items-center justify-between border-t border-[var(--border-subtle)] pt-4">
                <span className="text-xs text-[var(--text-muted)]">
                  {item.features.length} features
                  {item.featured ? " · Featured" : ""}
                </span>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setEditing(item)}
                >
                  <Pencil size={13} />
                  Edit
                </Button>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <EmptyState
            icon={CircleDollarSign}
            title="No pricing packages yet"
            description="Add package content when you are ready to publish pricing."
            action={
              <Button onClick={() => setEditing("new")}>
                <Plus size={15} />
                Add package
              </Button>
            }
          />
        </Card>
      )}

      <Modal
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={`${editing === "new" ? "Add" : "Edit"} pricing package`}
      >
        <form
          onSubmit={handleSubmit((values) => save.mutate(values))}
          className="max-h-[78vh] space-y-4 overflow-y-auto pr-1"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Package name"
              error={errors.name?.message}
              {...register("name")}
            />
            <Input
              label="URL slug"
              error={errors.slug?.message}
              {...register("slug")}
            />
            <Input
              type="number"
              min="0"
              label="Display order"
              {...register("displayOrder", { valueAsNumber: true })}
            />
            <div />
          </div>
          <label className="block space-y-2">
            <span className="text-sm font-medium text-[var(--text-secondary)]">Summary</span>
            <textarea
              rows={2}
              {...register("summary")}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3 text-sm text-[var(--text-primary)] outline-none focus:border-amber-500"
            />
          </label>
          <label className="block space-y-2">
            <span className="text-sm font-medium text-[var(--text-secondary)]">
              Description (HTML allowed)
            </span>
            <textarea
              rows={4}
              {...register("descriptionHtml")}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3 text-sm text-[var(--text-primary)] outline-none focus:border-amber-500"
            />
          </label>
          <section className="rounded-xl border border-[var(--border-subtle)] p-4">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">Prices</h3>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  One row per currency.
                </p>
              </div>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => prices.append(newPrice())}
              >
                <Plus size={13} />
                Add currency
              </Button>
            </div>
            {errors.prices?.message && (
              <p role="alert" className="mb-3 text-xs text-rose-600">
                {errors.prices.message}
              </p>
            )}
            {prices.fields.length ? (
              <div className="space-y-3">
                {prices.fields.map((field, index) => (
                  <div
                    key={field.fieldKey}
                    className="grid items-end gap-3 sm:grid-cols-[.7fr_1fr_1fr_auto]"
                  >
                    <div className="space-y-2">
                      <label
                        className="text-xs font-medium text-[var(--text-secondary)]"
                        htmlFor={`price-currency-${index}`}
                      >
                        Currency
                      </label>
                      <select
                        id={`price-currency-${index}`}
                        {...register(`prices.${index}.currency`)}
                        className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-3 text-sm text-[var(--text-primary)]"
                      >
                        <option value="INR">INR</option>
                        <option value="USD">USD</option>
                      </select>
                    </div>
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      label="Amount"
                      {...register(`prices.${index}.amount`, {
                        setValueAs: toNumberOrNull,
                      })}
                    />
                    <div className="space-y-2">
                      <label
                        className="text-xs font-medium text-[var(--text-secondary)]"
                        htmlFor={`price-type-${index}`}
                      >
                        Billing type
                      </label>
                      <select
                        id={`price-type-${index}`}
                        {...register(`prices.${index}.billingType`)}
                        className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-3 text-sm text-[var(--text-primary)]"
                      >
                        {[
                          "ONE_TIME",
                          "HOURLY",
                          "DAILY",
                          "MONTHLY",
                          "CUSTOM",
                        ].map((type) => (
                          <option key={type} value={type}>
                            {type.toLowerCase().replaceAll("_", " ")}
                          </option>
                        ))}
                      </select>
                    </div>
                    <Button
                      type="button"
                      variant="danger"
                      size="sm"
                      aria-label={`Remove ${field.currency} price`}
                      onClick={() => prices.remove(index)}
                    >
                      <Minus size={14} />
                    </Button>
                    <Input
                      label="Billing label"
                      placeholder="per project"
                      {...register(`prices.${index}.billingLabel`)}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <p className="rounded-lg border border-dashed border-[var(--border-subtle)] px-3 py-4 text-center text-xs text-[var(--text-muted)]">
                No price rows added.
              </p>
            )}
          </section>
          <section className="rounded-xl border border-[var(--border-subtle)] p-4">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">Features</h3>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  Displayed in the order shown.
                </p>
              </div>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => features.append(newFeature())}
              >
                <Plus size={13} />
                Add feature
              </Button>
            </div>
            {features.fields.length ? (
              <div className="space-y-3">
                {features.fields.map((field, index) => (
                  <div key={field.fieldKey} className="flex items-end gap-3">
                    <Input
                      label={`Feature ${index + 1}`}
                      {...register(`features.${index}.featureText`)}
                    />
                    <label className="mb-3 flex shrink-0 items-center gap-2 text-xs text-[var(--text-secondary)]">
                      <input
                        type="checkbox"
                        className="accent-amber-400"
                        {...register(`features.${index}.included`)}
                      />
                      Included
                    </label>
                    <Button
                      type="button"
                      variant="danger"
                      size="sm"
                      aria-label={`Remove feature ${index + 1}`}
                      onClick={() => features.remove(index)}
                    >
                      <Minus size={14} />
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="rounded-lg border border-dashed border-[var(--border-subtle)] px-3 py-4 text-center text-xs text-[var(--text-muted)]">
                No features added.
              </p>
            )}
          </section>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
              <input
                type="checkbox"
                className="accent-amber-400"
                {...register("customQuote")}
              />
              Custom quote package
            </label>
            <label className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
              <input
                type="checkbox"
                className="accent-amber-400"
                {...register("active")}
              />
              Available on public site
            </label>
            <label className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
              <input
                type="checkbox"
                className="accent-amber-400"
                {...register("featured")}
              />
              Featured package
            </label>
          </div>
          <div className="border-t border-[var(--border-subtle)] pt-4">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Search metadata
            </p>
            <div className="space-y-4">
              <Input label="SEO title" {...register("seoTitle")} />
              <label className="block space-y-2">
                <span className="text-sm font-medium text-[var(--text-secondary)]">
                  SEO description
                </span>
                <textarea
                  rows={2}
                  {...register("seoDescription")}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3 text-sm text-[var(--text-primary)] outline-none focus:border-amber-500"
                />
              </label>
            </div>
          </div>
          <div className="flex justify-end gap-2 border-t border-[var(--border-subtle)] pt-4">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setEditing(null)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={save.isPending}>
              {save.isPending ? "Saving…" : "Save package"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
