"use client"

import { useMemo, useState, type FormEvent } from "react"
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  FileDown,
  Mail,
  Pencil,
  Phone,
  Plus,
  Printer,
  Search,
  Trash2,
  User,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxInputGroup,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
} from "@/components/ui/combobox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Textarea } from "@/components/ui/textarea"
import { FormattedNumberInput } from "@/components/formatted-number-input"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { toast } from "@/components/ui/toast"
import {
  SUPPLIER_CREDIT_TYPES,
  SUPPLIER_CURRENCIES,
  type Supplier,
} from "@/lib/suppliers"

const PAGE_SIZE = 12
const paymentTermsOptions = [
  "Due on receipt",
  "Net 15",
  "Net 30",
  "Net 45",
  "Net 60",
  "Net 90",
] as const

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })
const moneyFor = (code: string) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: code || "USD" })

const emptyForm = {
  name: "",
  code: "",
  contactName: "",
  typeOfCredit: "",
  corporate: false,
  currency: "PKR",
  ntnNo: "",
  srbGstNo: "",
  account: "",
  email: "",
  phone: "",
  phone2: "",
  fax: "",
  address: "",
  postalCode: "",
  creditLimit: "",
  creditDays: "",
  class: "",
  tax: "",
  isActive: true,
  excludeFromLedger: false,
  alsoShowAsCustomer: false,
  paymentTerms: "",
  balance: "",
  notes: "",
}

type SupplierForm = typeof emptyForm

export function SupplierList({
  initialSuppliers,
  accountOptions = [],
  canWrite = true,
}: {
  initialSuppliers: Supplier[]
  accountOptions?: string[]
  canWrite?: boolean
}) {
  const [suppliers, setSuppliers] = useState(initialSuppliers)
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [editing, setEditing] = useState<Supplier | null>(null)
  const [form, setForm] = useState<SupplierForm>(emptyForm)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<Supplier | null>(null)
  const [deleteBusy, setDeleteBusy] = useState(false)
  const [statusFilter, setStatusFilter] = useState<"all" | "unpaid" | "paid">("all")

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return suppliers.filter((s) => {
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "unpaid" ? s.balance > 0 : s.balance <= 0)
      if (!matchesStatus) return false
      if (!q) return true
      return [
        s.name,
        s.code,
        s.contactName,
        s.email,
        s.phone,
        s.paymentTerms,
        s.ntnNo,
        s.srbGstNo,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(q)
    })
  }, [suppliers, search, statusFilter])

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, pageCount)
  const visible = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
  const firstVisible = filtered.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1
  const lastVisible = Math.min(currentPage * PAGE_SIZE, filtered.length)

  const totalBalance = useMemo(
    () => suppliers.reduce((sum, s) => sum + s.balance, 0),
    [suppliers]
  )
  const unpaidCount = useMemo(
    () => suppliers.filter((s) => s.balance > 0).length,
    [suppliers]
  )
  const paidCount = suppliers.length - unpaidCount

  const summaryCards = [
    { label: "Unbilled · Last 365 days", amount: 0, count: 0 },
    { label: "Unpaid · Last 365 days", amount: totalBalance, count: unpaidCount },
    { label: "Overdue", amount: 0, count: 0 },
    { label: "Open bills", amount: 0, count: 0 },
    { label: "Paid", amount: 0, count: paidCount },
    { label: "Paid · Last 30 days", amount: 0, count: 0 },
  ]

  function openCreate() {
    setEditing(null)
    setForm(emptyForm)
    setFormError(null)
    setSheetOpen(true)
  }

  function openEdit(supplier: Supplier) {
    setEditing(supplier)
    setForm({
      name: supplier.name,
      code: supplier.code ?? "",
      contactName: supplier.contactName ?? "",
      typeOfCredit: supplier.typeOfCredit ?? "",
      corporate: supplier.corporate,
      currency: supplier.currency || "PKR",
      ntnNo: supplier.ntnNo ?? "",
      srbGstNo: supplier.srbGstNo ?? "",
      account: supplier.account ?? "",
      email: supplier.email ?? "",
      phone: supplier.phone ?? "",
      phone2: supplier.phone2 ?? "",
      fax: supplier.fax ?? "",
      address: supplier.address ?? "",
      postalCode: supplier.postalCode ?? "",
      creditLimit: supplier.creditLimit ? String(supplier.creditLimit) : "",
      creditDays: supplier.creditDays ? String(supplier.creditDays) : "",
      class: supplier.class ?? "",
      tax: supplier.tax ?? "",
      isActive: supplier.isActive,
      excludeFromLedger: supplier.excludeFromLedger,
      alsoShowAsCustomer: supplier.alsoShowAsCustomer,
      paymentTerms: supplier.paymentTerms ?? "",
      balance: supplier.balance ? String(supplier.balance) : "",
      notes: supplier.notes ?? "",
    })
    setFormError(null)
    setSheetOpen(true)
  }

  function setField<K extends keyof SupplierForm>(
    key: K,
    value: SupplierForm[K]
  ) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  async function saveSupplier(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const name = form.name.trim()
    if (!name || saving) return

    setSaving(true)
    setFormError(null)
    const payload = {
      ...form,
      name,
      creditLimit: Number(form.creditLimit) || 0,
      creditDays: Math.max(0, Math.trunc(Number(form.creditDays) || 0)),
      balance: Number(form.balance) || 0,
    }
    const res = await fetch(
      editing ? `/api/suppliers/${editing.id}` : "/api/suppliers",
      {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    )
    const data = await res.json().catch(() => null)
    setSaving(false)

    if (!res.ok) {
      setFormError(data?.error ?? "Could not save supplier")
      return
    }

    const saved = data.supplier as Supplier
    setSuppliers((current) =>
      editing
        ? current.map((s) => (s.id === saved.id ? saved : s))
        : [...current, saved].sort((a, b) => a.name.localeCompare(b.name))
    )
    setSheetOpen(false)
    toast.add({
      title: editing ? "Supplier updated" : "Supplier added",
      description: saved.name,
      type: "success",
    })
  }

  async function confirmDelete() {
    if (!deleting || deleteBusy) return
    setDeleteBusy(true)
    const res = await fetch(`/api/suppliers/${deleting.id}`, { method: "DELETE" })
    setDeleteBusy(false)
    if (!res.ok) {
      toast.add({ title: "Could not delete supplier", type: "error" })
      return
    }
    setSuppliers((current) => current.filter((s) => s.id !== deleting.id))
    setDeleting(null)
    toast.add({ title: "Supplier deleted", description: deleting.name, type: "success" })
  }

  function exportCsv() {
    const escapeCell = (value: string | number | null | undefined) => {
      const text = value == null ? "" : String(value)
      return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
    }
    const header = [
      "Supplier name",
      "Code",
      "Contact name",
      "Type of credit",
      "Currency",
      "NTN No",
      "SRB (GST) No",
      "Account",
      "Email",
      "Phone",
      "Phone 2",
      "Fax",
      "Address",
      "Postal code",
      "Credit limit",
      "Credit days",
      "Class",
      "Tax",
      "Payment terms",
      "Balance",
      "Notes",
      "Corporate",
      "Is active",
      "Exclude from party ledger",
      "Also show as customer",
    ]
    const lines = filtered.map((s) => [
      s.name,
      s.code,
      s.contactName,
      s.typeOfCredit,
      s.currency,
      s.ntnNo,
      s.srbGstNo,
      s.account,
      s.email,
      s.phone,
      s.phone2,
      s.fax,
      s.address,
      s.postalCode,
      s.creditLimit,
      s.creditDays,
      s.class,
      s.tax,
      s.paymentTerms,
      s.balance,
      s.notes,
      s.corporate ? "Yes" : "No",
      s.isActive ? "Yes" : "No",
      s.excludeFromLedger ? "Yes" : "No",
      s.alsoShowAsCustomer ? "Yes" : "No",
    ])
    const csv = [header, ...lines]
      .map((row) => row.map(escapeCell).join(","))
      .join("\r\n")
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = "supplier-list.csv"
    link.click()
    URL.revokeObjectURL(url)
    toast.add({
      title: "Exported",
      description: `${filtered.length} suppliers saved to CSV.`,
      type: "success",
    })
  }

  return (
    <div className="min-h-full bg-background text-foreground">
      <main className="flex w-full flex-col gap-6 px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <h1 className="text-[clamp(1.75rem,3vw,2.2rem)] font-semibold tracking-[-0.04em]">
              Supplier List
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">
              Review suppliers, contacts, payment terms, and outstanding
              balances in one place.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => window.print()}
                    aria-label="Print supplier list"
                    className="size-10 rounded-lg"
                  />
                }
              >
                <Printer aria-hidden="true" className="size-4" />
              </TooltipTrigger>
              <TooltipContent>Print</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={exportCsv}
                    aria-label="Export supplier list as CSV"
                    className="size-10 rounded-lg"
                  />
                }
              >
                <FileDown aria-hidden="true" className="size-4" />
              </TooltipTrigger>
              <TooltipContent>Export CSV</TooltipContent>
            </Tooltip>
            {canWrite && (
              <Button
                type="button"
                onClick={openCreate}
                className="h-10 gap-2 rounded-lg px-4"
              >
                <Plus data-icon="inline-start" />
                New supplier
              </Button>
            )}
          </div>
        </div>

        <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
          <SheetContent side="right" className="w-full gap-0 overflow-x-hidden p-0 sm:max-w-2xl!">
            <SheetHeader className="border-b border-border">
              <SheetTitle>{editing ? "Edit supplier" : "New supplier"}</SheetTitle>
              <SheetDescription>
                Saved to your supplier list.
              </SheetDescription>
            </SheetHeader>
            <form onSubmit={saveSupplier} className="flex min-h-0 flex-1 flex-col">
              <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-6 pb-6 pt-5">
                <FieldGroup className="grid content-start gap-4 sm:grid-cols-2">
                  <Field className="sm:col-span-2">
                    <FieldLabel htmlFor="supplier-name">
                      Supplier <span className="text-destructive">*</span>
                    </FieldLabel>
                    <Input
                      id="supplier-name"
                      value={form.name}
                      onChange={(e) => setField("name", e.target.value)}
                      placeholder="e.g. Acme Supplies Ltd"
                      required
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="supplier-credit-type">
                      Type of credit
                    </FieldLabel>
                    <Combobox
                      items={[...SUPPLIER_CREDIT_TYPES]}
                      value={form.typeOfCredit}
                      onValueChange={(value) => setField("typeOfCredit", value ?? "")}
                    >
                      <ComboboxInputGroup>
                        <ComboboxInput
                          id="supplier-credit-type"
                          placeholder="Select type"
                        />
                        <ComboboxTrigger aria-label="Type of credit options" />
                      </ComboboxInputGroup>
                      <ComboboxContent>
                        <ComboboxList>
                          {(type: string) => (
                            <ComboboxItem key={type} value={type}>
                              {type}
                            </ComboboxItem>
                          )}
                        </ComboboxList>
                      </ComboboxContent>
                    </Combobox>
                  </Field>
                  <div className="flex items-end pb-1">
                    <label className="flex items-center gap-2.5 text-sm text-foreground">
                      <Checkbox
                        checked={form.corporate}
                        onCheckedChange={(checked) =>
                          setField("corporate", checked === true)
                        }
                      />
                      Corporate
                    </label>
                  </div>
                  <Field>
                    <FieldLabel htmlFor="supplier-code">Code</FieldLabel>
                    <Input
                      id="supplier-code"
                      value={form.code}
                      onChange={(e) => setField("code", e.target.value)}
                      placeholder="Optional"
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="supplier-contact">Name</FieldLabel>
                    <Input
                      id="supplier-contact"
                      value={form.contactName}
                      onChange={(e) => setField("contactName", e.target.value)}
                      placeholder="Contact person"
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="supplier-currency">Currency</FieldLabel>
                    <Combobox
                      items={[...SUPPLIER_CURRENCIES]}
                      value={form.currency}
                      onValueChange={(value) =>
                        setField("currency", value ?? "PKR")
                      }
                    >
                      <ComboboxInputGroup>
                        <ComboboxInput
                          id="supplier-currency"
                          placeholder="Select currency"
                        />
                        <ComboboxTrigger aria-label="Currency options" />
                      </ComboboxInputGroup>
                      <ComboboxContent>
                        <ComboboxList>
                          {(cur: string) => (
                            <ComboboxItem key={cur} value={cur}>
                              {cur}
                            </ComboboxItem>
                          )}
                        </ComboboxList>
                      </ComboboxContent>
                    </Combobox>
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="supplier-ntn">NTN No</FieldLabel>
                    <Input
                      id="supplier-ntn"
                      value={form.ntnNo}
                      onChange={(e) => setField("ntnNo", e.target.value)}
                      placeholder="Optional"
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="supplier-gst">SRB (GST) No</FieldLabel>
                    <Input
                      id="supplier-gst"
                      value={form.srbGstNo}
                      onChange={(e) => setField("srbGstNo", e.target.value)}
                      placeholder="Optional"
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="supplier-account">Account</FieldLabel>
                    <Combobox
                      items={accountOptions}
                      value={form.account}
                      onValueChange={(value) => setField("account", value ?? "")}
                    >
                      <ComboboxInputGroup>
                        <ComboboxInput
                          id="supplier-account"
                          placeholder="Select account"
                        />
                        <ComboboxTrigger aria-label="Account options" />
                      </ComboboxInputGroup>
                      <ComboboxContent>
                        <ComboboxList>
                          {(name: string) => (
                            <ComboboxItem key={name} value={name}>
                              {name}
                            </ComboboxItem>
                          )}
                        </ComboboxList>
                      </ComboboxContent>
                    </Combobox>
                  </Field>
                  <Field className="sm:col-span-2">
                    <FieldLabel htmlFor="supplier-address">Address</FieldLabel>
                    <Input
                      id="supplier-address"
                      value={form.address}
                      onChange={(e) => setField("address", e.target.value)}
                      placeholder="Optional"
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="supplier-postal">Postal Code</FieldLabel>
                    <Input
                      id="supplier-postal"
                      value={form.postalCode}
                      onChange={(e) => setField("postalCode", e.target.value)}
                      placeholder="Optional"
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="supplier-phone">Phone Number</FieldLabel>
                    <Input
                      id="supplier-phone"
                      value={form.phone}
                      onChange={(e) => setField("phone", e.target.value)}
                      placeholder="Optional"
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="supplier-phone2">Phone Number 2</FieldLabel>
                    <Input
                      id="supplier-phone2"
                      value={form.phone2}
                      onChange={(e) => setField("phone2", e.target.value)}
                      placeholder="Optional"
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="supplier-fax">Fax Number</FieldLabel>
                    <Input
                      id="supplier-fax"
                      value={form.fax}
                      onChange={(e) => setField("fax", e.target.value)}
                      placeholder="Optional"
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="supplier-email">Email</FieldLabel>
                    <Input
                      id="supplier-email"
                      type="email"
                      value={form.email}
                      onChange={(e) => setField("email", e.target.value)}
                      placeholder="Optional"
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="supplier-limit">Credit Limit</FieldLabel>
                    <FormattedNumberInput
                      id="supplier-limit"
                      value={form.creditLimit}
                      onValueChange={(value) => setField("creditLimit", value)}
                      placeholder="0.00"
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="supplier-days">Credit Days</FieldLabel>
                    <Input
                      id="supplier-days"
                      type="number"
                      min={0}
                      value={form.creditDays}
                      onChange={(e) => setField("creditDays", e.target.value)}
                      placeholder="0"
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="supplier-class">Class</FieldLabel>
                    <Input
                      id="supplier-class"
                      value={form.class}
                      onChange={(e) => setField("class", e.target.value)}
                      placeholder="Optional"
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="supplier-tax">Tax</FieldLabel>
                    <Input
                      id="supplier-tax"
                      value={form.tax}
                      onChange={(e) => setField("tax", e.target.value)}
                      placeholder="Optional"
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="supplier-terms">Payment terms</FieldLabel>
                    <Combobox
                      items={[...paymentTermsOptions]}
                      value={form.paymentTerms}
                      onValueChange={(value) => setField("paymentTerms", value ?? "")}
                    >
                      <ComboboxInputGroup>
                        <ComboboxInput
                          id="supplier-terms"
                          placeholder="Select terms"
                        />
                        <ComboboxTrigger aria-label="Payment terms options" />
                      </ComboboxInputGroup>
                      <ComboboxContent>
                        <ComboboxList>
                          {(terms: string) => (
                            <ComboboxItem key={terms} value={terms}>
                              {terms}
                            </ComboboxItem>
                          )}
                        </ComboboxList>
                      </ComboboxContent>
                    </Combobox>
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="supplier-balance">Balance</FieldLabel>
                    <FormattedNumberInput
                      id="supplier-balance"
                      value={form.balance}
                      onValueChange={(value) => setField("balance", value)}
                      placeholder="0.00"
                    />
                  </Field>
                  <Field className="sm:col-span-2">
                    <FieldLabel htmlFor="supplier-notes">Notes</FieldLabel>
                    <Textarea
                      id="supplier-notes"
                      value={form.notes}
                      onChange={(e) => setField("notes", e.target.value)}
                      placeholder="Optional"
                      className="min-h-20"
                    />
                  </Field>
                  <div className="flex flex-col gap-2.5 sm:col-span-2 sm:flex-row sm:gap-6">
                    <label className="flex items-center gap-2.5 text-sm text-foreground">
                      <Checkbox
                        checked={form.isActive}
                        onCheckedChange={(checked) =>
                          setField("isActive", checked === true)
                        }
                      />
                      Is Active?
                    </label>
                    <label className="flex items-center gap-2.5 text-sm text-foreground">
                      <Checkbox
                        checked={form.excludeFromLedger}
                        onCheckedChange={(checked) =>
                          setField("excludeFromLedger", checked === true)
                        }
                      />
                      Exclude from party ledger
                    </label>
                    <label className="flex items-center gap-2.5 text-sm text-foreground">
                      <Checkbox
                        checked={form.alsoShowAsCustomer}
                        onCheckedChange={(checked) =>
                          setField("alsoShowAsCustomer", checked === true)
                        }
                      />
                      Also show as Customer
                    </label>
                  </div>
                </FieldGroup>
              </div>
              <div className="flex items-center justify-end gap-2 border-t border-border px-6 py-4">
                {formError && (
                  <p className="mr-auto text-xs text-destructive">{formError}</p>
                )}
                <SheetClose render={<Button type="button" variant="outline" />}>
                  Cancel
                </SheetClose>
                <Button type="submit" className="px-4" disabled={saving}>
                  {saving ? "Saving…" : editing ? "Save changes" : "Add supplier"}
                </Button>
              </div>
            </form>
          </SheetContent>
        </Sheet>

        <section
          aria-label="Supplier summary"
          className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6"
        >
          {summaryCards.map((card, index) => {
            const filter =
              index === 1 ? "unpaid" : index === 4 ? "paid" : null
            const active = filter !== null && statusFilter === filter
            return (
              <button
                key={card.label}
                type="button"
                disabled={filter === null}
                onClick={() => filter && setStatusFilter(filter)}
                className={`rounded-xl border p-4 text-left transition-colors ${
                  active
                    ? "border-primary bg-primary/5"
                    : filter
                      ? "border-border bg-card hover:border-foreground/20"
                      : "border-border bg-card"
                }`}
              >
                <p className="text-xs text-muted-foreground">{card.label}</p>
                <p className="mt-1.5 text-lg font-semibold tabular-nums text-foreground">
                  {currency.format(card.amount)}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {card.count} {card.count === 1 ? "supplier" : "suppliers"}
                </p>
              </button>
            )
          })}
        </section>

        <section
          aria-label="Supplier list"
          className="rounded-xl border border-border bg-card"
        >
          <div className="flex gap-1 border-b border-border px-4 pt-3">
            {(
              [
                ["all", "Vendors"],
                ["unpaid", "Unpaid"],
                ["paid", "Paid"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => {
                  setStatusFilter(value)
                  setPage(1)
                }}
                className={`rounded-t-lg px-3 py-2 text-sm font-medium transition-colors ${
                  statusFilter === value
                    ? "border-b-2 border-primary text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="flex flex-col gap-4 border-b border-border p-4 lg:flex-row lg:items-center">
            <div className="relative w-full lg:max-w-85">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  setPage(1)
                }}
                placeholder="Search suppliers..."
                aria-label="Search suppliers"
                className="h-9 pl-9"
              />
            </div>
            <div className="flex items-center gap-3 text-xs text-muted-foreground lg:ml-auto">
              <span aria-live="polite">
                {firstVisible}–{lastVisible} of {filtered.length}
              </span>
              <span className="text-muted-foreground/80">
                Total balance {currency.format(totalBalance)}
              </span>
              <div className="flex items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Previous page"
                  disabled={currentPage <= 1}
                  onClick={() => setPage((v) => Math.max(1, v - 1))}
                >
                  <ChevronLeft aria-hidden="true" />
                </Button>
                <span className="min-w-12 text-center text-foreground">
                  {currentPage} / {pageCount}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Next page"
                  disabled={currentPage >= pageCount}
                  onClick={() => setPage((v) => Math.min(pageCount, v + 1))}
                >
                  <ChevronRight aria-hidden="true" />
                </Button>
              </div>
            </div>
          </div>

          {visible.length === 0 ? (
            <div className="px-4 py-14 text-center text-sm text-muted-foreground">
              {suppliers.length === 0
                ? "No suppliers yet. Add your first supplier to get started."
                : "No suppliers match your search."}
            </div>
          ) : (
            <ul className="grid gap-4 p-4 sm:grid-cols-2 xl:grid-cols-3">
              {visible.map((supplier) => (
                <li
                  key={supplier.id}
                  className="group flex flex-col rounded-xl border border-border bg-background p-4 transition-colors hover:border-foreground/20"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                        <Building2 aria-hidden="true" className="size-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="flex items-center gap-2 truncate text-sm font-semibold text-foreground">
                          {supplier.name}
                          {!supplier.isActive && (
                            <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                              Inactive
                            </span>
                          )}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {[supplier.code, supplier.paymentTerms]
                            .filter(Boolean)
                            .join(" · ") || supplier.currency}
                        </p>
                      </div>
                    </div>
                    <p className="shrink-0 text-sm font-semibold tabular-nums text-foreground">
                      {moneyFor(supplier.currency).format(supplier.balance)}
                    </p>
                  </div>

                  <dl className="mt-4 flex flex-col gap-2 text-xs text-muted-foreground">
                    {supplier.contactName && (
                      <div className="flex items-center gap-2">
                        <User aria-hidden="true" className="size-3.5 shrink-0" />
                        <span className="truncate">{supplier.contactName}</span>
                      </div>
                    )}
                    {supplier.email && (
                      <div className="flex items-center gap-2">
                        <Mail aria-hidden="true" className="size-3.5 shrink-0" />
                        <span className="truncate">{supplier.email}</span>
                      </div>
                    )}
                    {supplier.phone && (
                      <div className="flex items-center gap-2">
                        <Phone aria-hidden="true" className="size-3.5 shrink-0" />
                        <span className="truncate">{supplier.phone}</span>
                      </div>
                    )}
                    {(supplier.ntnNo || supplier.srbGstNo) && (
                      <p className="truncate">
                        {[supplier.ntnNo && `NTN ${supplier.ntnNo}`, supplier.srbGstNo && `GST ${supplier.srbGstNo}`]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    )}
                    {supplier.notes && (
                      <p className="line-clamp-2 text-muted-foreground/80">
                        {supplier.notes}
                      </p>
                    )}
                  </dl>

                  {canWrite && (
                    <div className="mt-4 flex items-center justify-end gap-1 border-t border-border/60 pt-3">
                      <button
                        type="button"
                        onClick={() => openEdit(supplier)}
                        aria-label={`Edit ${supplier.name}`}
                        className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                      >
                        <Pencil aria-hidden="true" className="size-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleting(supplier)}
                        aria-label={`Delete ${supplier.name}`}
                        className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium text-destructive transition-colors hover:bg-destructive/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                      >
                        <Trash2 aria-hidden="true" className="size-3.5" />
                        Delete
                      </button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}

          <div className="flex flex-col gap-3 border-t border-border px-4 py-3.5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <p>
              Showing {firstVisible}–{lastVisible} of {filtered.length} suppliers
            </p>
            <div className="flex items-center gap-1 self-end sm:self-auto">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={currentPage <= 1}
                onClick={() => setPage((v) => Math.max(1, v - 1))}
              >
                <ChevronLeft data-icon="inline-start" /> Previous
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={currentPage >= pageCount}
                onClick={() => setPage((v) => Math.min(pageCount, v + 1))}
              >
                Next <ChevronRight data-icon="inline-end" />
              </Button>
            </div>
          </div>
        </section>
      </main>

      <Dialog open={deleting !== null} onOpenChange={(open) => !open && setDeleting(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete supplier</DialogTitle>
            <DialogDescription>
              This will permanently remove {deleting?.name} from your supplier
              list. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleting(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => void confirmDelete()}
              disabled={deleteBusy}
            >
              {deleteBusy ? "Deleting…" : "Delete"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
