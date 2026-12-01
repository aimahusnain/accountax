import { eq } from "drizzle-orm"
import { db } from "@/db"
import { appSettings } from "@/db/schema"

// Admin-configurable platform limits. Values are stored as strings in
// app_settings; these defs provide defaults + validation bounds.
export const SETTING_DEFS = {
  "accounts.max_depth": {
    label: "Max subaccount depth",
    description:
      "How many levels of subaccounts are allowed below a top-level account.",
    defaultValue: "6",
    min: 1,
    max: 10,
  },
  "accounts.max_name_length": {
    label: "Max account name length",
    description: "Maximum characters allowed in an account name.",
    defaultValue: "60",
    min: 10,
    max: 200,
  },
  "accounts.max_code_length": {
    label: "Max account number length",
    description: "Maximum characters allowed in an account number.",
    defaultValue: "20",
    min: 4,
    max: 50,
  },
  "accounts.max_description_length": {
    label: "Max description length",
    description: "Maximum characters allowed in an account description.",
    defaultValue: "500",
    min: 50,
    max: 2000,
  },
} as const

export type SettingKey = keyof typeof SETTING_DEFS

export const SETTING_KEYS = Object.keys(SETTING_DEFS) as SettingKey[]

export function isSettingKey(value: unknown): value is SettingKey {
  return typeof value === "string" && value in SETTING_DEFS
}

export function validateSettingValue(
  key: SettingKey,
  raw: unknown
): number | null {
  const def = SETTING_DEFS[key]
  const num = Number(raw)
  if (!Number.isInteger(num) || num < def.min || num > def.max) return null
  return num
}

/** Read one setting; falls back to the defined default. */
export async function getSetting(key: SettingKey): Promise<number> {
  const [row] = await db
    .select({ value: appSettings.value })
    .from(appSettings)
    .where(eq(appSettings.key, key))
    .limit(1)
  const num = Number(row?.value)
  return Number.isFinite(num) ? num : Number(SETTING_DEFS[key].defaultValue)
}

/** Read all settings as key → numeric value (defaults filled in). */
export async function getAllSettings(): Promise<Record<SettingKey, number>> {
  const rows = await db.select().from(appSettings)
  const stored = new Map(rows.map((r) => [r.key, r.value]))
  const result = {} as Record<SettingKey, number>
  for (const key of SETTING_KEYS) {
    const num = Number(stored.get(key))
    result[key] = Number.isFinite(num)
      ? num
      : Number(SETTING_DEFS[key].defaultValue)
  }
  return result
}

/** The limits relevant to the chart of accounts. */
export async function getAccountLimits(): Promise<{
  maxDepth: number
  maxNameLength: number
  maxCodeLength: number
  maxDescriptionLength: number
}> {
  const s = await getAllSettings()
  return {
    maxDepth: s["accounts.max_depth"],
    maxNameLength: s["accounts.max_name_length"],
    maxCodeLength: s["accounts.max_code_length"],
    maxDescriptionLength: s["accounts.max_description_length"],
  }
}
