"use client"

import { useState } from "react"
import { Settings2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { toast } from "@/components/ui/toast"

export type SettingField = {
  key: string
  label: string
  description: string
  min: number
  max: number
  value: number
}

export function SettingsForm({ fields }: { fields: SettingField[] }) {
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(fields.map((f) => [f.key, String(f.value)]))
  )
  const [saving, setSaving] = useState(false)

  async function save() {
    if (saving) return
    setSaving(true)
    const settings: Record<string, number> = {}
    for (const field of fields) {
      settings[field.key] = Number(values[field.key])
    }

    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ settings }),
    })
    const data = await res.json()
    setSaving(false)

    if (!res.ok) {
      toast.add({
        title: "Could not save settings",
        description: data.error ?? "Try again",
        type: "error",
      })
      return
    }

    toast.add({
      title: "Settings saved",
      description: "Your limits are now enforced across the app.",
      type: "success",
    })
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <Settings2 aria-hidden="true" className="size-4 text-muted-foreground" />
          Platform limits
        </h2>
        <p className="mt-1 text-[13px] text-muted-foreground">
          Control what staff can enter so data stays clean. Limits are enforced
          in forms and on the server.
        </p>
      </div>

      <section className="rounded-2xl border border-border bg-card p-5">
        <FieldGroup className="grid gap-4 sm:grid-cols-2">
          {fields.map((field) => (
            <Field key={field.key}>
              <FieldLabel htmlFor={`setting-${field.key}`}>
                {field.label}
              </FieldLabel>
              <Input
                id={`setting-${field.key}`}
                type="number"
                min={field.min}
                max={field.max}
                value={values[field.key] ?? ""}
                onChange={(e) =>
                  setValues((v) => ({ ...v, [field.key]: e.target.value }))
                }
              />
              <p className="text-xs text-muted-foreground">
                {field.description} ({field.min}–{field.max})
              </p>
            </Field>
          ))}
        </FieldGroup>
        <div className="mt-5 flex justify-end">
          <Button type="button" onClick={save} disabled={saving}>
            {saving ? "Saving…" : "Save limits"}
          </Button>
        </div>
      </section>
    </div>
  )
}
