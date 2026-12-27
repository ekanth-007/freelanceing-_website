import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MapPin, Pencil, Plus, Search, Trash2, UserRound } from "lucide-react";
import { Button, Card, EmptyState, Modal, Skeleton, Table } from "../components/ui.jsx";
import { apiClient, apiErrorMessage } from "../lib/api.js";

const read = async (path) => (await apiClient.get(path)).data.data;

const blankClient = { displayName: "", contactPerson: "", email: "", phone: "", company: "", website: "", notes: "", line1: "", city: "", state: "", postalCode: "", countryCode: "IN", addressType: "BILLING" };

function ClientEditor({ open, client, onClose, onSave, pending }) {
  const [form, setForm] = useState(blankClient);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!open) return;
    const address = client?.addresses?.find((item) => item.primary) || client?.addresses?.[0];
    setForm({
      ...blankClient,
      displayName: client?.displayName || "",
      contactPerson: client?.contactPerson || "",
      email: client?.email || "",
      phone: client?.phone || "",
      company: client?.company || "",
      website: client?.website || "",
      notes: client?.notes || "",
      line1: address?.line1 || "",
      city: address?.city || "",
      state: address?.state || "",
      postalCode: address?.postalCode || "",
      countryCode: address?.countryCode || "IN",
      addressType: address?.type || "BILLING",
    });
    setError("");
  }, [open, client]);
  return <Modal open={open} onClose={onClose} title={client ? "Edit client" : "Add client"}>
    <form className="max-h-[75vh] space-y-4 overflow-y-auto pr-1" onSubmit={(event) => {
      event.preventDefault();
      const payload = {
        displayName: form.displayName.trim(), contactPerson: form.contactPerson.trim() || null,
        email: form.email.trim() || null, phone: form.phone.trim() || null, company: form.company.trim() || null,
        website: form.website.trim() || null, notes: form.notes.trim() || null,
        primaryAddress: form.line1.trim() && form.city.trim() ? {
          type: form.addressType, line1: form.line1.trim(), line2: null, city: form.city.trim(),
          state: form.state.trim() || null, postalCode: form.postalCode.trim() || null,
          countryCode: form.countryCode.trim().toUpperCase(), primary: true,
        } : null,
      };
      if (!payload.displayName) { setError("Enter a name for this client."); return; }
      const hasPartialAddress = form.line1.trim() !== "" || form.city.trim() !== "";
      if (hasPartialAddress && (!form.line1.trim() || !form.city.trim())) { setError("Enter both an address line and city, or leave the address blank."); return; }
      onSave(payload);
    }}>
      {error && <p role="alert" className="text-xs text-rose-700">{error}</p>}
      <label className="block space-y-2 text-sm text-[var(--text-secondary)]">Client or company name<input required maxLength={180} value={form.displayName} onChange={(event) => setForm({ ...form, displayName: event.target.value })} className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2.5 text-[var(--text-primary)]" /></label>
      <div className="grid gap-3 sm:grid-cols-2"><label className="block space-y-2 text-sm text-[var(--text-secondary)]">Contact person<input maxLength={160} value={form.contactPerson} onChange={(event) => setForm({ ...form, contactPerson: event.target.value })} className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2.5 text-[var(--text-primary)]" /></label><label className="block space-y-2 text-sm text-[var(--text-secondary)]">Company<input maxLength={180} value={form.company} onChange={(event) => setForm({ ...form, company: event.target.value })} className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2.5 text-[var(--text-primary)]" /></label></div>
      <div className="grid gap-3 sm:grid-cols-2"><label className="block space-y-2 text-sm text-[var(--text-secondary)]">Email<input type="email" maxLength={254} value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2.5 text-[var(--text-primary)]" /></label><label className="block space-y-2 text-sm text-[var(--text-secondary)]">Phone<input maxLength={50} value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2.5 text-[var(--text-primary)]" /></label></div>
      <label className="block space-y-2 text-sm text-[var(--text-secondary)]">Website<input type="url" maxLength={2048} value={form.website} onChange={(event) => setForm({ ...form, website: event.target.value })} className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2.5 text-[var(--text-primary)]" /></label>
      <label className="block space-y-2 text-sm text-[var(--text-secondary)]">Notes<textarea rows={3} maxLength={5000} value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2.5 text-[var(--text-primary)]" /></label>
      <div className="border-t border-[var(--border-subtle)] pt-4"><p className="text-xs font-semibold uppercase tracking-[0.15em] text-[var(--text-muted)]">Primary address (optional)</p><div className="mt-3 grid gap-3 sm:grid-cols-2"><label className="block space-y-2 text-sm text-[var(--text-secondary)] sm:col-span-2">Address line<input maxLength={180} value={form.line1} onChange={(event) => setForm({ ...form, line1: event.target.value })} className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2.5 text-[var(--text-primary)]" /></label><label className="block space-y-2 text-sm text-[var(--text-secondary)]">City<input maxLength={100} value={form.city} onChange={(event) => setForm({ ...form, city: event.target.value })} className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2.5 text-[var(--text-primary)]" /></label><label className="block space-y-2 text-sm text-[var(--text-secondary)]">State<input maxLength={100} value={form.state} onChange={(event) => setForm({ ...form, state: event.target.value })} className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2.5 text-[var(--text-primary)]" /></label><label className="block space-y-2 text-sm text-[var(--text-secondary)]">Postal code<input maxLength={24} value={form.postalCode} onChange={(event) => setForm({ ...form, postalCode: event.target.value })} className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2.5 text-[var(--text-primary)]" /></label><label className="block space-y-2 text-sm text-[var(--text-secondary)]">Country code<input required minLength={2} maxLength={2} value={form.countryCode} onChange={(event) => setForm({ ...form, countryCode: event.target.value.toUpperCase() })} className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2.5 text-[var(--text-primary)]" /></label></div></div>
      <div className="flex justify-end gap-2 pt-2"><Button type="button" variant="ghost" onClick={onClose}>Cancel</Button><Button disabled={pending}>{pending ? "Saving…" : client ? "Save changes" : "Create client"}</Button></div>
    </form>
  </Modal>;
}

function ClientDetails({ client, onClose, onEdit, onRefresh }) {
  const queryClient = useQueryClient();
  const [addressForm, setAddressForm] = useState(null);
  const [addressError, setAddressError] = useState("");
  const detail = useQuery({ queryKey: ["crm-client", client?.id], queryFn: () => read(`/admin/clients/${client.id}`), enabled: Boolean(client?.id) });
  const current = detail.data || client;
  const mutation = useMutation({
    mutationFn: ({ id, payload }) => id ? apiClient.put(`/admin/clients/${client.id}/addresses/${id}`, payload) : apiClient.post(`/admin/clients/${client.id}/addresses`, payload),
    onSuccess: async () => { setAddressForm(null); setAddressError(""); await queryClient.invalidateQueries({ queryKey: ["crm-client", client.id] }); await onRefresh(); },
    onError: (error) => setAddressError(apiErrorMessage(error)),
  });
  const removeAddress = useMutation({
    mutationFn: (addressId) => apiClient.delete(`/admin/clients/${client.id}/addresses/${addressId}`),
    onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: ["crm-client", client.id] }); await onRefresh(); },
    onError: (error) => setAddressError(apiErrorMessage(error)),
  });
  const startAddress = (address = null) => setAddressForm(address ? {
    id: address.id, type: address.type, line1: address.line1, line2: address.line2 || "", city: address.city,
    state: address.state || "", postalCode: address.postalCode || "", countryCode: address.countryCode, primary: address.primary,
  } : { id: null, type: "BILLING", line1: "", line2: "", city: "", state: "", postalCode: "", countryCode: "IN", primary: false });

  if (!client) return null;

  return <Modal open={Boolean(client)} onClose={onClose} title={current?.displayName || "Client details"}>
    {detail.isLoading ? <div className="space-y-3"><Skeleton /><Skeleton /></div> : detail.isError ? <p role="alert" className="text-sm text-rose-700">{apiErrorMessage(detail.error)}</p> : current ? <div className="max-h-[75vh] space-y-5 overflow-y-auto pr-1">
      <div className="flex items-start justify-between gap-3"><div><p className="text-sm text-amber-600">{current?.email || "No email set"}</p>{current?.phone && <p className="mt-1 text-xs text-[var(--text-muted)]">{current.phone}</p>}{current?.company && <p className="mt-1 text-xs text-[var(--text-muted)]">{current.company}</p>}</div><Button size="sm" variant="secondary" onClick={() => onEdit(current)}><Pencil size={13} />Edit client</Button></div>
      {current?.notes && <p className="whitespace-pre-wrap rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3 text-sm leading-6 text-[var(--text-secondary)]">{current.notes}</p>}
      <section><div className="flex items-center justify-between gap-2"><h3 className="text-sm font-semibold text-[var(--text-primary)]">Addresses</h3><Button size="sm" variant="secondary" onClick={() => startAddress()}><Plus size={13} />Add address</Button></div>
        {addressError && <p role="alert" className="mt-2 text-xs text-rose-700">{addressError}</p>}
        <div className="mt-3 space-y-2">{current.addresses?.length ? current.addresses.map((address) => <article key={address.id} className="flex items-start justify-between gap-3 rounded-xl border border-[var(--border-subtle)] p-3"><div className="flex gap-3"><MapPin size={15} className="mt-0.5 shrink-0 text-amber-600" /><div><div className="flex flex-wrap items-center gap-2"><span className="text-xs font-semibold text-[var(--text-secondary)]">{address.type}</span>{address.primary && <span className="text-[10px] text-emerald-700">Primary</span>}</div><p className="mt-1 text-sm text-[var(--text-secondary)]">{[address.line1, address.line2, address.city, address.state, address.postalCode, address.countryCode].filter(Boolean).join(", ")}</p></div></div><div className="flex gap-1"><Button size="sm" variant="ghost" aria-label="Edit address" onClick={() => startAddress(address)}><Pencil size={13} /></Button><Button size="sm" variant="ghost" aria-label="Delete address" onClick={() => removeAddress.mutate(address.id)}><Trash2 size={13} /></Button></div></article>) : <EmptyState title="No addresses" description="Add billing or service addresses for this client." />}</div>
      </section>
      {addressForm && <form className="space-y-3 rounded-xl border border-amber-500/20 bg-amber-300/[0.03] p-3" onSubmit={(event) => { event.preventDefault(); mutation.mutate({ id: addressForm.id, payload: { ...addressForm, line2: addressForm.line2 || null, state: addressForm.state || null, postalCode: addressForm.postalCode || null, countryCode: addressForm.countryCode.toUpperCase() } }); }}>
        <h4 className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)]">{addressForm.id ? "Edit address" : "Add address"}</h4><div className="grid gap-2 sm:grid-cols-2"><select aria-label="Address type" value={addressForm.type} onChange={(event) => setAddressForm({ ...addressForm, type: event.target.value })} className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-sm text-[var(--text-secondary)]">{["BILLING", "SERVICE", "OTHER"].map((type) => <option key={type} value={type}>{type}</option>)}</select><label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]"><input type="checkbox" checked={addressForm.primary} onChange={(event) => setAddressForm({ ...addressForm, primary: event.target.checked })} />Primary</label><input required aria-label="Address line 1" maxLength={180} placeholder="Address line 1" value={addressForm.line1} onChange={(event) => setAddressForm({ ...addressForm, line1: event.target.value })} className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-sm text-[var(--text-primary)] sm:col-span-2" /><input aria-label="Address line 2" maxLength={180} placeholder="Address line 2 (optional)" value={addressForm.line2} onChange={(event) => setAddressForm({ ...addressForm, line2: event.target.value })} className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-sm text-[var(--text-primary)] sm:col-span-2" /><input required aria-label="City" maxLength={100} placeholder="City" value={addressForm.city} onChange={(event) => setAddressForm({ ...addressForm, city: event.target.value })} className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-sm text-[var(--text-primary)]" /><input aria-label="State" maxLength={100} placeholder="State" value={addressForm.state} onChange={(event) => setAddressForm({ ...addressForm, state: event.target.value })} className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-sm text-[var(--text-primary)]" /><input aria-label="Postal code" maxLength={24} placeholder="Postal code" value={addressForm.postalCode} onChange={(event) => setAddressForm({ ...addressForm, postalCode: event.target.value })} className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-sm text-[var(--text-primary)]" /><input required aria-label="Country code" minLength={2} maxLength={2} placeholder="IN" value={addressForm.countryCode} onChange={(event) => setAddressForm({ ...addressForm, countryCode: event.target.value.toUpperCase() })} className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-sm text-[var(--text-primary)]" /></div><div className="flex justify-end gap-2"><Button type="button" size="sm" variant="ghost" onClick={() => setAddressForm(null)}>Cancel</Button><Button size="sm" disabled={mutation.isPending}>{mutation.isPending ? "Saving…" : "Save address"}</Button></div>
      </form>}
    </div> : null}
  </Modal>;
}

export default function ClientManagementPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [editing, setEditing] = useState(undefined);
  const [deleting, setDeleting] = useState(null);
  const [error, setError] = useState("");
  const clients = useQuery({ queryKey: ["crm-clients", search], queryFn: () => read(`/admin/clients?page=0&size=100${search ? `&search=${encodeURIComponent(search)}` : ""}`) });
  const refresh = () => Promise.all([queryClient.invalidateQueries({ queryKey: ["crm-clients"] }), queryClient.invalidateQueries({ queryKey: ["crm-dashboard"] })]);
  const save = useMutation({
    mutationFn: ({ id, payload }) => id ? apiClient.put(`/admin/clients/${id}`, payload) : apiClient.post("/admin/clients", payload),
    onSuccess: async () => { setEditing(undefined); setError(""); await refresh(); },
    onError: (failure) => setError(apiErrorMessage(failure)),
  });
  const remove = useMutation({
    mutationFn: (id) => apiClient.delete(`/admin/clients/${id}`),
    onSuccess: async () => { setDeleting(null); setSelected(null); await refresh(); },
    onError: (failure) => setError(apiErrorMessage(failure)),
  });
  const rows = clients.data?.content ?? [];
  const columns = [
    { key: "name", label: "Client", render: (client) => <button className="text-left" onClick={() => setSelected(client)}><span className="block font-medium text-[var(--text-primary)] hover:text-amber-100">{client.displayName}</span><span className="mt-1 block text-xs text-[var(--text-muted)]">{client.company || client.contactPerson || client.email || "No contact details"}</span></button> },
    { key: "email", label: "Email", render: (client) => <span className="text-xs text-[var(--text-muted)]">{client.email || "—"}</span> },
    { key: "phone", label: "Phone", render: (client) => <span className="text-xs text-[var(--text-muted)]">{client.phone || "—"}</span> },
    { key: "addresses", label: "Addresses", render: (client) => <span className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)]"><MapPin size={12} />{client.addresses?.length ?? 0}</span> },
    { key: "createdAt", label: "Added", render: (client) => <time className="text-xs text-[var(--text-muted)]">{new Date(client.createdAt).toLocaleDateString()}</time> },
    { key: "actions", label: "Actions", render: (client) => <div className="flex gap-1"><Button size="sm" variant="ghost" aria-label={`Edit ${client.displayName}`} onClick={() => setEditing(client)}><Pencil size={13} /></Button><Button size="sm" variant="ghost" aria-label={`Archive ${client.displayName}`} onClick={() => setDeleting(client)}><Trash2 size={13} /></Button></div> },
  ];
  return <div className="space-y-6">
    <header className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-600">Relationships</p><h1 className="mt-2 text-3xl font-semibold tracking-tight text-[var(--text-primary)]">Clients</h1><p className="mt-2 text-sm text-[var(--text-muted)]">Manage client contacts and their billing or service addresses.</p></div><Button onClick={() => { setError(""); setEditing(null); }}><Plus size={15} />Add client</Button></header>
    {error && <p role="alert" className="rounded-xl border border-rose-500/25 bg-rose-500/10 p-3 text-sm text-rose-700">{error}</p>}
    <Card className="overflow-hidden"><div className="border-b border-[var(--border-subtle)] p-4"><label className="relative block"><span className="sr-only">Search clients</span><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, email, or company" className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] py-2.5 pl-9 pr-3 text-sm text-[var(--text-primary)] outline-none focus:border-amber-300/40" /></label></div>
      {clients.isLoading ? <div className="space-y-3 p-5"><Skeleton /><Skeleton /><Skeleton /></div> : clients.isError ? <EmptyState icon={UserRound} title="Clients could not be loaded" description={apiErrorMessage(clients.error)} /> : <Table columns={columns} rows={rows} empty={<EmptyState icon={UserRound} title="No clients yet" description="Convert a qualified lead or add a client record here." />} />}
    </Card>
    <ClientEditor key={editing?.id || (editing === null ? "new" : "closed")} open={editing !== undefined} client={editing || null} pending={save.isPending} onClose={() => setEditing(undefined)} onSave={(payload) => save.mutate({ id: editing?.id, payload })} />
    {selected && <ClientDetails key={selected.id} client={selected} onClose={() => setSelected(null)} onEdit={(client) => { setSelected(null); setEditing(client); }} onRefresh={refresh} />}
    <Modal open={Boolean(deleting)} onClose={() => setDeleting(null)} title="Archive this client?"><p className="text-sm leading-6 text-[var(--text-secondary)]">{deleting?.displayName} will be hidden from active client lists while their history remains stored.</p><div className="mt-5 flex justify-end gap-2"><Button variant="ghost" onClick={() => setDeleting(null)}>Cancel</Button><Button variant="danger" disabled={remove.isPending} onClick={() => remove.mutate(deleting.id)}>{remove.isPending ? "Archiving…" : "Archive client"}</Button></div></Modal>
  </div>;
}
