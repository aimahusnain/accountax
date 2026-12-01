"use client"

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react"
import { Building2, UserPlus, Users } from "lucide-react"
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
  pending: boolean
  invitedAt: string | null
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
    setRoleLabel("")
    setCompanyName("")
    setFormError(null)
  }

  async function inviteUser(event: FormEvent<HTMLFormElement>) {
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
        role: role ?? "viewer",
        companyId: isSuperAdmin
          ? companies.find((c) => c.name === companyName)?.id ?? null
          : actor.companyId,
      }),
    })
    const data = await res.json()
    setSaving(false)

    if (!res.ok) {
      setFormError(data.error ?? "Could not send invitation")
      return
    }

    toast.add({
      title: "Invitation sent",
      description: `${data.user.email} will get an email to join.`,
      type: "success",
    })
    setSheetOpen(false)
    resetForm()
    void load()
  }

  async function resendInvite(userId: string) {
    const res = await fetch(`/api/admin/users/${userId}/resend`, {
      method: "POST",
    })
    const data = await res.json().catch(() => null)
    if (!res.ok) {
      toast.add({
        title: "Could not resend invite",
        description: data?.error ?? "Try again",
        type: "error",
      })
      return
    }
    toast.add({ title: "Invitation resent", type: "success" })
  }

  async function revokeInvite(userId: string) {
    const res = await fetch(`/api/admin/users/${userId}`, {
      method: "DELETE",
    })
    const data = await res.json().catch(() => null)
    if (!res.ok) {
      toast.add({
        title: "Could not revoke invite",
        description: data?.error ?? "Try again",
        type: "error",
      })
      return
    }
    toast.add({ title: "Invitation revoked", type: "success" })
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

  const pendingUsers = users.filter((u) => u.pending)
  const activeUsers = users.filter((u) => !u.pending)
  const formatInvitedAt = (value: string | null) =>
    value ? new Date(value).toLocaleDateString() : "—"

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <Users aria-hidden="true" className="size-4 text-muted-foreground" />
            Team &amp; roles
          </h2>
          <p className="mt-1 text-[13px] text-muted-foreground">
            {activeUsers.length} member{activeUsers.length === 1 ? "" : "s"}
            {pendingUsers.length > 0 &&
              ` · ${pendingUsers.length} invitation${pendingUsers.length === 1 ? "" : "s"} pending`}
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
            <UserPlus data-icon="inline-start" /> Invite user
          </Button>
        </div>
      </div>

      {!loading && !loadError && pendingUsers.length > 0 && (
        <section className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="border-b border-border px-4 py-3">
            <h3 className="text-sm font-semibold text-foreground">
              Pending invitations
            </h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              These people haven&apos;t accepted their invite yet.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  <th scope="col" className="px-4 py-3">Name</th>
                  <th scope="col" className="px-4 py-3">Email</th>
                  <th scope="col" className="px-4 py-3">Company</th>
                  <th scope="col" className="px-4 py-3">Role</th>
                  <th scope="col" className="px-4 py-3">Invited</th>
                  <th scope="col" className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/80">
                {pendingUsers.map((user) => (
                  <tr
                    key={user.id}
                    className="transition-colors hover:bg-accent/30"
                  >
                    <td className="px-4 py-3 font-medium text-foreground">
                      {user.name ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {user.email ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {user.companyName ?? "No company"}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center rounded-full border border-border px-2.5 py-1 text-xs font-medium text-foreground">
                        {ROLE_LABELS[user.role as Role] ?? user.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {formatInvitedAt(user.invitedAt)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => void resendInvite(user.id)}
                        >
                          Resend
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:text-destructive"
                          onClick={() => void revokeInvite(user.id)}
                        >
                          Revoke
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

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
        ) : activeUsers.length === 0 ? (
          <p className="px-4 py-14 text-center text-sm text-muted-foreground">
            No team members yet. Invite your first teammate.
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
                {activeUsers.map((user) => {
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
            <SheetTitle>Invite user</SheetTitle>
            <SheetDescription>
              We&apos;ll email them a link to set their password and join as{" "}
              {isSuperAdmin ? "the chosen role and company" : "a member of your company"}.
            </SheetDescription>
          </SheetHeader>
          <form onSubmit={inviteUser} className="flex flex-1 flex-col gap-4 overflow-y-auto px-4">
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
                {saving ? "Sending…" : "Send invitation"}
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
