"use client"

import { useCallback, useMemo, useSyncExternalStore } from "react"

export type CoaColumnId =
  | "code"
  | "accountType"
  | "detailType"
  | "description"
  | "balance"

export const COA_COLUMNS: {
  id: CoaColumnId
  label: string
  align?: "right"
}[] = [
  { id: "code", label: "Account number" },
  { id: "accountType", label: "Account type" },
  { id: "detailType", label: "Detail type" },
  { id: "description", label: "Description" },
  { id: "balance", label: "Balance", align: "right" },
]

export type CoaDensity = "cozy" | "compact"

export type CoaViewSettings = {
  pageSize: number
  density: CoaDensity
  columnOrder: CoaColumnId[]
  hiddenColumns: CoaColumnId[]
}

export const COA_PAGE_SIZES = [25, 50, 75, 100] as const

const STORAGE_KEY = "accountax-coa-view"
const VIEW_EVENT = "accountax-coa-view-change"

const DEFAULT_VIEW: CoaViewSettings = {
  pageSize: 75,
  density: "cozy",
  columnOrder: COA_COLUMNS.map((c) => c.id),
  hiddenColumns: ["description"],
}

const VALID_IDS = new Set<string>(COA_COLUMNS.map((c) => c.id))

function parseView(raw: string | null): CoaViewSettings {
  if (!raw) return DEFAULT_VIEW
  try {
    const parsed = JSON.parse(raw) as Partial<CoaViewSettings>
    const savedOrder = Array.isArray(parsed.columnOrder)
      ? parsed.columnOrder.filter(
          (id): id is CoaColumnId => typeof id === "string" && VALID_IDS.has(id)
        )
      : []
    // Append columns added since the prefs were saved.
    const columnOrder = [
      ...savedOrder,
      ...COA_COLUMNS.map((c) => c.id).filter((id) => !savedOrder.includes(id)),
    ]
    const hiddenColumns = Array.isArray(parsed.hiddenColumns)
      ? parsed.hiddenColumns.filter(
          (id): id is CoaColumnId => typeof id === "string" && VALID_IDS.has(id)
        )
      : DEFAULT_VIEW.hiddenColumns
    const pageSize = COA_PAGE_SIZES.includes(
      parsed.pageSize as (typeof COA_PAGE_SIZES)[number]
    )
      ? (parsed.pageSize as number)
      : DEFAULT_VIEW.pageSize
    const density =
      parsed.density === "compact" || parsed.density === "cozy"
        ? parsed.density
        : DEFAULT_VIEW.density
    return { pageSize, density, columnOrder, hiddenColumns }
  } catch {
    return DEFAULT_VIEW
  }
}

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback)
  window.addEventListener(VIEW_EVENT, callback)
  return () => {
    window.removeEventListener("storage", callback)
    window.removeEventListener(VIEW_EVENT, callback)
  }
}

const getSnapshot = () => localStorage.getItem(STORAGE_KEY)
const getServerSnapshot = () => null

/** Table view preferences persisted in localStorage (per browser). */
export function useCoaViewSettings() {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
  const settings = useMemo(() => parseView(raw), [raw])

  const update = useCallback((patch: Partial<CoaViewSettings>) => {
    const next = { ...parseView(localStorage.getItem(STORAGE_KEY)), ...patch }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    window.dispatchEvent(new Event(VIEW_EVENT))
  }, [])

  return { settings, update }
}
