"use client"

import { useMemo, useState, type FormEvent } from "react"
import {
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
  Users,
  X,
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
  CUSTOMER_LANGUAGES,
  CUSTOMER_PAYMENT_METHODS,
  CUSTOMER_TITLES,
  type CustomField,
  type Customer,
} from "@/lib/customers"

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

const emptyForm = {
  name: "",
  title: "",
  firstName: "",
  middleName: "",
  lastName: "",
  suffix: "",
  companyName: "",
  printName: "",
  isSubCustomer: false,
  parentCustomer: "",
  contactName: "",
  email: "",
  ccEmail: "",
  bccEmail: "",
  phone: "",
  mobile: "",
  fax: "",
  otherContact: "",
  website: "",
  address: "",
  address2: "",
  city: "",
  state: "",
  zip: "",
  country: "",
  sameAsBilling: true,
  shipAddress1: "",
  shipAddress2: "",
  shipCity: "",
  shipState: "",
  shipZip: "",
  shipCountry: "",
  notes: "",
  paymentMethod: "",
  paymentTerms: "",
  language: "",
  creditLimit: "",
  customerType: "",
  salesTax: "",
  exemptionDetails: "",
  openingBalance: "",
  balanceAsOf: "",
  balance: "",
  taxId: "",
}

type CustomerForm = typeof emptyForm

const SECTIONS = [
  "Name and contact",
  "Addresses",
  "Notes and attachments",
  "Payments",
  "Additional info",
  "Custom fields",
] as const

function SectionHeading({ children }: { children: string }) {
  return (
    <p className="col-span-full border-b border-border/60 pb-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
      {children}
    </p>
  )
}

export function CustomerList({
  initialCustomers,
  canWrite = true,
}: {
  initialCustomers: Customer[]
  canWrite?: boolean
}) {
  const [customers, setCustomers] = useState(initialCustomers)
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [editing, setEditing] = useState<Customer | null>(null)
  const [form, setForm] = useState<CustomerForm>(emptyForm)
  const [customFields, setCustomFields] = useState<CustomField[]>([])
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<Customer | null>(null)
  const [deleteBusy, setDeleteBusy] = useState(false)
  const [statusFilter, setStatusFilter] = useState<"all" | "unpaid" | "paid">("all")

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return customers.filter((c) => {
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "unpaid" ? c.balance > 0 : c.balance <= 0)
      if (!matchesStatus) return false
      if (!q) return true
      return [
        c.name,
        c.companyName,
        c.firstName,
        c.lastName,
        c.contactName,
        c.email,
        c.phone,
        c.mobile,
        c.paymentTerms,
        c.taxId,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(q)
    })
  }, [customers, search, statusFilter])

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, pageCount)
  const visible = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
  const firstVisible = filtered.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1
  const lastVisible = Math.min(currentPage * PAGE_SIZE, filtered.length)

  const totalBalance = useMemo(
    () => customers.reduce((sum, c) => sum + c.balance, 0),
    [customers]
  )
  const unpaidCount = useMemo(
    () => customers.filter((c) => c.balance > 0).length,
    [customers]
  )
  const paidCount = customers.length - unpaidCount

  const summaryCards = [
    { label: "Uninvoiced · Last 365 days", amount: 0, count: 0 },
    { label: "Unpaid · Last 365 days", amount: totalBalance, count: unpaidCount },
    { label: "Overdue", amount: 0, count: 0 },
    { label: "Open invoices", amount: 0, count: 0 },
    { label: "Paid", amount: 0, count: paidCount },
    { label: "Paid · Last 30 days", amount: 0, count: 0 },
  ]

  const parentOptions = useMemo(
    () =>
      customers
        .filter((c) => c.id !== editing?.id)
        .map((c) => c.name)
        .sort((a, b) => a.localeCompare(b)),
    [customers, editing]
  )

  function openCreate() {
    setEditing(null)
    setForm(emptyForm)
    setCustomFields([])
    setFormError(null)
    setSheetOpen(true)
  }

  function openEdit(customer: Customer) {
    setEditing(customer)
    setForm({
      name: customer.name,
      title: customer.title ?? "",
      firstName: customer.firstName ?? "",
      middleName: customer.middleName ?? "",
      lastName: customer.lastName ?? "",
      suffix: customer.suffix ?? "",
      companyName: customer.companyName ?? "",
      printName: customer.printName ?? "",
      isSubCustomer: customer.isSubCustomer,
      parentCustomer: customer.parentCustomer ?? "",
      contactName: customer.contactName ?? "",
      email: customer.email ?? "",
      ccEmail: customer.ccEmail ?? "",
      bccEmail: customer.bccEmail ?? "",
      phone: customer.phone ?? "",
      mobile: customer.mobile ?? "",
      fax: customer.fax ?? "",
      otherContact: customer.otherContact ?? "",
      website: customer.website ?? "",
      address: customer.address ?? "",
      address2: customer.address2 ?? "",
      city: customer.city ?? "",
      state: customer.state ?? "",
      zip: customer.zip ?? "",
      country: customer.country ?? "",
      sameAsBilling: customer.sameAsBilling,
      shipAddress1: customer.shipAddress1 ?? "",
      shipAddress2: customer.shipAddress2 ?? "",
      shipCity: customer.shipCity ?? "",
      shipState: customer.shipState ?? "",
      shipZip: customer.shipZip ?? "",
      shipCountry: customer.shipCountry ?? "",
      notes: customer.notes ?? "",
      paymentMethod: customer.paymentMethod ?? "",
      paymentTerms: customer.paymentTerms ?? "",
      language: customer.language ?? "",
      creditLimit: customer.creditLimit ? String(customer.creditLimit) : "",
      customerType: customer.customerType ?? "",
      salesTax: customer.salesTax ?? "",
      exemptionDetails: customer.exemptionDetails ?? "",
      openingBalance: customer.openingBalance
        ? String(customer.openingBalance)
        : "",
      balanceAsOf: customer.balanceAsOf ?? "",
      balance: customer.balance ? String(customer.balance) : "",
      taxId: customer.taxId ?? "",
    })
    setCustomFields(customer.customFields)
    setFormError(null)
    setSheetOpen(true)
  }

  function setField<K extends keyof CustomerForm>(key: K, value: CustomerForm[K]) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  function setCustomField(index: number, key: keyof CustomField, value: string) {
    setCustomFields((fields) =>
      fields.map((f, i) => (i === index ? { ...f, [key]: value } : f))
    )
  }

  async function saveCustomer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const name = form.name.trim()
    if (!name || saving) return

    setSaving(true)
    setFormError(null)
    const payload = {
      ...form,
      name,
      creditLimit: Number(form.creditLimit) || 0,
      openingBalance: Number(form.openingBalance) || 0,
      balance: Number(form.balance) || 0,
      customFields: customFields.filter((f) => f.name.trim() || f.value.trim()),
    }
    const res = await fetch(
      editing ? `/api/customers/${editing.id}` : "/api/customers",
      {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    )
    const data = await res.json().catch(() => null)
    setSaving(false)

    if (!res.ok) {
      setFormError(data?.error ?? "Could not save customer")
      return
    }

    const saved = data.customer as Customer
    setCustomers((current) =>
      editing
        ? current.map((c) => (c.id === saved.id ? saved : c))
        : [...current, saved].sort((a, b) => a.name.localeCompare(b.name))
    )
    setSheetOpen(false)
    toast.add({
      title: editing ? "Customer updated" : "Customer added",
      description: saved.name,
      type: "success",
    })
  }

  async function confirmDelete() {
    if (!deleting || deleteBusy) return
    setDeleteBusy(true)
    const res = await fetch(`/api/customers/${deleting.id}`, { method: "DELETE" })
    setDeleteBusy(false)
    if (!res.ok) {
      toast.add({ title: "Could not delete customer", type: "error" })
      return
    }
    setCustomers((current) => current.filter((c) => c.id !== deleting.id))
    setDeleting(null)
    toast.add({ title: "Customer deleted", description: deleting.name, type: "success" })
  }

  function exportCsv() {
    const escapeCell = (value: string | number | null | undefined) => {
      const text = value == null ? "" : String(value)
      return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
    }
    const header = [
      "Display name",
      "Company name",
      "Contact name",
      "Email",
      "Phone",
      "Mobile",
      "Billing address",
      "City",
      "Country",
      "Payment terms",
      "Balance",
      "Notes",
    ]
    const lines = filtered.map((c) => [
      c.name,
      c.companyName,
      c.contactName,
      c.email,
      c.phone,
      c.mobile,
      [c.address, c.address2].filter(Boolean).join(", ") || null,
      [c.city, c.state, c.zip].filter(Boolean).join(", ") || null,
      c.country,
      c.paymentTerms,
      c.balance,
      c.notes,
    ])
    const csv = [header, ...lines]
      .map((row) => row.map(escapeCell).join(","))
      .join("\r\n")
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = "customer-list.csv"
    link.click()
    URL.revokeObjectURL(url)
    toast.add({
      title: "Exported",
      description: `${filtered.length} customers saved to CSV.`,
      type: "success",
    })
  }

  return (
    <div className="min-h-full bg-background text-foreground">
      <main className="flex w-full flex-col gap-6 px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <h1 className="text-[clamp(1.75rem,3vw,2.2rem)] font-semibold tracking-[-0.04em]">
              Customer List
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">
              Review customers, contacts, payment terms, and outstanding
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
                    aria-label="Print customer list"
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
                    aria-label="Export customer list as CSV"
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
                New customer
              </Button>
            )}
          </div>
        </div>

        <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
          <SheetContent side="right" className="w-full gap-0 overflow-x-hidden p-0 sm:max-w-3xl!">
            <SheetHeader className="border-b border-border">
              <SheetTitle>{editing ? "Edit customer" : "New customer"}</SheetTitle>
              <SheetDescription>
                Saved to your customer list.
              </SheetDescription>
            </SheetHeader>
            <form onSubmit={saveCustomer} className="flex min-h-0 flex-1 flex-col">
              <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-6 pb-6 pt-5">
                <FieldGroup className="grid content-start gap-4 sm:grid-cols-2">
                  <SectionHeading>{SECTIONS[0]}</SectionHeading>
                  <Field className="sm:col-span-2">
                    <FieldLabel htmlFor="customer-name">
                      Customer display name <span className="text-destructive">*</span>
                    </FieldLabel>
                    <Input
                      id="customer-name"
                      value={form.name}
                      onChange={(e) => setField("name", e.target.value)}
                      placeholder="Shown on invoices and statements"
                      required
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="customer-title">Title</FieldLabel>
                    <Combobox
                      items={[...CUSTOMER_TITLES]}
                      value={form.title}
                      onValueChange={(value) => setField("title", value ?? "")}
                    >
                      <ComboboxInputGroup>
                        <ComboboxInput id="customer-title" placeholder="Select" />
                        <ComboboxTrigger aria-label="Title options" />
                      </ComboboxInputGroup>
                      <ComboboxContent>
                        <ComboboxList>
                          {(title: string) => (
                            <ComboboxItem key={title} value={title}>
                              {title}
                            </ComboboxItem>
                          )}
                        </ComboboxList>
                      </ComboboxContent>
                    </Combobox>
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="customer-suffix">Suffix</FieldLabel>
                    <Input
                      id="customer-suffix"
                      value={form.suffix}
                      onChange={(e) => setField("suffix", e.target.value)}
                      placeholder="Jr., Sr., III…"
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="customer-first">First name</FieldLabel>
                    <Input
                      id="customer-first"
                      value={form.firstName}
                      onChange={(e) => setField("firstName", e.target.value)}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="customer-middle">Middle name</FieldLabel>
                    <Input
                      id="customer-middle"
                      value={form.middleName}
                      onChange={(e) => setField("middleName", e.target.value)}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="customer-last">Last name</FieldLabel>
                    <Input
                      id="customer-last"
                      value={form.lastName}
                      onChange={(e) => setField("lastName", e.target.value)}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="customer-company">Company name</FieldLabel>
                    <Input
                      id="customer-company"
                      value={form.companyName}
                      onChange={(e) => setField("companyName", e.target.value)}
                    />
                  </Field>
                  <Field className="sm:col-span-2">
                    <FieldLabel htmlFor="customer-print-name">
                      Name to print on checks
                    </FieldLabel>
                    <Input
                      id="customer-print-name"
                      value={form.printName}
                      onChange={(e) => setField("printName", e.target.value)}
                    />
                  </Field>
                  <div className="flex items-center gap-5 sm:col-span-2">
                    <label className="flex items-center gap-2.5 text-sm text-foreground">
                      <Checkbox
                        checked={form.isSubCustomer}
                        onCheckedChange={(checked) =>
                          setField("isSubCustomer", checked === true)
                        }
                      />
                      Is a sub-customer
                    </label>
                    {form.isSubCustomer && (
                      <div className="min-w-56 flex-1">
                        <Combobox
                          items={parentOptions}
                          value={form.parentCustomer}
                          onValueChange={(value) =>
                            setField("parentCustomer", value ?? "")
                          }
                        >
                          <ComboboxInputGroup>
                            <ComboboxInput placeholder="Parent customer" />
                            <ComboboxTrigger aria-label="Parent customer options" />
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
                      </div>
                    )}
                  </div>
                  <Field>
                    <FieldLabel htmlFor="customer-contact">Contact name</FieldLabel>
                    <Input
                      id="customer-contact"
                      value={form.contactName}
                      onChange={(e) => setField("contactName", e.target.value)}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="customer-email">Email</FieldLabel>
                    <Input
                      id="customer-email"
                      type="email"
                      value={form.email}
                      onChange={(e) => setField("email", e.target.value)}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="customer-cc">Cc</FieldLabel>
                    <Input
                      id="customer-cc"
                      type="email"
                      value={form.ccEmail}
                      onChange={(e) => setField("ccEmail", e.target.value)}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="customer-bcc">Bcc</FieldLabel>
                    <Input
                      id="customer-bcc"
                      type="email"
                      value={form.bccEmail}
                      onChange={(e) => setField("bccEmail", e.target.value)}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="customer-phone">Phone number</FieldLabel>
                    <Input
                      id="customer-phone"
                      value={form.phone}
                      onChange={(e) => setField("phone", e.target.value)}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="customer-mobile">Mobile number</FieldLabel>
                    <Input
                      id="customer-mobile"
                      value={form.mobile}
                      onChange={(e) => setField("mobile", e.target.value)}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="customer-fax">Fax</FieldLabel>
                    <Input
                      id="customer-fax"
                      value={form.fax}
                      onChange={(e) => setField("fax", e.target.value)}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="customer-other">Other</FieldLabel>
                    <Input
                      id="customer-other"
                      value={form.otherContact}
                      onChange={(e) => setField("otherContact", e.target.value)}
                    />
                  </Field>
                  <Field className="sm:col-span-2">
                    <FieldLabel htmlFor="customer-website">Website</FieldLabel>
                    <Input
                      id="customer-website"
                      value={form.website}
                      onChange={(e) => setField("website", e.target.value)}
                      placeholder="https://"
                    />
                  </Field>

                  <SectionHeading>{SECTIONS[1]}</SectionHeading>
                  <Field className="sm:col-span-2">
                    <FieldLabel>Billing address</FieldLabel>
                  </Field>
                  <Field className="sm:col-span-2">
                    <Input
                      aria-label="Street address 1"
                      value={form.address}
                      onChange={(e) => setField("address", e.target.value)}
                      placeholder="Street address 1"
                    />
                  </Field>
                  <Field className="sm:col-span-2">
                    <Input
                      aria-label="Street address 2"
                      value={form.address2}
                      onChange={(e) => setField("address2", e.target.value)}
                      placeholder="Street address 2"
                    />
                  </Field>
                  <Field>
                    <Input
                      aria-label="City"
                      value={form.city}
                      onChange={(e) => setField("city", e.target.value)}
                      placeholder="City"
                    />
                  </Field>
                  <Field>
                    <Input
                      aria-label="State"
                      value={form.state}
                      onChange={(e) => setField("state", e.target.value)}
                      placeholder="State"
                    />
                  </Field>
                  <Field>
                    <Input
                      aria-label="ZIP code"
                      value={form.zip}
                      onChange={(e) => setField("zip", e.target.value)}
                      placeholder="ZIP code"
                    />
                  </Field>
                  <Field>
                    <Input
                      aria-label="Country"
                      value={form.country}
                      onChange={(e) => setField("country", e.target.value)}
                      placeholder="Country"
                    />
                  </Field>
                  <Field className="sm:col-span-2">
                    <FieldLabel>Shipping address</FieldLabel>
                    <label className="mt-1 flex items-center gap-2.5 text-sm text-foreground">
                      <Checkbox
                        checked={form.sameAsBilling}
                        onCheckedChange={(checked) =>
                          setField("sameAsBilling", checked === true)
                        }
                      />
                      Same as billing address (default shipping address)
                    </label>
                  </Field>
                  {!form.sameAsBilling && (
                    <>
                      <Field className="sm:col-span-2">
                        <Input
                          aria-label="Shipping street address 1"
                          value={form.shipAddress1}
                          onChange={(e) => setField("shipAddress1", e.target.value)}
                          placeholder="Street address 1"
                        />
                      </Field>
                      <Field className="sm:col-span-2">
                        <Input
                          aria-label="Shipping street address 2"
                          value={form.shipAddress2}
                          onChange={(e) => setField("shipAddress2", e.target.value)}
                          placeholder="Street address 2"
                        />
                      </Field>
                      <Field>
                        <Input
                          aria-label="Shipping city"
                          value={form.shipCity}
                          onChange={(e) => setField("shipCity", e.target.value)}
                          placeholder="City"
                        />
                      </Field>
                      <Field>
                        <Input
                          aria-label="Shipping state"
                          value={form.shipState}
                          onChange={(e) => setField("shipState", e.target.value)}
                          placeholder="State"
                        />
                      </Field>
                      <Field>
                        <Input
                          aria-label="Shipping ZIP code"
                          value={form.shipZip}
                          onChange={(e) => setField("shipZip", e.target.value)}
                          placeholder="ZIP code"
                        />
                      </Field>
                      <Field>
                        <Input
                          aria-label="Shipping country"
                          value={form.shipCountry}
                          onChange={(e) => setField("shipCountry", e.target.value)}
                          placeholder="Country"
                        />
                      </Field>
                    </>
                  )}

                  <SectionHeading>{SECTIONS[2]}</SectionHeading>
                  <Field className="sm:col-span-2">
                    <FieldLabel htmlFor="customer-notes">Notes</FieldLabel>
                    <Textarea
                      id="customer-notes"
                      value={form.notes}
                      onChange={(e) => setField("notes", e.target.value)}
                      placeholder="Internal notes about this customer"
                      className="min-h-24"
                    />
                  </Field>

                  <SectionHeading>{SECTIONS[3]}</SectionHeading>
                  <Field>
                    <FieldLabel htmlFor="customer-method">Primary payment method</FieldLabel>
                    <Combobox
                      items={[...CUSTOMER_PAYMENT_METHODS]}
                      value={form.paymentMethod}
                      onValueChange={(value) => setField("paymentMethod", value ?? "")}
                    >
                      <ComboboxInputGroup>
                        <ComboboxInput
                          id="customer-method"
                          placeholder="Select method"
                        />
                        <ComboboxTrigger aria-label="Payment method options" />
                      </ComboboxInputGroup>
                      <ComboboxContent>
                        <ComboboxList>
                          {(method: string) => (
                            <ComboboxItem key={method} value={method}>
                              {method}
                            </ComboboxItem>
                          )}
                        </ComboboxList>
                      </ComboboxContent>
                    </Combobox>
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="customer-terms">Terms</FieldLabel>
                    <Combobox
                      items={[...paymentTermsOptions]}
                      value={form.paymentTerms}
                      onValueChange={(value) => setField("paymentTerms", value ?? "")}
                    >
                      <ComboboxInputGroup>
                        <ComboboxInput
                          id="customer-terms"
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
                    <FieldLabel htmlFor="customer-language">Language</FieldLabel>
                    <Combobox
                      items={[...CUSTOMER_LANGUAGES]}
                      value={form.language}
                      onValueChange={(value) => setField("language", value ?? "")}
                    >
                      <ComboboxInputGroup>
                        <ComboboxInput
                          id="customer-language"
                          placeholder="Select language"
                        />
                        <ComboboxTrigger aria-label="Language options" />
                      </ComboboxInputGroup>
                      <ComboboxContent>
                        <ComboboxList>
                          {(lang: string) => (
                            <ComboboxItem key={lang} value={lang}>
                              {lang}
                            </ComboboxItem>
                          )}
                        </ComboboxList>
                      </ComboboxContent>
                    </Combobox>
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="customer-type">Customer type</FieldLabel>
                    <Input
                      id="customer-type"
                      value={form.customerType}
                      onChange={(e) => setField("customerType", e.target.value)}
                      placeholder="Optional"
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="customer-limit">Credit Limit</FieldLabel>
                    <FormattedNumberInput
                      id="customer-limit"
                      value={form.creditLimit}
                      onValueChange={(value) => setField("creditLimit", value)}
                      placeholder="0.00"
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="customer-tax-code">Sales tax</FieldLabel>
                    <Input
                      id="customer-tax-code"
                      value={form.salesTax}
                      onChange={(e) => setField("salesTax", e.target.value)}
                      placeholder="Optional"
                    />
                  </Field>
                  <Field className="sm:col-span-2">
                    <FieldLabel htmlFor="customer-exemption">
                      Exemption details
                    </FieldLabel>
                    <Input
                      id="customer-exemption"
                      value={form.exemptionDetails}
                      onChange={(e) => setField("exemptionDetails", e.target.value)}
                      placeholder="Optional"
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="customer-opening">Opening balance</FieldLabel>
                    <FormattedNumberInput
                      id="customer-opening"
                      value={form.openingBalance}
                      onValueChange={(value) => setField("openingBalance", value)}
                      placeholder="0.00"
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="customer-as-of">As of</FieldLabel>
                    <Input
                      id="customer-as-of"
                      type="date"
                      value={form.balanceAsOf}
                      onChange={(e) => setField("balanceAsOf", e.target.value)}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="customer-balance">Balance</FieldLabel>
                    <FormattedNumberInput
                      id="customer-balance"
                      value={form.balance}
                      onValueChange={(value) => setField("balance", value)}
                      placeholder="0.00"
                    />
                  </Field>

                  <SectionHeading>{SECTIONS[4]}</SectionHeading>
                  <Field>
                    <FieldLabel htmlFor="customer-tax-id">Tax ID</FieldLabel>
                    <Input
                      id="customer-tax-id"
                      value={form.taxId}
                      onChange={(e) => setField("taxId", e.target.value)}
                    />
                  </Field>

                  <SectionHeading>{SECTIONS[5]}</SectionHeading>
                  <div className="flex flex-col gap-3 sm:col-span-2">
                    {customFields.map((field, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <Input
                          aria-label={`Custom field ${index + 1} name`}
                          value={field.name}
                          onChange={(e) =>
                            setCustomField(index, "name", e.target.value)
                          }
                          placeholder="Field name"
                          className="sm:max-w-48"
                        />
                        <Input
                          aria-label={`Custom field ${index + 1} value`}
                          value={field.value}
                          onChange={(e) =>
                            setCustomField(index, "value", e.target.value)
                          }
                          placeholder="Value"
                          className="flex-1"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Remove custom field ${index + 1}`}
                          onClick={() =>
                            setCustomFields((fields) =>
                              fields.filter((_, i) => i !== index)
                            )
                          }
                        >
                          <X aria-hidden="true" />
                        </Button>
                      </div>
                    ))}
                    {customFields.length < 10 && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="w-fit"
                        onClick={() =>
                          setCustomFields((fields) => [
                            ...fields,
                            { name: "", value: "" },
                          ])
                        }
                      >
                        <Plus data-icon="inline-start" />
                        Add custom field
                      </Button>
                    )}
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
                  {saving ? "Saving…" : editing ? "Save changes" : "Add customer"}
                </Button>
              </div>
            </form>
          </SheetContent>
        </Sheet>

        <section
          aria-label="Customer summary"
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
                  {card.count} {card.count === 1 ? "customer" : "customers"}
                </p>
              </button>
            )
          })}
        </section>

        <section
          aria-label="Customer list"
          className="rounded-xl border border-border bg-card"
        >
          <div className="flex gap-1 border-b border-border px-4 pt-3">
            {(
              [
                ["all", "Customers"],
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
                placeholder="Search customers..."
                aria-label="Search customers"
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
              {customers.length === 0
                ? "No customers yet. Add your first customer to get started."
                : "No customers match your search."}
            </div>
          ) : (
            <ul className="grid gap-4 p-4 sm:grid-cols-2 xl:grid-cols-3">
              {visible.map((customer) => (
                <li
                  key={customer.id}
                  className="group flex flex-col rounded-xl border border-border bg-background p-4 transition-colors hover:border-foreground/20"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                        <Users aria-hidden="true" className="size-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {customer.name}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {customer.companyName ||
                            customer.contactName ||
                            customer.paymentTerms ||
                            "Customer"}
                        </p>
                      </div>
                    </div>
                    <p className="shrink-0 text-sm font-semibold tabular-nums text-foreground">
                      {currency.format(customer.balance)}
                    </p>
                  </div>

                  <dl className="mt-4 flex flex-col gap-2 text-xs text-muted-foreground">
                    {customer.email && (
                      <div className="flex items-center gap-2">
                        <Mail aria-hidden="true" className="size-3.5 shrink-0" />
                        <span className="truncate">{customer.email}</span>
                      </div>
                    )}
                    {(customer.phone || customer.mobile) && (
                      <div className="flex items-center gap-2">
                        <Phone aria-hidden="true" className="size-3.5 shrink-0" />
                        <span className="truncate">
                          {customer.phone || customer.mobile}
                        </span>
                      </div>
                    )}
                    {(customer.city || customer.country) && (
                      <p className="truncate">
                        {[customer.city, customer.country]
                          .filter(Boolean)
                          .join(", ")}
                      </p>
                    )}
                    {customer.notes && (
                      <p className="line-clamp-2 text-muted-foreground/80">
                        {customer.notes}
                      </p>
                    )}
                  </dl>

                  {canWrite && (
                    <div className="mt-4 flex items-center justify-end gap-1 border-t border-border/60 pt-3">
                      <button
                        type="button"
                        onClick={() => openEdit(customer)}
                        aria-label={`Edit ${customer.name}`}
                        className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                      >
                        <Pencil aria-hidden="true" className="size-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleting(customer)}
                        aria-label={`Delete ${customer.name}`}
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
              Showing {firstVisible}–{lastVisible} of {filtered.length} customers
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
            <DialogTitle>Delete customer</DialogTitle>
            <DialogDescription>
              This will permanently remove {deleting?.name} from your customer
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
