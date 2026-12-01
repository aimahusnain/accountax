"use client"

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react"
import { Building2, Plus, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { toast } from "@/components/ui/toast"
import {
  canAssignRole,
  ROLE_LABELS,
  ROLES,
  type Role,
} from "@/lib/rbac"

type TeamUser = {
  id: string
  name: string | null
  email: string | null
  role: string
  companyId: string | null
  companyName: string | null
}

type Company = { id: string; name: string }

type Actor = {
  id: string
  role: string
  companyId: string | null
}

const NO_COMPANY = "__none__"

export function TeamManager({ actor }: { actor: Actor }) {
  const [users, setUsers] = useState<TeamUser[]>([])
  const [companies, setCompanies] = useState<Company[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  const [sheetOpen, setSheetOpen] = useState(false)
  const [companyDialogOpen, setCompanyDialogOpen] = useState(false)
  const [newCompanyName, setNewCompanyName] = useState("")
  const [creatingCompany, setCreatingCompany] = useState(false)

  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [roleLabel, setRoleLabel] = useState("")
  const [companyName, setCompanyName] = useState("")
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const isSuperAdmin = actor.role === "super_admin"

  const roleOptions = useMemo(
    () =>
      ROLES.filter((role) => canAssignRole(actor.role, role)).map(
        (role) => ROLE_LABELS[role]
      ),
    [actor.role]
  )

  const labelToRole = useMemo(() => {
    const map = new Map<string, Role>()
    for (const role of ROLES) map.set(ROLE_LABELS[role], role)
    return map
  }, [])

  const companyOptions = useMemo(
    () => [NO_COMPANY, ...companies.map((c) => c.name)],
    [companies]
  )

  const load = useCallback(async () => {
    setLoading(true)
    setLoadError(null)
    try {
      const [usersRes, companiesRes] = await Promise.all([
        fetch("/api/admin/users"),
        fetch("/api/admin/companies"),
      ])
      const usersData = await usersRes.json()
      const companiesData = await companiesRes.json()
      if (!usersRes.ok) throw new Error(usersData.error ?? "Failed to load users")
      if (!companiesRes.ok)
        throw new Error(companiesData.error ?? "Failed to load companies")
      setUsers(usersData.users)
      setCompanies(companiesData.companies)
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Failed to load")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const timeout = setTimeout(() => void load(), 0)
    return () => clearTimeout(timeout)
  }, [load])

  async function updateUser(
    userId: string,
    patch: { role?: Role; companyId?: string | null }
  ) {
    setUpdatingId(userId)
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? "Update failed")

      setUsers((current) =>
        current.map((u) =>
          u.id === userId
            ? {
                ...u,
                role: data.user.role,
                companyId: data.user.companyId,
                companyName:
                  companies.find((c) => c.id === data.user.companyId)?.name ??
                  null,
              }
            : u
        )
      )
      toast.add({
        title: "User updated",
        description: `${data.user.name ?? data.user.email} was updated.`,
        type: "success",
      })
    } catch (error) {
      toast.add({
        title: "Update failed",
        description: error instanceof Error ? error.message : "Try again",
        type: "error",
      })
    } finally {
      setUpdatingId(null)
    }
  }

  function assignableRolesFor(target: TeamUser): Role[] {
    return ROLES.filter(
      (role) =>
        role !== target.role &&
        canAssignRole(actor.role, role) &&
        !(target.role === "super_admin" && actor.role !== "super_admin")
    )
  }

  function resetForm() {
    setName("")
    setEmail("")
    setPassword("")
    setRoleLabel("")
    setCompanyName("")
    setFormError(null)
  }

  async function createUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving) return
    setSaving(true)
    setFormError(null)

    const role = roleLabel ? labelToRole.get(roleLabel) : undefined
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: name.trim(),
        email: email.trim(),
        password,
        role: role ?? "viewer",
        companyId: isSuperAdmin
          ? companies.find((c) => c.name === companyName)?.id ?? null
          : actor.companyId,
      }),
    })
    const data = await res.json()
    setSaving(false)

    if (!res.ok) {
      setFormError(data.error ?? "Could not create user")
      return
    }

    toast.add({
      title: "User created",
      description: `${data.user.name} can now sign in.`,
      type: "success",
    })
    setSheetOpen(false)
    resetForm()
    void load()
  }

  async function createCompany(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = newCompanyName.trim()
    if (!trimmed || creatingCompany) return
    setCreatingCompany(true)

    const res = await fetch("/api/admin/companies", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: trimmed }),
    })
    const data = await res.json()
    setCreatingCompany(false)

    if (!res.ok) {
      toast.add({
        title: "Could not create company",
        description: data.error ?? "Try again",
        type: "error",
      })
      return
    }

    toast.add({ title: "Company created", type: "success" })
    setCompanyDialogOpen(false)
    setNewCompanyName("")
    void load()
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <Users aria-hidden="true" className="size-4 text-muted-foreground" />
            Team &amp; roles
          </h2>
          <p className="mt-1 text-[13px] text-muted-foreground">
            {users.length} user{users.length === 1 ? "" : "s"}
            {isSuperAdmin ? " across all companies" : " in your company"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setCompanyDialogOpen(true)}
          >
            <Building2 data-icon="inline-start" /> New company
          </Button>
          <Button type="button" size="sm" onClick={() => setSheetOpen(true)}>
            <Plus data-icon="inline-start" /> Add user
          </Button>
        </div>
      </div>

      <section className="overflow-hidden rounded-2xl border border-border bg-card">
        {loading ? (
          <p className="px-4 py-14 text-center text-sm text-muted-foreground">
            Loading team…
          </p>
        ) : loadError ? (
          <div className="px-4 py-14 text-center">
            <p className="text-sm text-destructive">{loadError}</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-3"
              onClick={() => void load()}
            >
              Retry
            </Button>
          </div>
        ) : users.length === 0 ? (
          <p className="px-4 py-14 text-center text-sm text-muted-foreground">
            No users yet. Add your first team member.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  <th scope="col" className="px-4 py-3">Name</th>
                  <th scope="col" className="px-4 py-3">Email</th>
                  <th scope="col" className="px-4 py-3">Company</th>
                  <th scope="col" className="px-4 py-3">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/80">
                {users.map((user) => {
                  const isSelf = user.id === actor.id
                  const canEditRole =
                    !isSelf &&
                    assignableRolesFor(user).length > 0 &&
                    updatingId !== user.id
                  const roleLabelFor =
                    ROLE_LABELS[user.role as Role] ?? user.role

                  return (
                    <tr
                      key={user.id}
                      className="transition-colors hover:bg-accent/30"
                    >
                      <td className="px-4 py-3 font-medium text-foreground">
                        {user.name ?? "—"}
                        {isSelf && (
                          <span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
                            You
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {user.email ?? "—"}
                      </td>
                      <td className="px-4 py-3">
                        {isSuperAdmin ? (
                          <DropdownMenu>
                            <DropdownMenuTrigger
                              disabled={updatingId === user.id}
                              className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-accent disabled:opacity-50"
                            >
                              {user.companyName ?? "No company"}
                              <span aria-hidden="true">▾</span>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="start">
                              <DropdownMenuItem
                                onClick={() =>
                                  updateUser(user.id, { companyId: null })
                                }
                              >
                                No company
                              </DropdownMenuItem>
                              {companies.map((company) => (
                                <DropdownMenuItem
                                  key={company.id}
                                  onClick={() =>
                                    updateUser(user.id, {
                                      companyId: company.id,
                                    })
                                  }
                                >
                                  {company.name}
                                </DropdownMenuItem>
                              ))}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        ) : (
                          <span className="text-muted-foreground">
                            {user.companyName ?? "No company"}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {canEditRole ? (
                          <DropdownMenu>
                            <DropdownMenuTrigger
                              disabled={updatingId === user.id}
                              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-accent disabled:opacity-50"
                            >
                              {roleLabelFor}
                              <span aria-hidden="true">▾</span>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="start">
                              {assignableRolesFor(user).map((role) => (
                                <DropdownMenuItem
                                  key={role}
                                  onClick={() =>
                                    updateUser(user.id, { role })
                                  }
                                >
                                  {ROLE_LABELS[role]}
                                </DropdownMenuItem>
                              ))}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        ) : (
                          <span className="inline-flex items-center rounded-full border border-border px-2.5 py-1 text-xs font-medium text-foreground">
                            {roleLabelFor}
                          </span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <Sheet
        open={sheetOpen}
        onOpenChange={(open) => {
          setSheetOpen(open)
          if (!open) resetForm()
        }}
      >
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Add user</SheetTitle>
            <SheetDescription>
              Create a login for a team member and assign their role
              {isSuperAdmin ? " and company" : ""}.
            </SheetDescription>
          </SheetHeader>
          <form onSubmit={createUser} className="flex flex-1 flex-col gap-4 overflow-y-auto px-4">
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="new-user-name">
                  Name <span className="text-destructive">*</span>
                </FieldLabel>
                <Input
                  id="new-user-name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jane Doe"
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="new-user-email">
                  Email <span className="text-destructive">*</span>
                </FieldLabel>
                <Input
                  id="new-user-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="jane@example.com"
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="new-user-password">
                  Password <span className="text-destructive">*</span>
                </FieldLabel>
                <Input
                  id="new-user-password"
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="new-user-role">Role</FieldLabel>
                <Combobox
                  items={roleOptions}
                  value={roleLabel}
                  onValueChange={(value) => {
                    if (value) setRoleLabel(value)
                  }}
                >
                  <ComboboxInputGroup>
                    <ComboboxInput
                      id="new-user-role"
                      placeholder="Select role"
                    />
                    <ComboboxTrigger aria-label="Role options" />
                  </ComboboxInputGroup>
                  <ComboboxContent>
                    <ComboboxList>
                      {(option: string) => (
                        <ComboboxItem key={option} value={option}>
                          {option}
                        </ComboboxItem>
                      )}
                    </ComboboxList>
                  </ComboboxContent>
                </Combobox>
              </Field>
              {isSuperAdmin && (
                <Field>
                  <FieldLabel htmlFor="new-user-company">Company</FieldLabel>
                  <Combobox
                    items={companyOptions}
                    value={companyName || NO_COMPANY}
                    onValueChange={(value) => {
                      setCompanyName(!value || value === NO_COMPANY ? "" : value)
                    }}
                  >
                    <ComboboxInputGroup>
                      <ComboboxInput
                        id="new-user-company"
                        placeholder="No company"
                      />
                      <ComboboxTrigger aria-label="Company options" />
                    </ComboboxInputGroup>
                    <ComboboxContent>
                      <ComboboxList>
                        {(option: string) => (
                          <ComboboxItem key={option} value={option}>
                            {option === NO_COMPANY ? "No company" : option}
                          </ComboboxItem>
                        )}
                      </ComboboxList>
                    </ComboboxContent>
                  </Combobox>
                </Field>
              )}
            </FieldGroup>
            {formError && (
              <p className="text-sm text-destructive">{formError}</p>
            )}
            <SheetFooter className="mt-auto">
              <Button type="submit" disabled={saving}>
                {saving ? "Creating…" : "Create user"}
              </Button>
            </SheetFooter>
          </form>
        </SheetContent>
      </Sheet>

      <Dialog open={companyDialogOpen} onOpenChange={setCompanyDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New company</DialogTitle>
            <DialogDescription>
              Companies group users and their books. You can assign users to a
              company from the table above.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={createCompany} className="flex flex-col gap-4">
            <Field>
              <FieldLabel htmlFor="new-company-name">
                Company name <span className="text-destructive">*</span>
              </FieldLabel>
              <Input
                id="new-company-name"
                required
                value={newCompanyName}
                onChange={(e) => setNewCompanyName(e.target.value)}
                placeholder="Acme Inc"
              />
            </Field>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setCompanyDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={creatingCompany}>
                {creatingCompany ? "Creating…" : "Create"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
