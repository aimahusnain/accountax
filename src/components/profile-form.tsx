"use client"

import { useState } from "react"
import { User } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { toast } from "@/components/ui/toast"

export function ProfileForm({
  name,
  email,
  roleLabel,
  companyName,
  hasPassword,
}: {
  name: string
  email: string
  roleLabel: string
  companyName?: string | null
  hasPassword: boolean
}) {
  const [displayName, setDisplayName] = useState(name)
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [saving, setSaving] = useState(false)

  async function save() {
    if (saving) return

    const nameChanged = displayName.trim() !== name
    const wantsPasswordChange = newPassword.length > 0

    if (!nameChanged && !wantsPasswordChange) {
      toast.add({
        title: "Nothing to save",
        description: "Make a change first.",
        type: "error",
      })
      return
    }
    if (wantsPasswordChange && newPassword !== confirmPassword) {
      toast.add({
        title: "Passwords do not match",
        type: "error",
      })
      return
    }

    setSaving(true)
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...(nameChanged ? { name: displayName.trim() } : {}),
        ...(wantsPasswordChange
          ? { currentPassword, newPassword }
          : {}),
      }),
    })
    const data = await res.json().catch(() => null)
    setSaving(false)

    if (!res.ok) {
      toast.add({
        title: "Could not save profile",
        description: data?.error ?? "Try again",
        type: "error",
      })
      return
    }

    toast.add({
      title: "Profile saved",
      description: "Your changes are now live.",
      type: "success",
    })
    setCurrentPassword("")
    setNewPassword("")
    setConfirmPassword("")
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <User aria-hidden="true" className="size-4 text-muted-foreground" />
          Profile settings
        </h2>
        <p className="mt-1 text-[13px] text-muted-foreground">
          Update your name and password.
        </p>
      </div>

      <section className="rounded-2xl border border-border bg-card p-5">
        <FieldGroup className="grid gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="profile-name">Name</FieldLabel>
            <Input
              id="profile-name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              autoComplete="name"
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="profile-email">Email</FieldLabel>
            <Input id="profile-email" value={email} disabled />
          </Field>
          <Field>
            <FieldLabel htmlFor="profile-role">Role</FieldLabel>
            <Input id="profile-role" value={roleLabel} disabled />
          </Field>
          <Field>
            <FieldLabel htmlFor="profile-company">Company</FieldLabel>
            <Input
              id="profile-company"
              value={companyName ?? "No company"}
              disabled
            />
          </Field>
        </FieldGroup>

        <div className="mt-6 border-t border-border pt-5">
          <h3 className="text-sm font-semibold text-foreground">
            Change password
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">
            {hasPassword
              ? "Enter your current password to set a new one."
              : "Your account has no password yet — set one to enable email sign-in."}
          </p>
          <FieldGroup className="mt-4 grid gap-4 sm:grid-cols-3">
            {hasPassword && (
              <Field>
                <FieldLabel htmlFor="profile-current-password">
                  Current password
                </FieldLabel>
                <Input
                  id="profile-current-password"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  autoComplete="current-password"
                />
              </Field>
            )}
            <Field>
              <FieldLabel htmlFor="profile-new-password">
                New password
              </FieldLabel>
              <Input
                id="profile-new-password"
                type="password"
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                autoComplete="new-password"
                placeholder="At least 8 characters"
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="profile-confirm-password">
                Confirm new password
              </FieldLabel>
              <Input
                id="profile-confirm-password"
                type="password"
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
              />
            </Field>
          </FieldGroup>
        </div>

        <div className="mt-5 flex justify-end">
          <Button type="button" onClick={save} disabled={saving}>
            {saving ? "Saving…" : "Save changes"}
          </Button>
        </div>
      </section>
    </div>
  )
}
