"use client"

import { useMemo, useState, type FormEvent } from "react"
import {
  ArrowDownWideNarrow,
  ArrowUpDown,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CornerDownRight,
  FileDown,
  Plus,
  Printer,
  Search,
  SlidersHorizontal,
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
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { FormattedNumberInput } from "@/components/formatted-number-input"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { toast } from "@/components/ui/toast"
import {
  COA_COLUMNS,
  useCoaViewSettings,
  type CoaColumnId,
} from "@/components/coa-view-settings"
import { CoaCustomizeDialog } from "@/components/coa-customize-dialog"
import type { Account, AccountType } from "@/lib/accounts"

// Fallback only — the real limit comes from admin settings (app_settings).
const MAX_DEPTH = 6
const accountTypes = ["All account types", "Bank", "Accounts receivable (A/R)", "Other Current Assets"] as const

const DETAIL_TYPES: Record<AccountType, string[]> = {
  Bank: ["Checking", "Savings", "Cash on hand", "Money market"],
  "Accounts receivable (A/R)": ["Accounts Receivable (A/R)"],
  "Other Current Assets": [
    "Accounts Receivable",
    "Employee Cash Advances",
    "Inventory",
    "Other Current Assets",
    "Prepaid Expenses",
    "Trade Receivable",
    "Undeposited Funds",
  ],
}

const today = () => new Date().toISOString().slice(0, 10)
const formatDate = (value: string) =>
  new Date(`${value}T00:00:00`).toLocaleDateString("en-US", {
    month: "numeric",
    day: "numeric",
    year: "numeric",
  })
const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })

const COLUMN_META = new Map(COA_COLUMNS.map((c) => [c.id, c]))

export function ChartOfAccountsDashboard({
  initialAccounts,
  canWrite = true,
  maxDepth = MAX_DEPTH,
  maxNameLength = 60,
  maxCodeLength = 20,
  maxDescriptionLength = 500,
}: {
  initialAccounts: Account[]
  canWrite?: boolean
  maxDepth?: number
  maxNameLength?: number
  maxCodeLength?: number
  maxDescriptionLength?: number
}) {
  const [accounts, setAccounts] = useState(initialAccounts)
  const [search, setSearch] = useState("")
  const [typeFilter, setTypeFilter] = useState<(typeof accountTypes)[number]>("All account types")
  const [page, setPage] = useState(1)
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [showAddForm, setShowAddForm] = useState(false)
  const [registerAccount, setRegisterAccount] = useState<Account | null>(null)
  const [accountName, setAccountName] = useState("")
  const [accountCode, setAccountCode] = useState("")
  const [accountType, setAccountType] = useState<AccountType>("Bank")
  const [detailType, setDetailType] = useState(DETAIL_TYPES.Bank[0])
  const [isSubaccount, setIsSubaccount] = useState(false)
  const [isLocked, setIsLocked] = useState(false)
  const [parentAccount, setParentAccount] = useState("")
  const [openingBalance, setOpeningBalance] = useState("")
  const [asOf, setAsOf] = useState(today)
  const [description, setDescription] = useState("")
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(new Set())
  const [customizeOpen, setCustomizeOpen] = useState(false)
  const { settings: view, update: updateView } = useCoaViewSettings()

  const filteredAccounts = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase()
    return accounts.filter((account) => {
      const matchesSearch =
        !normalizedSearch ||
        [account.code, account.name, account.accountType, account.detailType]
          .join(" ")
          .toLowerCase()
          .includes(normalizedSearch)
      const matchesType = typeFilter === "All account types" || account.accountType === typeFilter
      return matchesSearch && matchesType
    })
  }, [accounts, search, typeFilter])

  const accountDepth = useMemo(() => {
    const byName = new Map(accounts.map((a) => [a.name, a]))
    const depths = new Map<string, number>()
    const compute = (account: Account, seen: Set<string>): number => {
      const cached = depths.get(account.id)
      if (cached !== undefined) return cached
      if (seen.has(account.id)) return 0
      seen.add(account.id)
      let depth = 0
      if (account.isSubaccount && account.parentAccount) {
        const parent = byName.get(account.parentAccount)
        if (parent && parent.id !== account.id) {
          depth = compute(parent, seen) + 1
        }
      }
      depths.set(account.id, depth)
      return depth
    }
    for (const account of accounts) compute(account, new Set())
    return depths
  }, [accounts])

  // Parents eligible for a new subaccount: nesting stays within MAX_DEPTH.
  const parentOptions = useMemo(
    () =>
      accounts
        .filter((a) => (accountDepth.get(a.id) ?? 0) < maxDepth)
        .map((a) => ({ name: a.name, depth: accountDepth.get(a.id) ?? 0 }))
        .sort((a, b) => a.name.localeCompare(b.name)),
    [accounts, accountDepth, maxDepth]
  )

  const filteredIdSet = useMemo(
    () => new Set(filteredAccounts.map((a) => a.id)),
    [filteredAccounts]
  )

  const childrenByParent = useMemo(() => {
    const map = new Map<string, Account[]>()
    for (const account of accounts) {
      if (!account.isSubaccount || !account.parentAccount) continue
      const parent = accounts.find((a) => a.name === account.parentAccount)
      if (!parent || parent.id === account.id) continue
      const list = map.get(parent.name) ?? []
      list.push(account)
      map.set(parent.name, list)
    }
    return map
  }, [accounts])

  const orderedRows = useMemo(() => {
    const rows: { account: Account; depth: number }[] = []
    const hasVisibleParent = (account: Account) =>
      account.isSubaccount &&
      Boolean(account.parentAccount) &&
      filteredAccounts.some(
        (p) => p.name === account.parentAccount && p.id !== account.id
      )

    const walk = (account: Account, depth: number, seen: Set<string>) => {
      if (seen.has(account.id) || depth > maxDepth) return
      seen.add(account.id)
      rows.push({ account, depth })
      if (collapsedIds.has(account.id)) return
      const children = (childrenByParent.get(account.name) ?? []).filter((c) =>
        filteredIdSet.has(c.id)
      )
      for (const child of children) walk(child, depth + 1, seen)
      seen.delete(account.id)
    }

    for (const account of filteredAccounts) {
      if (!hasVisibleParent(account)) walk(account, 0, new Set())
    }
    return rows
  }, [filteredAccounts, childrenByParent, filteredIdSet, collapsedIds, maxDepth])

  const visibleChildren = (account: Account) =>
    (childrenByParent.get(account.name) ?? []).filter((c) =>
      filteredIdSet.has(c.id)
    )

  function renderColumnCell(account: Account, column: CoaColumnId) {
    switch (column) {
      case "code":
        return (
          <span className="font-mono text-xs text-muted-foreground">
            {account.code || "—"}
          </span>
        )
      case "accountType":
      case "detailType":
        return (
          <span className="text-muted-foreground">
            {column === "accountType" ? account.accountType : account.detailType}
          </span>
        )
      case "description": {
        const text = account.description ?? ""
        if (!text) return <span className="text-muted-foreground">—</span>
        return text.length > 40 ? (
          <Tooltip>
            <TooltipTrigger
              render={<span className="block max-w-56 truncate text-muted-foreground" />}
            >
              {text}
            </TooltipTrigger>
            <TooltipContent>{text}</TooltipContent>
          </Tooltip>
        ) : (
          <span className="block max-w-56 truncate text-muted-foreground">{text}</span>
        )
      }
      case "quickBooksBalance":
        return (
          <span className="tabular-nums text-foreground">
            {currency.format(account.quickBooksBalance)}
          </span>
        )
      case "bankBalance":
        return (
          <span className="tabular-nums text-foreground">
            {account.bankBalance == null ? "—" : currency.format(account.bankBalance)}
          </span>
        )
    }
  }

  const visibleColumns = view.columnOrder.filter(
    (id) => !view.hiddenColumns.includes(id)
  )
  const cellPad = view.density === "compact" ? "py-1" : "py-2"
  const pageSize = view.pageSize

  const pageCount = Math.max(1, Math.ceil(orderedRows.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const visibleRows = orderedRows.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  )
  const visibleAccounts = visibleRows.map((row) => row.account)
  const allVisibleSelected = visibleAccounts.length > 0 && visibleAccounts.every((account) => selectedIds.includes(account.id))
  const someVisibleSelected = visibleAccounts.some((account) => selectedIds.includes(account.id))
  const firstVisible = orderedRows.length === 0 ? 0 : (currentPage - 1) * pageSize + 1
  const lastVisible = Math.min(currentPage * pageSize, orderedRows.length)

  function toggleAllVisible() {
    if (allVisibleSelected) {
      setSelectedIds((ids) => ids.filter((id) => !visibleAccounts.some((account) => account.id === id)))
      return
    }
    setSelectedIds((ids) => [...new Set([...ids, ...visibleAccounts.map((account) => account.id)])])
  }

  function toggleCollapsed(id: string) {
    setCollapsedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function resetAccountForm() {
    setAccountName("")
    setAccountCode("")
    setAccountType("Bank")
    setDetailType(DETAIL_TYPES.Bank[0])
    setIsSubaccount(false)
    setIsLocked(false)
    setParentAccount("")
    setOpeningBalance("")
    setAsOf(today())
    setDescription("")
  }

  function openAddForm() {
    resetAccountForm()
    setShowAddForm(true)
  }

  async function addAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const name = accountName.trim()
    if (!name || saving) return

    setSaving(true)
    setFormError(null)
    const res = await fetch("/api/accounts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: accountCode.trim(),
        name,
        accountType,
        detailType,
        isSubaccount,
        isLocked,
        parentAccount: isSubaccount ? parentAccount || null : null,
        openingBalance: Number(openingBalance) || 0,
        asOf,
        description: description.trim() || null,
      }),
    })
    const data = await res.json()
    setSaving(false)

    if (!res.ok) {
      setFormError(data.error ?? "Could not save account")
      return
    }

    setAccounts((current) => [data.account, ...current])
    setTypeFilter("All account types")
    setSearch("")
    setPage(1)
    setShowAddForm(false)
    resetAccountForm()
  }

  function exportCsv() {
    const escapeCell = (value: string | number | null | undefined) => {
      const text = value == null ? "" : String(value)
      return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
    }
    // QuickBooks-style names: subaccounts appear as "Parent:Child" paths.
    const byName = new Map(accounts.map((a) => [a.name, a]))
    const accountPath = (account: Account): string => {
      if (!account.isSubaccount || !account.parentAccount) return account.name
      const parts = [account.name]
      const seen = new Set([account.name])
      let cursor: string | null | undefined = account.parentAccount
      while (cursor && !seen.has(cursor)) {
        seen.add(cursor)
        parts.unshift(cursor)
        const parent = byName.get(cursor)
        cursor = parent?.isSubaccount ? parent.parentAccount : null
      }
      return parts.join(":")
    }

    const header = [
      "Account number",
      "Account name",
      "Account type",
      "Detail type",
      "Description",
      "Currency",
      "QuickBooks balance",
      "Bank balance",
    ]
    const lines = orderedRows.map(({ account }) => [
      account.code,
      accountPath(account),
      account.accountType,
      account.detailType,
      account.description ?? "",
      "USD",
      account.quickBooksBalance,
      account.bankBalance ?? "",
    ])
    const csv = [header, ...lines]
      .map((row) => row.map(escapeCell).join(","))
      .join("\r\n")
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = "chart-of-accounts.csv"
    link.click()
    URL.revokeObjectURL(url)
    toast.add({
      title: "Exported",
      description: `${orderedRows.length} accounts saved to CSV.`,
      type: "success",
    })
  }

  return (
    <div className="min-h-full bg-background text-foreground">
       <main className="flex w-full flex-col gap-6 px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <h1 className="text-[clamp(1.75rem,3vw,2.2rem)] font-semibold tracking-[-0.04em]">
              Chart of Accounts
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">
              Review account types, detail categories, and balances in one place.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => window.print()}
                    aria-label="Print chart of accounts"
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
                    aria-label="Export chart of accounts as CSV"
                    className="size-10 rounded-lg"
                  />
                }
              >
                <FileDown aria-hidden="true" className="size-4" />
              </TooltipTrigger>
              <TooltipContent>Export CSV</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => setCustomizeOpen(true)}
                    aria-label="Customize table"
                    className="size-10 rounded-lg"
                  />
                }
              >
                <SlidersHorizontal aria-hidden="true" className="size-4" />
              </TooltipTrigger>
              <TooltipContent>Customize</TooltipContent>
            </Tooltip>
            {canWrite && (
              <Button
                type="button"
                onClick={openAddForm}
                className="h-10 gap-2 rounded-lg px-4"
              >
                <Plus data-icon="inline-start" />
                New account
              </Button>
            )}
          </div>
        </div>

        <Sheet open={showAddForm} onOpenChange={setShowAddForm}>
          <SheetContent side="right" className="w-full gap-0 overflow-x-hidden p-0 sm:max-w-xl!">
            <SheetHeader className="border-b border-border">
              <SheetTitle>New account</SheetTitle>
              <SheetDescription>
                Saved to your chart of accounts.
              </SheetDescription>
            </SheetHeader>
            <form onSubmit={addAccount} className="flex min-h-0 flex-1 flex-col">
              <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-6 pb-6 pt-5">
              <div className="grid gap-5">
                <FieldGroup className="grid content-start gap-4 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="account-name">
                      Account name <span className="text-destructive">*</span>
                    </FieldLabel>
                    <Input id="account-name" value={accountName} onChange={(event) => setAccountName(event.target.value)} placeholder="e.g. Cash at Bank" required maxLength={maxNameLength} />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="account-code">Account number</FieldLabel>
                    <Input id="account-code" value={accountCode} onChange={(event) => setAccountCode(event.target.value)} placeholder="Optional" maxLength={maxCodeLength} />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="account-type">
                      Account type <span className="text-destructive">*</span>
                    </FieldLabel>
                    <Combobox
                      items={accountTypes.slice(1)}
                      value={accountType}
                      onValueChange={(value) => {
                        if (!value) return
                        const next = value as AccountType
                        setAccountType(next)
                        setDetailType(DETAIL_TYPES[next][0])
                      }}
                    >
                      <ComboboxInputGroup>
                        <ComboboxInput
                          id="account-type"
                          placeholder="Select account type"
                        />
                        <ComboboxTrigger aria-label="Account type options" />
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
                  <Field>
                    <FieldLabel htmlFor="detail-type">
                      Detail type <span className="text-destructive">*</span>
                    </FieldLabel>
                    <Combobox
                      items={DETAIL_TYPES[accountType]}
                      value={detailType}
                      onValueChange={(value) => {
                        if (value) setDetailType(value)
                      }}
                    >
                      <ComboboxInputGroup>
                        <ComboboxInput
                          id="detail-type"
                          placeholder="Select detail type"
                        />
                        <ComboboxTrigger aria-label="Detail type options" />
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
                  <Field>
                    <FieldLabel htmlFor="opening-balance">Opening balance</FieldLabel>
                    <FormattedNumberInput
                      id="opening-balance"
                      value={openingBalance}
                      onValueChange={setOpeningBalance}
                      placeholder="0.00"
                    />
                    <a
                      href="https://quickbooks.intuit.com/learn-support/en-us/help-article/bank-deposits/enter-opening-balance-account-quickbooks-online/L7NcxTbuu_US_en_US"
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1 inline-block text-xs text-primary underline-offset-4 hover:underline"
                    >
                      More info on opening balances
                    </a>
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="as-of">As of</FieldLabel>
                    <Input
                      id="as-of"
                      type="date"
                      value={asOf}
                      onChange={(event) => setAsOf(event.target.value)}
                    />
                  </Field>
                  <div className="sm:col-span-2">
                    <label className="flex items-center gap-2.5 text-sm text-foreground">
                      <Checkbox
                        checked={isSubaccount}
                        onCheckedChange={(checked) => setIsSubaccount(checked === true)}
                      />
                      Make this a subaccount
                    </label>
                    {isSubaccount && (
                      <div className="mt-3">
                        <Field>
                          <FieldLabel htmlFor="parent-account">
                            Parent account{" "}
                            <span className="text-destructive">*</span>
                          </FieldLabel>
                          <Combobox
                            items={parentOptions.map((option) => option.name)}
                            value={parentAccount}
                            onValueChange={(value) => setParentAccount(value ?? "")}
                          >
                            <ComboboxInputGroup>
                              <ComboboxInput
                                id="parent-account"
                                placeholder="Select parent account"
                              />
                              <ComboboxTrigger aria-label="Parent account options" />
                            </ComboboxInputGroup>
                            <ComboboxContent>
                              <ComboboxList>
                                {(name: string) => {
                                  const option = parentOptions.find((o) => o.name === name)
                                  return (
                                    <ComboboxItem key={name} value={name}>
                                      <span
                                        className="block truncate"
                                        style={{ paddingLeft: `${(option?.depth ?? 0) * 1.25}rem` }}
                                      >
                                        {name}
                                      </span>
                                    </ComboboxItem>
                                  )
                                }}
                              </ComboboxList>
                            </ComboboxContent>
                          </Combobox>
                        </Field>
                      </div>
                    )}
                  </div>
                  <div className="sm:col-span-2">
                    <Field>
                      <FieldLabel htmlFor="account-description">Description</FieldLabel>
                      <Textarea
                        id="account-description"
                        value={description}
                        onChange={(event) => setDescription(event.target.value)}
                        placeholder="Optional"
                        maxLength={maxDescriptionLength}
                        className="min-h-20"
                      />
                    </Field>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="flex items-center gap-2.5 text-sm text-foreground">
                      <Checkbox
                        checked={isLocked}
                        onCheckedChange={(checked) => setIsLocked(checked === true)}
                      />
                      Lock this account
                    </label>
                  </div>
                </FieldGroup>
                <aside
                  aria-label="New account preview"
                  className="h-fit rounded-xl border border-border bg-background p-3"
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                    New Account Preview
                  </p>
                  <p className="mt-1 text-sm font-medium text-foreground">Balance Sheet</p>
                  <p className="text-xs text-muted-foreground">
                    Active accounts as of {formatDate(asOf)}
                  </p>
                  <ul className="mt-3 max-h-56 space-y-1 overflow-y-auto pr-1 text-xs">
                    {accounts.map((account) => (
                      <li key={account.id} className="flex items-baseline gap-1.5">
                        {account.code && (
                          <span className="shrink-0 font-mono text-muted-foreground">
                            {account.code}
                          </span>
                        )}
                        <span className="truncate text-foreground">{account.name}</span>
                      </li>
                    ))}
                    {accountName.trim() && (
                      <li className="flex items-baseline gap-1.5 border-t border-border/60 pt-1.5">
                        {accountCode.trim() && (
                          <span className="shrink-0 font-mono text-muted-foreground">
                            {accountCode.trim()}
                          </span>
                        )}
                        <span className="truncate font-medium text-primary">
                          {accountName.trim()}
                        </span>
                      </li>
                    )}
                  </ul>
                </aside>
              </div>
              </div>
              <div className="flex items-center justify-end gap-2 border-t border-border px-6 py-4">
                {formError && (
                  <p className="mr-auto text-xs text-destructive">{formError}</p>
                )}
                <SheetClose render={<Button type="button" variant="outline" />}>
                  Cancel
                </SheetClose>
                <Button type="submit" className="px-4" disabled={saving}>
                  {saving ? "Saving…" : "Add account"}
                </Button>
              </div>
            </form>
          </SheetContent>
        </Sheet>

        <section aria-label="Account list" className="overflow-hidden rounded-xl border border-border bg-card">
          <div className="flex flex-col gap-4 border-b border-border p-4 lg:flex-row lg:items-center">
            <div className="relative w-full lg:max-w-[340px]">
              <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                value={search}
                onChange={(event) => { setSearch(event.target.value); setPage(1) }}
                placeholder="Search accounts..."
                aria-label="Search accounts"
                className="h-9 pl-9"
              />
            </div>
            <Combobox
              items={[...accountTypes]}
              value={typeFilter}
              onValueChange={(value) => {
                if (value) {
                  setTypeFilter(value as (typeof accountTypes)[number])
                  setPage(1)
                }
              }}
            >
              <ComboboxInputGroup className="h-9 w-full lg:w-55">
                <ArrowDownWideNarrow
                  aria-hidden="true"
                  className="size-4 shrink-0 text-muted-foreground"
                />
                <ComboboxInput
                  placeholder="All account types"
                  aria-label="Filter by account type"
                />
                <ComboboxTrigger aria-label="Account type options" />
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
            {selectedIds.length > 0 && (
              <button type="button" onClick={() => setSelectedIds([])} className="self-start rounded-md px-2 py-2 text-xs font-medium text-primary transition-colors hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring lg:self-center">
                {selectedIds.length} selected · Clear
              </button>
            )}
            <div className="flex items-center gap-3 text-xs text-muted-foreground lg:ml-auto">
              <span aria-live="polite">{firstVisible}–{lastVisible} of {orderedRows.length}</span>
              <div className="flex items-center gap-1">
                <Button type="button" variant="ghost" size="icon-sm" aria-label="Previous page" disabled={currentPage <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))}>
                  <ChevronLeft aria-hidden="true" />
                </Button>
                <span className="min-w-12 text-center text-foreground">{currentPage} / {pageCount}</span>
                <Button type="button" variant="ghost" size="icon-sm" aria-label="Next page" disabled={currentPage >= pageCount} onClick={() => setPage((value) => Math.min(pageCount, value + 1))}>
                  <ChevronRight aria-hidden="true" />
                </Button>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-left text-sm">
              <thead className="bg-background/70 text-xs font-medium text-muted-foreground">
                <tr className="border-b border-border">
                  <th scope="col" className="w-12 px-4 py-3.5">
                    <Checkbox
                      aria-label="Select all accounts on this page"
                      checked={allVisibleSelected}
                      indeterminate={someVisibleSelected && !allVisibleSelected}
                      onCheckedChange={toggleAllVisible}
                    />
                  </th>
                  <th scope="col" className="min-w-64 px-4 py-3.5 font-medium">Name</th>
                  {visibleColumns.map((column) => {
                    const meta = COLUMN_META.get(column)
                    return (
                      <th
                        key={column}
                        scope="col"
                        className={`px-4 py-3.5 font-medium ${meta?.align === "right" ? "text-right" : ""}`}
                      >
                        {column === "detailType" ? (
                          <span className="inline-flex items-center gap-2">
                            {meta?.label}{" "}
                            <ArrowUpDown aria-hidden="true" className="size-3.5" />
                          </span>
                        ) : (
                          meta?.label
                        )}
                      </th>
                    )
                  })}
                  <th scope="col" className="min-w-40 px-4 py-3.5 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/80">
                {visibleRows.map(({ account, depth }) => {
                  const childCount = visibleChildren(account).length
                  const isOpen = !collapsedIds.has(account.id)
                  return (
                  <tr key={account.id} className="group transition-colors hover:bg-accent/30">
                    <td className={`px-4 ${cellPad}`}>
                      <Checkbox
                        aria-label={`Select ${account.name}`}
                        checked={selectedIds.includes(account.id)}
                        onCheckedChange={() => setSelectedIds((ids) => ids.includes(account.id) ? ids.filter((id) => id !== account.id) : [...ids, account.id])}
                      />
                    </td>
                    <td
                      className={`px-4 font-medium text-foreground ${cellPad}`}
                      style={depth > 0 ? { paddingLeft: `${1 + depth * 1.25}rem` } : undefined}
                    >
                      <span className="flex items-center gap-2">
                        {childCount > 0 ? (
                          <button
                            type="button"
                            onClick={() => toggleCollapsed(account.id)}
                            aria-label={`${isOpen ? "Collapse" : "Expand"} ${account.name}`}
                            aria-expanded={isOpen}
                            className="inline-flex size-5 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                          >
                            <ChevronRight
                              aria-hidden="true"
                              className={`size-3.5 transition-transform ${isOpen ? "rotate-90" : ""}`}
                            />
                          </button>
                        ) : (
                          <span className="size-5 shrink-0" />
                        )}
                        {account.isSubaccount && <CornerDownRight aria-label="Subaccount" className="size-3.5 shrink-0 text-muted-foreground" />}
                        {account.name.length > 30 ? (
                          <Tooltip>
                            <TooltipTrigger
                              render={
                                <span className="block max-w-72 truncate text-left" />
                              }
                            >
                              {account.name}
                            </TooltipTrigger>
                            <TooltipContent>{account.name}</TooltipContent>
                          </Tooltip>
                        ) : (
                          <span className="truncate">{account.name}</span>
                        )}
                      </span>
                    </td>
                    {visibleColumns.map((column) => (
                      <td
                        key={column}
                        className={`px-4 ${cellPad} ${COLUMN_META.get(column)?.align === "right" ? "text-right" : ""}`}
                      >
                        {renderColumnCell(account, column)}
                      </td>
                    ))}
                    <td className={`px-4 ${cellPad} text-right`}>
                      <div className="flex items-center justify-end gap-1">
                        <button type="button" onClick={() => setRegisterAccount(account)} className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
                          View register <ChevronDown aria-hidden="true" className="size-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                  )
                })}
                {visibleRows.length === 0 && (
                  <tr>
                    <td colSpan={3 + visibleColumns.length} className="px-4 py-14 text-center text-sm text-muted-foreground">
                      No accounts match those filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="flex flex-col gap-3 border-t border-border px-4 py-3.5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <p>Showing {firstVisible}–{lastVisible} of {orderedRows.length} accounts</p>
            <div className="flex items-center gap-1 self-end sm:self-auto">
              <Button type="button" variant="ghost" size="sm" disabled={currentPage <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))}>
                <ChevronLeft data-icon="inline-start" /> Previous
              </Button>
              <Button type="button" variant="ghost" size="sm" disabled={currentPage >= pageCount} onClick={() => setPage((value) => Math.min(pageCount, value + 1))}>
                Next <ChevronRight data-icon="inline-end" />
              </Button>
            </div>
          </div>
        </section>

        <CoaCustomizeDialog
          open={customizeOpen}
          onOpenChange={setCustomizeOpen}
          settings={view}
          onChange={(patch) => {
            updateView(patch)
            if (patch.pageSize) setPage(1)
          }}
        />

        <Dialog
          open={registerAccount !== null}
          onOpenChange={(open) => {
            if (!open) setRegisterAccount(null)
          }}
        >
          <DialogContent>
            <DialogHeader>
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
                Register preview
              </p>
              <DialogTitle>{registerAccount?.name}</DialogTitle>
              <DialogDescription>
                {registerAccount?.code || "No account number"} · {registerAccount?.detailType}
              </DialogDescription>
            </DialogHeader>
            <div className="rounded-lg border border-border bg-background px-4 py-5 text-sm text-muted-foreground">
              No transaction activity is included in this sample register.
            </div>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  )
}