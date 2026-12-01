"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { signIn } from "next-auth/react"
import { Button } from "@/components/ui/button"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

type InviteInfo = {
  name: string | null
  email: string | null
  role: string
}

export function AcceptInviteForm({ token }: { token: string }) {
  const router = useRouter()
  const [invite, setInvite] = useState<InviteInfo | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [name, setName] = useState("")
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetch(`/api/invite/${encodeURIComponent(token)}`)
      .then(async (res) => {
        const data = await res.json()
        if (!res.ok) throw new Error(data.error ?? "Invalid invitation")
        setInvite(data)
        setName(data.name ?? "")
      })
      .catch((err) =>
        setLoadError(err instanceof Error ? err.message : "Invalid invitation")
      )
  }, [token])

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return
    setError(null)

    if (password !== confirm) {
      setError("Passwords do not match.")
      return
    }

    setSubmitting(true)
    const res = await fetch(`/api/invite/${encodeURIComponent(token)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, password }),
    })
    const data = await res.json().catch(() => null)

    if (!res.ok) {
      setSubmitting(false)
      setError(data?.error ?? "Could not accept the invitation.")
      return
    }

    const result = await signIn("credentials", {
      email: data?.email ?? invite?.email,
      password,
      redirect: false,
    })
    setSubmitting(false)

    if (result?.error) {
      router.push("/sign-in")
      return
    }
    router.push("/dashboard")
    router.refresh()
  }

  return (
    <div className="w-full max-w-md rounded-[14px] border border-black/5 bg-white p-8 text-[#141416] shadow-[0_8px_18px_rgba(0,0,0,0.08)] sm:p-10">
      <Link
        href="/"
        className="inline-flex items-center gap-2.5 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#151515]"
      >
        <span aria-hidden="true" className="size-5 rounded-[6px] bg-[#151515]" />
        <span className="text-[20px] font-semibold tracking-[-0.04em] text-[#151515]">
          AccounTax
        </span>
      </Link>

      <h1 className="mt-8 text-[clamp(1.6rem,4vw,2rem)] leading-tight tracking-tighter text-[#141416]">
        Accept your invitation
      </h1>

      {loadError ? (
        <div className="mt-6">
          <p className="text-sm leading-6 text-[#66676a]">{loadError}</p>
          <Link
            href="/contact"
            className="mt-4 inline-block text-sm font-medium text-[#141416] underline-offset-4 hover:underline"
          >
            Contact support
          </Link>
        </div>
      ) : !invite ? (
        <p className="mt-6 text-sm text-[#66676a]">Loading invitation…</p>
      ) : (
        <>
          <p className="mt-2 text-sm leading-6 text-[#66676a]">
            You&apos;ve been invited to join AccounTax as{" "}
            <span className="font-medium text-[#141416]">{invite.email}</span>.
            Set your name and password to get started.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="invite-name">Name</FieldLabel>
                <Input
                  id="invite-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="name"
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="invite-email">Email</FieldLabel>
                <Input id="invite-email" value={invite.email ?? ""} disabled />
              </Field>
              <Field>
                <FieldLabel htmlFor="invite-password">
                  Password <span className="text-destructive">*</span>
                </FieldLabel>
                <Input
                  id="invite-password"
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  placeholder="At least 8 characters"
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="invite-confirm">
                  Confirm password{" "}
                  <span className="text-destructive">*</span>
                </FieldLabel>
                <Input
                  id="invite-confirm"
                  type="password"
                  required
                  minLength={8}
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  autoComplete="new-password"
                />
              </Field>
            </FieldGroup>

            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}

            <Button type="submit" disabled={submitting} className="mt-2">
              {submitting ? "Creating account…" : "Create account"}
            </Button>
          </form>
        </>
      )}
    </div>
  )
}
