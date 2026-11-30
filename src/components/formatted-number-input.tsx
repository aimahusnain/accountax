"use client"

import * as React from "react"
import { Input } from "@/components/ui/input"

function sanitize(raw: string): string {
  let value = raw.replace(/[^\d.-]/g, "")
  value = value.replace(/(?!^)-/g, "")
  const dotIndex = value.indexOf(".")
  if (dotIndex !== -1) {
    value =
      value.slice(0, dotIndex + 1) +
      value.slice(dotIndex + 1).replace(/\./g, "")
  }
  return value
}

function formatDisplay(raw: string): string {
  if (!raw || raw === "-" || raw === ".") return raw === "-" ? "" : raw
  const negative = raw.startsWith("-")
  const [intPart, decPart] = raw.replace(/^-/, "").split(".")
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
  const sign = negative ? "-" : ""
  return decPart !== undefined
    ? `${sign}${grouped}.${decPart}`
    : `${sign}${grouped}`
}

type FormattedNumberInputProps = Omit<
  React.ComponentProps<typeof Input>,
  "value" | "onChange" | "type"
> & {
  value: string
  onValueChange: (value: string) => void
}

export function FormattedNumberInput({
  value,
  onValueChange,
  ...props
}: FormattedNumberInputProps) {
  return (
    <Input
      inputMode="decimal"
      value={formatDisplay(value)}
      onChange={(event) => onValueChange(sanitize(event.target.value))}
      {...props}
    />
  )
}
