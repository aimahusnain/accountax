"use client"

import { useCallback, useMemo, useSyncExternalStore } from "react"

export type TableColumnMeta<T extends string> = {
  id: T
  label: string
  align?: "right"
}

export type TableDensity = "cozy" | "compact"

export type TableViewSettings<T extends string> = {
  pageSize: number
  density: TableDensity
  columnOrder: T[]
  hiddenColumns: T[]
}

export const TABLE_PAGE_SIZES = [25, 50, 75, 100] as const

export function useTableViewSettings<T extends string>(
  storageKey: string,
  columns: readonly TableColumnMeta<T>[],
  defaultHidden: T[] = []
) {
  const viewEvent = `${storageKey}-change`

  const parseView = useCallback(
    (raw: string | null): TableViewSettings<T> => {
      const fallback: TableViewSettings<T> = {
        pageSize: 25,
        density: "cozy",
        columnOrder: columns.map((c) => c.id),
        hiddenColumns: [...defaultHidden],
      }
      if (!raw) return fallback
      try {
        const parsed = JSON.parse(raw) as Partial<TableViewSettings<T>>
        const validIds = new Set<string>(columns.map((c) => c.id))
        const savedOrder = Array.isArray(parsed.columnOrder)
          ? parsed.columnOrder.filter(
              (id): id is T => typeof id === "string" && validIds.has(id)
            )
          : []
        // Append columns added since the prefs were saved.
        const columnOrder = [
          ...savedOrder,
          ...columns.map((c) => c.id).filter((id) => !savedOrder.includes(id)),
        ]
        const hiddenColumns = Array.isArray(parsed.hiddenColumns)
          ? parsed.hiddenColumns.filter(
              (id): id is T => typeof id === "string" && validIds.has(id)
            )
          : fallback.hiddenColumns
        const pageSize = TABLE_PAGE_SIZES.includes(
          parsed.pageSize as (typeof TABLE_PAGE_SIZES)[number]
        )
          ? (parsed.pageSize as number)
          : fallback.pageSize
        const density =
          parsed.density === "compact" || parsed.density === "cozy"
            ? parsed.density
            : fallback.density
        return { pageSize, density, columnOrder, hiddenColumns }
      } catch {
        return fallback
      }
    },
    [columns, defaultHidden]
  )

  const subscribe = useCallback(
    (callback: () => void) => {
      window.addEventListener("storage", callback)
      window.addEventListener(viewEvent, callback)
      return () => {
        window.removeEventListener("storage", callback)
        window.removeEventListener(viewEvent, callback)
      }
    },
    [viewEvent]
  )

  const raw = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(storageKey),
    () => null
  )
  const settings = useMemo(() => parseView(raw), [parseView, raw])

  const update = useCallback(
    (patch: Partial<TableViewSettings<T>>) => {
      const next = { ...parseView(localStorage.getItem(storageKey)), ...patch }
      localStorage.setItem(storageKey, JSON.stringify(next))
      window.dispatchEvent(new Event(viewEvent))
    },
    [parseView, storageKey, viewEvent]
  )

  return { settings, update }
}
