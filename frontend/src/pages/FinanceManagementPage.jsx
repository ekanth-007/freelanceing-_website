import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Clock,
  CreditCard,
  ExternalLink,
  FileDown,
  FileText,
  Plus,
  Receipt,
  Search,
  Tag,
  Trash2,
  TrendingDown,
  TrendingUp,
  X,
} from "lucide-react";
import { Badge, Button, Card, EmptyState, Input, Modal, Skeleton } from "../components/ui.jsx";
import { apiClient, apiErrorMessage } from "../lib/api.js";

const read = async (path) => (await apiClient.get(path)).data.data;

const blankInvoiceItem = { description: "", quantity: 1, unitPrice: 0 };

const blankInvoice = {
  clientId: "",
  projectId: "",
  issueDate: new Date().toISOString().slice(0, 10),
  dueDate: new Date(Date.now() + 15 * 86400000).toISOString().slice(0, 10),
  currency: "INR",
  taxRate: 18.0,
  notes: "Payment is requested within 15 days of issue.",
  items: [{ ...blankInvoiceItem, description: "Software Development Services", quantity: 1, unitPrice: 0 }],
};

const blankPayment = {
  invoiceId: "",
  amount: "",
  paymentDate: new Date().toISOString().slice(0, 10),
  paymentMethod: "BANK_TRANSFER",
  transactionReference: "",
  notes: "",
};

const blankExpense = {
  categoryId: "",
  clientId: "",
  projectId: "",
  receiptMediaId: "",
  title: "",
  payeeVendor: "",
  expenseDate: new Date().toISOString().slice(0, 10),
  amount: "",
  currency: "INR",
  taxAmount: 0,
  notes: "",
};

function invoiceStatusTone(status) {
  switch (status) {
    case "PAID":
      return "green";
    case "PARTIALLY_PAID":
      return "sky";
    case "SENT":
      return "violet";
    case "OVERDUE":
      return "rose";
    case "VOID":
      return "slate";
    case "DRAFT":
    default:
      return "amber";
  }
}

export default function FinanceManagementPage() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("invoices"); // invoices | payments | expenses

  // Modals state
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);

  const [selectedInvoiceForPayment, setSelectedInvoiceForPayment] = useState(null);
  const [editingInvoice, setEditingInvoice] = useState(null);
  const [editingExpense, setEditingExpense] = useState(null);

  // Filters
  const [invoiceSearch, setInvoiceSearch] = useState("");
  const [invoiceStatus, setInvoiceStatus] = useState("");
  const [expenseSearch, setExpenseSearch] = useState("");
  const [expenseCategory, setExpenseCategory] = useState("");

  // Queries
  const { data: summary } = useQuery({
    queryKey: ["admin", "finance", "summary"],
    queryFn: () => read("/admin/expenses/summary"),
  });

  const { data: clientsData } = useQuery({
    queryKey: ["admin", "clients", "options"],
    queryFn: () => read("/admin/clients?size=100"),
  });
  const clientList = clientsData?.content || [];

  const { data: projectsData } = useQuery({
    queryKey: ["admin", "projects", "options"],
    queryFn: () => read("/admin/projects?size=100"),
  });
  const projectList = projectsData?.content || [];

  const { data: categoriesData } = useQuery({
    queryKey: ["admin", "expenses", "categories"],
    queryFn: () => read("/admin/expenses/categories"),
  });
  const categoryList = categoriesData || [];

  const { data: mediaData } = useQuery({
    queryKey: ["admin", "media", "options"],
    queryFn: () => read("/admin/media?size=100"),
    enabled: expenseModalOpen,
  });
  const mediaList = mediaData?.content || [];

  const { data: invoicesData, isLoading: loadingInvoices } = useQuery({
    queryKey: ["admin", "invoices", { invoiceSearch, invoiceStatus }],
    queryFn: () => {
      const p = new URLSearchParams();
      if (invoiceSearch.trim()) p.set("search", invoiceSearch.trim());
      if (invoiceStatus) p.set("status", invoiceStatus);
      const query = p.toString();
      return read(`/admin/invoices${query ? `?${query}` : ""}`);
    },
    enabled: activeTab === "invoices",
  });
  const invoiceList = invoicesData?.content || [];

  const { data: paymentsData, isLoading: loadingPayments } = useQuery({
    queryKey: ["admin", "payments"],
    queryFn: () => read("/admin/payments?size=50"),
    enabled: activeTab === "payments",
  });
  const paymentList = paymentsData?.content || [];

  const { data: expensesData, isLoading: loadingExpenses } = useQuery({
    queryKey: ["admin", "expenses", { expenseSearch, expenseCategory }],
    queryFn: () => {
      const p = new URLSearchParams();
      if (expenseSearch.trim()) p.set("search", expenseSearch.trim());
      if (expenseCategory) p.set("categoryId", expenseCategory);
      const query = p.toString();
      return read(`/admin/expenses${query ? `?${query}` : ""}`);
    },
    enabled: activeTab === "expenses",
  });
  const expenseList = expensesData?.content || [];

  // Mutations
  const saveInvoiceMutation = useMutation({
    mutationFn: (payload) => {
      if (editingInvoice?.id) {
        return apiClient.put(`/admin/invoices/${editingInvoice.id}`, payload);
      }
      return apiClient.post("/admin/invoices", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "invoices"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "finance", "summary"] });
      setInvoiceModalOpen(false);
      setEditingInvoice(null);
    },
  });

  const updateInvoiceStatusMutation = useMutation({
    mutationFn: ({ id, status }) =>
      apiClient.patch(`/admin/invoices/${id}/status`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "invoices"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "finance", "summary"] });
    },
  });

  const deleteInvoiceMutation = useMutation({
    mutationFn: (id) => apiClient.delete(`/admin/invoices/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "invoices"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "finance", "summary"] });
    },
  });

  const recordPaymentMutation = useMutation({
    mutationFn: (payload) => apiClient.post("/admin/payments", payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "invoices"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "payments"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "finance", "summary"] });
      setPaymentModalOpen(false);
      setSelectedInvoiceForPayment(null);
    },
  });

  const saveExpenseMutation = useMutation({
    mutationFn: (payload) => {
      if (editingExpense?.id) {
        return apiClient.put(`/admin/expenses/${editingExpense.id}`, payload);
      }
      return apiClient.post("/admin/expenses", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "expenses"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "finance", "summary"] });
      setExpenseModalOpen(false);
      setEditingExpense(null);
    },
  });

  const deleteExpenseMutation = useMutation({
    mutationFn: (id) => apiClient.delete(`/admin/expenses/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "expenses"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "finance", "summary"] });
    },
  });

  const saveCategoryMutation = useMutation({
    mutationFn: (payload) => apiClient.post("/admin/expenses/categories", payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "expenses", "categories"] });
      setCategoryModalOpen(false);
    },
  });

  const downloadInvoice = async (id, invoiceNumber) => {
    try {
      const response = await apiClient.get(`/admin/invoices/${id}/pdf`, { responseType: "blob" });
      // Fix: Respect server content-type so text/plain summaries save as .txt instead of broken .pdf files
      const contentType = response.headers?.["content-type"] || "text/plain; charset=utf-8";
      const isPdf = contentType.includes("application/pdf");
      const ext = isPdf ? "pdf" : "txt";
      const url = window.URL.createObjectURL(new Blob([response.data], { type: contentType }));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `${invoiceNumber}.${ext}`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch {
      alert("Failed to download invoice");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">Finance & Invoicing</h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Create client invoices, track incoming payments, manage deductible expenses, and view profit health.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {activeTab === "invoices" && (
            <Button
              onClick={() => {
                setEditingInvoice(null);
                setInvoiceModalOpen(true);
              }}
              className="flex items-center gap-2"
            >
              <Plus size={16} /> New Invoice
            </Button>
          )}
          {activeTab === "expenses" && (
            <>
              <Button
                variant="outline"
                onClick={() => setCategoryModalOpen(true)}
                className="flex items-center gap-1.5"
              >
                <Tag size={15} /> Categories
              </Button>
              <Button
                onClick={() => {
                  setEditingExpense(null);
                  setExpenseModalOpen(true);
                }}
                className="flex items-center gap-2"
              >
                <Plus size={16} /> Record Expense
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Financial Health Summary Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <Card className="p-4">
          <p className="text-xs font-medium text-[var(--text-muted)]">Total Invoiced</p>
          <p className="mt-2 text-xl font-bold text-[var(--text-primary)]">
            ₹{Number(summary?.totalInvoiced || 0).toLocaleString()}
          </p>
          <span className="mt-1 flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
            {summary?.totalInvoicesCount || 0} invoices issued
          </span>
        </Card>

        <Card className="p-4">
          <p className="text-xs font-medium text-emerald-400">Collected Revenue</p>
          <p className="mt-2 text-xl font-bold text-emerald-400">
            ₹{Number(summary?.totalRevenue || 0).toLocaleString()}
          </p>
          <span className="mt-1 flex items-center gap-1 text-[11px] text-emerald-500/80">
            <TrendingUp size={12} /> Cash collected
          </span>
        </Card>

        <Card className="p-4">
          <p className="text-xs font-medium text-amber-400">Outstanding Due</p>
          <p className="mt-2 text-xl font-bold text-amber-400">
            ₹{Number(summary?.totalOutstanding || 0).toLocaleString()}
          </p>
          <span className="mt-1 flex items-center gap-1 text-[11px] text-amber-500/80">
            <Clock size={12} /> Pending payment
          </span>
        </Card>

        <Card className="p-4">
          <p className="text-xs font-medium text-rose-400">Total Expenses</p>
          <p className="mt-2 text-xl font-bold text-rose-400">
            ₹{Number(summary?.totalExpenses || 0).toLocaleString()}
          </p>
          <span className="mt-1 flex items-center gap-1 text-[11px] text-rose-500/80">
            <TrendingDown size={12} /> {summary?.totalExpensesCount || 0} expenses
          </span>
        </Card>

        <Card className="p-4">
          <p className="text-xs font-medium text-amber-600">Net Profit</p>
          <p className="mt-2 text-xl font-bold text-amber-600">
            ₹{Number(summary?.netProfit || 0).toLocaleString()}
          </p>
          <span className="mt-1 flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
            Revenue minus expenses
          </span>
        </Card>
      </div>

      {/* Main Tabs Navigation */}
      <div className="flex border-b border-[var(--border-subtle)]">
        {[
          { key: "invoices", label: "Invoices", icon: FileText },
          { key: "payments", label: "Recorded Payments", icon: CreditCard },
          { key: "expenses", label: "Expenses", icon: Receipt },
        ].map(({ key, label, icon: TabIcon }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={`flex items-center gap-2 border-b-2 px-6 py-3 text-sm font-semibold transition ${
              activeTab === key
                ? "border-amber-500 text-amber-600"
                : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            }`}
          >
            <TabIcon size={16} />
            {label}
          </button>
        ))}
      </div>

      {/* TAB CONTENT: INVOICES */}
      {activeTab === "invoices" && (
        <div className="space-y-4">
          <Card className="p-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 size-4 text-[var(--text-muted)]" />
                <input
                  type="text"
                  placeholder="Search invoice number, client or notes…"
                  value={invoiceSearch}
                  onChange={(e) => setInvoiceSearch(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] py-2 pl-9 pr-3 text-sm text-[var(--text-primary)] placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                />
              </div>
              <select
                value={invoiceStatus}
                onChange={(e) => setInvoiceStatus(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-amber-500"
              >
                <option value="" className="bg-[#0b0d19]">All Statuses</option>
                <option value="DRAFT" className="bg-[#0b0d19]">Draft</option>
                <option value="SENT" className="bg-[#0b0d19]">Sent</option>
                <option value="PARTIALLY_PAID" className="bg-[#0b0d19]">Partially Paid</option>
                <option value="PAID" className="bg-[#0b0d19]">Paid</option>
                <option value="OVERDUE" className="bg-[#0b0d19]">Overdue</option>
                <option value="VOID" className="bg-[#0b0d19]">Void</option>
              </select>
            </div>
          </Card>

          <Card className="overflow-hidden">
            {loadingInvoices ? (
              <div className="p-6 space-y-3">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            ) : invoiceList.length === 0 ? (
              <div className="p-8">
                <EmptyState
                  icon={FileText}
                  title="No invoices found"
                  description="Create your first client invoice or clear active search filters."
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-muted)]">
                    <tr>
                      <th className="p-3.5">Invoice #</th>
                      <th className="p-3.5">Client & Project</th>
                      <th className="p-3.5">Dates</th>
                      <th className="p-3.5 text-right">Total</th>
                      <th className="p-3.5 text-right">Paid</th>
                      <th className="p-3.5 text-right">Balance Due</th>
                      <th className="p-3.5 text-center">Status</th>
                      <th className="p-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {invoiceList.map((inv) => (
                      <tr key={inv.id} className="hover:bg-[var(--bg-surface-subtle)] transition">
                        <td className="p-3.5 font-semibold text-[var(--text-primary)]">
                          {inv.invoiceNumber}
                        </td>
                        <td className="p-3.5">
                          <p className="font-medium text-[var(--text-secondary)]">{inv.clientDisplayName}</p>
                          {inv.projectName && (
                            <p className="text-[11px] text-amber-600">{inv.projectName}</p>
                          )}
                        </td>
                        <td className="p-3.5 text-[var(--text-muted)]">
                          <p>Issued: {inv.issueDate}</p>
                          <p>Due: {inv.dueDate}</p>
                        </td>
                        <td className="p-3.5 text-right font-medium text-slate-100">
                          {inv.currency} {Number(inv.totalAmount).toLocaleString()}
                        </td>
                        <td className="p-3.5 text-right text-emerald-400">
                          {inv.currency} {Number(inv.paidAmount).toLocaleString()}
                        </td>
                        <td className="p-3.5 text-right font-bold text-amber-700">
                          {inv.currency} {Number(inv.balanceAmount).toLocaleString()}
                        </td>
                        <td className="p-3.5 text-center">
                          <Badge tone={invoiceStatusTone(inv.status)}>{inv.status}</Badge>
                        </td>
                        <td className="p-3.5 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {/* Download invoice summary button */}
                            <button
                              onClick={() => downloadInvoice(inv.id, inv.invoiceNumber)}
                              className="rounded p-1.5 text-[var(--text-muted)] hover:text-amber-500 hover:bg-[var(--bg-surface-subtle)]"
                              title="Download invoice"
                            >
                              <FileDown size={15} />
                            </button>

                            {/* Record Payment Button */}
                            {inv.status !== "PAID" && inv.status !== "VOID" && (
                              <button
                                onClick={() => {
                                  setSelectedInvoiceForPayment(inv);
                                  setPaymentModalOpen(true);
                                }}
                                className="rounded p-1.5 text-[var(--text-muted)] hover:text-emerald-300 hover:bg-[var(--bg-surface-subtle)]"
                                title="Record payment"
                              >
                                <CreditCard size={15} />
                              </button>
                            )}

                            {/* Mark Sent or Void */}
                            {inv.status === "DRAFT" && (
                              <button
                                onClick={() =>
                                  updateInvoiceStatusMutation.mutate({ id: inv.id, status: "SENT" })
                                }
                                className="rounded px-2 py-1 text-[11px] font-medium bg-amber-500/20 text-amber-600 hover:bg-amber-500/30"
                              >
                                Mark Sent
                              </button>
                            )}

                            {/* Delete */}
                            {Number(inv.paidAmount) === 0 && (
                              <button
                                onClick={() => {
                                  if (window.confirm(`Delete draft invoice ${inv.invoiceNumber}?`)) {
                                    deleteInvoiceMutation.mutate(inv.id);
                                  }
                                }}
                                className="rounded p-1.5 text-[var(--text-muted)] hover:text-rose-400 hover:bg-[var(--bg-surface-subtle)]"
                                title="Delete invoice"
                              >
                                <Trash2 size={15} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      )}

      {/* TAB CONTENT: PAYMENTS */}
      {activeTab === "payments" && (
        <Card className="overflow-hidden">
          {loadingPayments ? (
            <div className="p-6 space-y-3">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : paymentList.length === 0 ? (
            <div className="p-8">
              <EmptyState
                icon={CreditCard}
                title="No payments recorded"
                description="When clients pay invoices, record their transaction receipts here."
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-muted)]">
                  <tr>
                    <th className="p-3.5">Payment #</th>
                    <th className="p-3.5">Date</th>
                    <th className="p-3.5">Method</th>
                    <th className="p-3.5">Transaction Ref</th>
                    <th className="p-3.5 text-right">Amount</th>
                    <th className="p-3.5">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {paymentList.map((p) => (
                    <tr key={p.id} className="hover:bg-[var(--bg-surface-subtle)] transition">
                      <td className="p-3.5 font-semibold text-[var(--text-primary)]">{p.paymentNumber}</td>
                      <td className="p-3.5 text-[var(--text-secondary)]">{p.paymentDate}</td>
                      <td className="p-3.5">
                        <Badge tone="sky">{p.paymentMethod.replace("_", " ")}</Badge>
                      </td>
                      <td className="p-3.5 text-[var(--text-muted)] font-mono">
                        {p.transactionReference || "—"}
                      </td>
                      <td className="p-3.5 text-right font-bold text-emerald-400">
                        ₹{Number(p.amount).toLocaleString()}
                      </td>
                      <td className="p-3.5 text-[var(--text-muted)]">{p.notes || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      {/* TAB CONTENT: EXPENSES */}
      {activeTab === "expenses" && (
        <div className="space-y-4">
          <Card className="p-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 size-4 text-[var(--text-muted)]" />
                <input
                  type="text"
                  placeholder="Search expense title, payee or notes…"
                  value={expenseSearch}
                  onChange={(e) => setExpenseSearch(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] py-2 pl-9 pr-3 text-sm text-[var(--text-primary)] placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                />
              </div>
              <select
                value={expenseCategory}
                onChange={(e) => setExpenseCategory(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-amber-500"
              >
                <option value="" className="bg-[#0b0d19]">All Categories</option>
                {categoryList.map((cat) => (
                  <option key={cat.id} value={cat.id} className="bg-[#0b0d19]">
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </Card>

          <Card className="overflow-hidden">
            {loadingExpenses ? (
              <div className="p-6 space-y-3">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            ) : expenseList.length === 0 ? (
              <div className="p-8">
                <EmptyState
                  icon={Receipt}
                  title="No expenses recorded"
                  description="Track hardware, hosting, software licenses, and operational expenditures."
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-muted)]">
                    <tr>
                      <th className="p-3.5">Expense & Payee</th>
                      <th className="p-3.5">Category</th>
                      <th className="p-3.5">Date</th>
                      <th className="p-3.5">Client / Project</th>
                      <th className="p-3.5 text-right">Tax</th>
                      <th className="p-3.5 text-right">Amount</th>
                      <th className="p-3.5 text-right">Receipt / Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {expenseList.map((exp) => (
                      <tr key={exp.id} className="hover:bg-[var(--bg-surface-subtle)] transition">
                        <td className="p-3.5">
                          <p className="font-semibold text-[var(--text-primary)]">{exp.title}</p>
                          <p className="text-[11px] text-[var(--text-muted)]">{exp.payeeVendor}</p>
                        </td>
                        <td className="p-3.5">
                          <Badge tone="slate">{exp.categoryName}</Badge>
                        </td>
                        <td className="p-3.5 text-[var(--text-secondary)]">{exp.expenseDate}</td>
                        <td className="p-3.5 text-[var(--text-muted)]">
                          {exp.clientDisplayName ? (
                            <div>
                              <p className="text-[var(--text-secondary)]">{exp.clientDisplayName}</p>
                              {exp.projectName && <p className="text-[11px] text-amber-600">{exp.projectName}</p>}
                            </div>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className="p-3.5 text-right text-[var(--text-muted)]">
                          {exp.currency} {Number(exp.taxAmount).toLocaleString()}
                        </td>
                        <td className="p-3.5 text-right font-bold text-rose-400">
                          {exp.currency} {Number(exp.amount).toLocaleString()}
                        </td>
                        <td className="p-3.5 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {exp.receiptDownloadUrl && (
                              <a
                                href={exp.receiptDownloadUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="rounded p-1.5 text-[var(--text-muted)] hover:text-amber-500 hover:bg-[var(--bg-surface-subtle)]"
                                title="Download receipt"
                              >
                                <ExternalLink size={14} />
                              </a>
                            )}
                            <button
                              onClick={() => {
                                if (window.confirm(`Delete expense "${exp.title}"?`)) {
                                  deleteExpenseMutation.mutate(exp.id);
                                }
                              }}
                              className="rounded p-1.5 text-[var(--text-muted)] hover:text-rose-400 hover:bg-[var(--bg-surface-subtle)]"
                              title="Delete expense"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      )}

      {/* MODAL: Invoice Creator */}
      <InvoiceEditorModal
        open={invoiceModalOpen}
        clients={clientList}
        projects={projectList}
        onClose={() => {
          setInvoiceModalOpen(false);
          saveInvoiceMutation.reset();
        }}
        onSave={(payload) => saveInvoiceMutation.mutate(payload)}
        pending={saveInvoiceMutation.isPending}
        serverError={saveInvoiceMutation.error ? apiErrorMessage(saveInvoiceMutation.error) : ""}
      />

      {/* MODAL: Record Payment */}
      <PaymentModal
        open={paymentModalOpen}
        invoice={selectedInvoiceForPayment}
        onClose={() => {
          setPaymentModalOpen(false);
          setSelectedInvoiceForPayment(null);
          recordPaymentMutation.reset();
        }}
        onSave={(payload) => recordPaymentMutation.mutate(payload)}
        pending={recordPaymentMutation.isPending}
        serverError={recordPaymentMutation.error ? apiErrorMessage(recordPaymentMutation.error) : ""}
      />

      {/* MODAL: Record Expense */}
      <ExpenseEditorModal
        open={expenseModalOpen}
        categories={categoryList}
        clients={clientList}
        projects={projectList}
        mediaFiles={mediaList}
        onClose={() => {
          setExpenseModalOpen(false);
          saveExpenseMutation.reset();
        }}
        onSave={(payload) => saveExpenseMutation.mutate(payload)}
        pending={saveExpenseMutation.isPending}
        serverError={saveExpenseMutation.error ? apiErrorMessage(saveExpenseMutation.error) : ""}
      />

      {/* MODAL: Category Creator */}
      <CategoryModal
        open={categoryModalOpen}
        onClose={() => {
          setCategoryModalOpen(false);
          saveCategoryMutation.reset();
        }}
        onSave={(payload) => saveCategoryMutation.mutate(payload)}
        pending={saveCategoryMutation.isPending}
        serverError={saveCategoryMutation.error ? apiErrorMessage(saveCategoryMutation.error) : ""}
      />
    </div>
  );
}

// ----------------- SUBMODALS -----------------

function InvoiceEditorModal({ open, clients, projects, onClose, onSave, pending, serverError }) {
  const [form, setForm] = useState(blankInvoice);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setForm({
      ...blankInvoice,
      clientId: clients[0]?.id || "",
      items: [{ description: "Software Engineering & Architecture", quantity: 1, unitPrice: 50000 }],
    });
    setError("");
  }, [open, clients]);

  const subtotal = form.items.reduce(
    (sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0),
    0
  );
  const tax = form.taxRate ? (subtotal * Number(form.taxRate)) / 100 : 0;
  const total = subtotal + tax;

  const filteredProjects = projects.filter((p) => p.clientId === form.clientId);

  return (
    <Modal open={open} onClose={onClose} title="Create Client Invoice">
      <form
        className="max-h-[80vh] overflow-y-auto space-y-4 pr-1"
        onSubmit={(e) => {
          e.preventDefault();
          if (!form.clientId) return setError("Please select a client");
          if (form.items.length === 0) return setError("Add at least one line item");
          for (const item of form.items) {
            if (!item.description.trim()) return setError("All line items must have descriptions");
            if (Number(item.quantity) <= 0) return setError("Quantities must be positive");
            if (Number(item.unitPrice) < 0) return setError("Unit prices must be non-negative");
          }
          onSave({
            ...form,
            projectId: form.projectId || null,
            taxRate: Number(form.taxRate) || 0,
            items: form.items.map((it, idx) => ({
              description: it.description.trim(),
              quantity: Number(it.quantity),
              unitPrice: Number(it.unitPrice),
              displayOrder: idx,
            })),
          });
        }}
      >
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-medium text-[var(--text-secondary)]">Client *</label>
            <select
              value={form.clientId}
              onChange={(e) => setForm({ ...form, clientId: e.target.value, projectId: "" })}
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-amber-500"
            >
              {clients.map((c) => (
                <option key={c.id} value={c.id} className="bg-[#0b0d19]">
                  {c.displayName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-medium text-[var(--text-secondary)]">Project (Optional)</label>
            <select
              value={form.projectId}
              onChange={(e) => setForm({ ...form, projectId: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-amber-500"
            >
              <option value="" className="bg-[#0b0d19]">No Specific Project</option>
              {filteredProjects.map((p) => (
                <option key={p.id} value={p.id} className="bg-[#0b0d19]">
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <Input
            label="Issue Date"
            type="date"
            value={form.issueDate}
            onChange={(e) => setForm({ ...form, issueDate: e.target.value })}
          />
          <Input
            label="Due Date"
            type="date"
            value={form.dueDate}
            onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
          />
          <div>
            <label className="text-xs font-medium text-[var(--text-secondary)]">Currency</label>
            <select
              value={form.currency}
              onChange={(e) => setForm({ ...form, currency: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-amber-500"
            >
              <option value="INR" className="bg-[#0b0d19]">INR (₹)</option>
              <option value="USD" className="bg-[#0b0d19]">USD ($)</option>
            </select>
          </div>
        </div>

        {/* Dynamic Line items */}
        <div className="space-y-2 pt-2">
          <div className="flex justify-between items-center">
            <span className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Line Items</span>
            <button
              type="button"
              onClick={() =>
                setForm({
                  ...form,
                  items: [...form.items, { description: "", quantity: 1, unitPrice: 0 }],
                })
              }
              className="text-xs text-amber-400 hover:text-amber-500 flex items-center gap-1"
            >
              <Plus size={13} /> Add Item
            </button>
          </div>

          {form.items.map((item, idx) => (
            <div key={idx} className="flex gap-2 items-center rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] p-2">
              <input
                type="text"
                placeholder="Item description…"
                value={item.description}
                onChange={(e) => {
                  const items = [...form.items];
                  items[idx].description = e.target.value;
                  setForm({ ...form, items });
                }}
                className="flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] placeholder-slate-500 focus:outline-none"
              />
              <input
                type="number"
                placeholder="Qty"
                value={item.quantity}
                onChange={(e) => {
                  const items = [...form.items];
                  items[idx].quantity = e.target.value;
                  setForm({ ...form, items });
                }}
                className="w-16 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-2 py-1.5 text-xs text-[var(--text-primary)] focus:outline-none"
              />
              <input
                type="number"
                placeholder="Unit Price"
                value={item.unitPrice}
                onChange={(e) => {
                  const items = [...form.items];
                  items[idx].unitPrice = e.target.value;
                  setForm({ ...form, items });
                }}
                className="w-24 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-2 py-1.5 text-xs text-[var(--text-primary)] focus:outline-none"
              />
              {form.items.length > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    const items = form.items.filter((_, i) => i !== idx);
                    setForm({ ...form, items });
                  }}
                  className="rounded p-1 text-[var(--text-muted)] hover:text-rose-400"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Calculation summary */}
        <div className="rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] p-3 space-y-1.5 text-xs">
          <div className="flex justify-between text-[var(--text-muted)]">
            <span>Subtotal:</span>
            <span>{form.currency} {subtotal.toLocaleString()}</span>
          </div>
          <div className="flex justify-between items-center text-[var(--text-muted)]">
            <span className="flex items-center gap-1.5">
              GST / Tax Rate (%):
              <input
                type="number"
                value={form.taxRate}
                onChange={(e) => setForm({ ...form, taxRate: e.target.value })}
                className="w-14 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-1.5 py-0.5 text-xs text-[var(--text-primary)]"
              />
            </span>
            <span>{form.currency} {tax.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm font-bold text-[var(--text-primary)] pt-1 border-t border-[var(--border-subtle)]">
            <span>Total:</span>
            <span className="text-emerald-400">{form.currency} {total.toLocaleString()}</span>
          </div>
        </div>

        <div>
          <label className="text-xs font-medium text-[var(--text-secondary)]">Payment Terms / Bank Notes</label>
          <textarea
            rows={2}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3 text-sm text-[var(--text-primary)] placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
          />
        </div>

        {(error || serverError) && <p className="text-xs text-rose-400">{error || serverError}</p>}

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={pending}>
            {pending ? "Creating…" : "Issue Invoice"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function PaymentModal({ open, invoice, onClose, onSave, pending, serverError = "" }) {
  const [form, setForm] = useState(blankPayment);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open || !invoice) return;
    setForm({
      ...blankPayment,
      invoiceId: invoice.id,
      amount: invoice.balanceAmount ?? invoice.totalAmount,
    });
    setError("");
  }, [open, invoice]);

  return (
    <Modal open={open} onClose={onClose} title={`Record Payment for ${invoice?.invoiceNumber}`}>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          const amt = Number(form.amount);
          if (!amt || amt <= 0) return setError("Enter a valid payment amount");
          if (amt > Number(invoice?.balanceAmount)) {
            return setError(`Amount cannot exceed outstanding balance (${invoice?.currency} ${invoice?.balanceAmount})`);
          }
          onSave({
            ...form,
            amount: amt,
            transactionReference: form.transactionReference.trim() || null,
            notes: form.notes.trim() || null,
          });
        }}
      >
        <div className="rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] p-3 text-xs space-y-1">
          <div className="flex justify-between text-[var(--text-secondary)]">
            <span>Client:</span>
            <span className="font-semibold text-[var(--text-primary)]">{invoice?.clientDisplayName}</span>
          </div>
          <div className="flex justify-between text-[var(--text-secondary)]">
            <span>Outstanding Due:</span>
            <span className="font-bold text-amber-700">
              {invoice?.currency} {Number(invoice?.balanceAmount).toLocaleString()}
            </span>
          </div>
        </div>

        <Input
          label="Payment Amount *"
          type="number"
          step="0.01"
          value={form.amount}
          onChange={(e) => setForm({ ...form, amount: e.target.value })}
        />

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Payment Date *"
            type="date"
            value={form.paymentDate}
            onChange={(e) => setForm({ ...form, paymentDate: e.target.value })}
          />
          <div>
            <label className="text-xs font-medium text-[var(--text-secondary)]">Method *</label>
            <select
              value={form.paymentMethod}
              onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-amber-500"
            >
              <option value="BANK_TRANSFER" className="bg-[#0b0d19]">Bank Transfer / NEFT</option>
              <option value="UPI" className="bg-[#0b0d19]">UPI</option>
              <option value="STRIPE" className="bg-[#0b0d19]">Stripe</option>
              <option value="RAZORPAY" className="bg-[#0b0d19]">Razorpay</option>
              <option value="CASH" className="bg-[#0b0d19]">Cash</option>
              <option value="OTHER" className="bg-[#0b0d19]">Other</option>
            </select>
          </div>
        </div>

        <Input
          label="Transaction Reference / UTR Number"
          value={form.transactionReference}
          onChange={(e) => setForm({ ...form, transactionReference: e.target.value })}
          placeholder="e.g. UTR1234567890"
        />

        <div>
          <label className="text-xs font-medium text-[var(--text-secondary)]">Notes (Optional)</label>
          <textarea
            rows={2}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3 text-sm text-[var(--text-primary)] placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
            placeholder="Receipt or confirmation notes..."
          />
        </div>

        {(error || serverError) && <p className="text-xs text-rose-400">{error || serverError}</p>}

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={pending}>
            {pending ? "Saving…" : "Save Payment"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function ExpenseEditorModal({ open, categories, clients, projects: _projects, mediaFiles, onClose, onSave, pending, serverError = "" }) {
  const [form, setForm] = useState(blankExpense);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setForm({
      ...blankExpense,
      categoryId: categories[0]?.id || "",
    });
    setError("");
  }, [open, categories]);

  return (
    <Modal open={open} onClose={onClose} title="Record Business Expense">
      <form
        className="max-h-[80vh] overflow-y-auto space-y-4 pr-1"
        onSubmit={(e) => {
          e.preventDefault();
          if (!form.title.trim()) return setError("Title is required");
          if (!form.payeeVendor.trim()) return setError("Payee / Vendor is required");
          if (!form.categoryId) return setError("Please select an expense category");
          if (!Number(form.amount) || Number(form.amount) <= 0) return setError("Enter a valid expense amount");

          onSave({
            ...form,
            title: form.title.trim(),
            payeeVendor: form.payeeVendor.trim(),
            amount: Number(form.amount),
            taxAmount: Number(form.taxAmount) || 0,
            clientId: form.clientId || null,
            projectId: form.projectId || null,
            receiptMediaId: form.receiptMediaId || null,
            notes: form.notes.trim() || null,
          });
        }}
      >
        <Input
          label="Expense Title *"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          placeholder="e.g. JetBrains All Products Pack License"
        />

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Payee / Vendor *"
            value={form.payeeVendor}
            onChange={(e) => setForm({ ...form, payeeVendor: e.target.value })}
            placeholder="e.g. JetBrains s.r.o."
          />
          <div>
            <label className="text-xs font-medium text-[var(--text-secondary)]">Category *</label>
            <select
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-amber-500"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id} className="bg-[#0b0d19]">
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <Input
            label="Amount *"
            type="number"
            step="0.01"
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
            placeholder="0.00"
          />
          <Input
            label="Tax / GST Component"
            type="number"
            step="0.01"
            value={form.taxAmount}
            onChange={(e) => setForm({ ...form, taxAmount: e.target.value })}
            placeholder="0.00"
          />
          <div>
            <label className="text-xs font-medium text-[var(--text-secondary)]">Currency</label>
            <select
              value={form.currency}
              onChange={(e) => setForm({ ...form, currency: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-amber-500"
            >
              <option value="INR" className="bg-[#0b0d19]">INR (₹)</option>
              <option value="USD" className="bg-[#0b0d19]">USD ($)</option>
            </select>
          </div>
        </div>

        <Input
          label="Expense Date *"
          type="date"
          value={form.expenseDate}
          onChange={(e) => setForm({ ...form, expenseDate: e.target.value })}
        />

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-medium text-[var(--text-secondary)]">Client (If Billable)</label>
            <select
              value={form.clientId}
              onChange={(e) => setForm({ ...form, clientId: e.target.value, projectId: "" })}
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-amber-500"
            >
              <option value="" className="bg-[#0b0d19]">General / Overhead</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id} className="bg-[#0b0d19]">
                  {c.displayName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-medium text-[var(--text-secondary)]">Receipt Attachment</label>
            <select
              value={form.receiptMediaId}
              onChange={(e) => setForm({ ...form, receiptMediaId: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-amber-500"
            >
              <option value="" className="bg-[#0b0d19]">No Receipt Attached</option>
              {mediaFiles.map((m) => (
                <option key={m.id} value={m.id} className="bg-[#0b0d19]">
                  {m.originalFilename || m.id}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="text-xs font-medium text-[var(--text-secondary)]">Notes (Optional)</label>
          <textarea
            rows={2}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3 text-sm text-[var(--text-primary)] placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
          />
        </div>

        {(error || serverError) && <p className="text-xs text-rose-400">{error || serverError}</p>}

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={pending}>
            {pending ? "Saving…" : "Save Expense"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function CategoryModal({ open, onClose, onSave, pending, serverError = "" }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  return (
    <Modal open={open} onClose={onClose} title="Add Expense Category">
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim()) return setError("Category name is required");
          onSave({ name: name.trim(), description: description.trim() || null, active: true });
        }}
      >
        <Input
          label="Category Name *"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Subcontractors"
        />
        <Input
          label="Description (Optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Short category description..."
        />
        {(error || serverError) && <p className="text-xs text-rose-400">{error || serverError}</p>}
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={pending}>
            {pending ? "Creating…" : "Create Category"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

