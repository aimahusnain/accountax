"use client"

import { useState } from "react"
import { GripVertical } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Field, FieldLabel } from "@/components/ui/field"
import {
  TABLE_PAGE_SIZES,
  type TableColumnMeta,
  type TableDensity,
  type TableViewSettings,
} from "@/components/table-view-settings"

export function TableCustomizeDialog<T extends string>({
  open,
  onOpenChange,
  settings,
  columns,
  onChange,
  description = "Choose what appears in the table. Saved on this device.",
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  settings: TableViewSettings<T>
  columns: readonly TableColumnMeta<T>[]
  onChange: (patch: Partial<TableViewSettings<T>>) => void
  description?: string
}) {
  const [dragIndex, setDragIndex] = useState<number | null>(null)
  const labels = new Map(columns.map((c) => [c.id, c.label]))

  function moveColumn(from: number, to: number) {
    if (from === to) return
    const next = [...settings.columnOrder]
    const [item] = next.splice(from, 1)
    next.splice(to, 0, item)
    onChange({ columnOrder: next })
  }

  function toggleColumn(id: T, visible: boolean) {
    onChange({
      hiddenColumns: visible
        ? settings.hiddenColumns.filter((c) => c !== id)
        : [...new Set([...settings.hiddenColumns, id])],
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Customize</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-5">
          <Field>
            <FieldLabel>Page size</FieldLabel>
            <div className="flex gap-1.5">
              {TABLE_PAGE_SIZES.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => onChange({ pageSize: size })}
                  className={`h-8 flex-1 rounded-lg border text-xs font-medium transition-colors ${
                    settings.pageSize === size
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border text-muted-foreground hover:bg-accent hover:text-foreground"
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </Field>

          <Field>
            <FieldLabel>Row density</FieldLabel>
            <div className="flex gap-1.5">
              {(["cozy", "compact"] as TableDensity[]).map((density) => (
                <button
                  key={density}
                  type="button"
                  onClick={() => onChange({ density })}
                  className={`h-8 flex-1 rounded-lg border text-xs font-medium capitalize transition-colors ${
                    settings.density === density
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border text-muted-foreground hover:bg-accent hover:text-foreground"
                  }`}
                >
                  {density}
                </button>
              ))}
            </div>
          </Field>

          <Field>
            <FieldLabel>Columns</FieldLabel>
            <p className="text-xs text-muted-foreground">
              Drag to change the order of columns.
            </p>
            <ul className="mt-2 flex flex-col gap-1">
              {settings.columnOrder.map((id, index) => {
                const visible = !settings.hiddenColumns.includes(id)
                return (
                  <li
                    key={id}
                    draggable
                    onDragStart={() => setDragIndex(index)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      if (dragIndex !== null) moveColumn(dragIndex, index)
                      setDragIndex(null)
                    }}
                    onDragEnd={() => setDragIndex(null)}
                    className={`flex items-center gap-2.5 rounded-lg border border-border bg-background px-2.5 py-2 text-sm transition-colors ${
                      dragIndex === index ? "opacity-50" : ""
                    }`}
                  >
                    <GripVertical
                      aria-hidden="true"
                      className="size-4 shrink-0 cursor-grab text-muted-foreground/60"
                    />
                    <Checkbox
                      aria-label={`Show ${labels.get(id)}`}
                      checked={visible}
                      onCheckedChange={(checked) =>
                        toggleColumn(id, checked === true)
                      }
                    />
                    <span
                      className={`flex-1 ${visible ? "text-foreground" : "text-muted-foreground"}`}
                    >
                      {labels.get(id)}
                    </span>
                  </li>
                )
              })}
            </ul>
          </Field>
        </div>

        <div className="flex justify-end">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Done
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
