"use client"

import { useState } from "react"
import { LifeBuoy } from "lucide-react"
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
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"

const CATEGORIES = [
  { value: "General question", label: "General question" },
  { value: "Bug report", label: "Bug report" },
  { value: "Feature request", label: "Feature request" },
  { value: "Billing", label: "Billing" },
] as const

export function SupportForm({
  name,
  email,
  companyName,
}: {
  name: string
  email: string
  companyName?: string | null
}) {
  const [sending, setSending] = useState(false)
  const [category, setCategory] = useState<string>(CATEGORIES[0].value)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (sending) return
    setSending(true)

    const data = new FormData(event.currentTarget)
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        email,
        companyCode: companyName ?? "",
        category,
        subject: data.get("subject"),
        message: data.get("message"),
      }),
    })
    const body = await res.json().catch(() => null)
    setSending(false)

    if (!res.ok) {
      toast.add({
        title: "Could not send message",
        description: body?.error ?? "Try again in a moment.",
        type: "error",
      })
      return
    }

    toast.add({
      title: "Message sent",
      description: "Our support team will get back to you within a day.",
      type: "success",
    })
    event.currentTarget.reset()
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div>
        <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <LifeBuoy aria-hidden="true" className="size-4 text-muted-foreground" />
          Contact support
        </h2>
        <p className="mt-1 text-[13px] text-muted-foreground">
          Sending as {email}
          {companyName ? ` · ${companyName}` : ""}. We reply within a day.
        </p>
      </div>

      <section className="rounded-2xl border border-border bg-card p-5">
        <FieldGroup className="grid gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="support-category">Category</FieldLabel>
            <Combobox
              items={CATEGORIES.map((c) => c.value)}
              value={category}
              onValueChange={(value) => {
                if (value) setCategory(value)
              }}
            >
              <ComboboxInputGroup>
                <ComboboxInput
                  id="support-category"
                  placeholder="Select a category"
                />
                <ComboboxTrigger aria-label="Category options" />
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
          <Field>
            <FieldLabel htmlFor="support-subject">Subject</FieldLabel>
            <Input
              id="support-subject"
              name="subject"
              required
              maxLength={200}
              placeholder="e.g. Can't import bank transactions"
            />
          </Field>
          <Field className="sm:col-span-2">
            <FieldLabel htmlFor="support-message">Message</FieldLabel>
            <Textarea
              id="support-message"
              name="message"
              required
              rows={6}
              placeholder="Describe what you need help with…"
            />
          </Field>
        </FieldGroup>
        <div className="mt-5 flex justify-end">
          <Button type="submit" disabled={sending}>
            {sending ? "Sending…" : "Send message"}
          </Button>
        </div>
      </section>
    </form>
  )
}
