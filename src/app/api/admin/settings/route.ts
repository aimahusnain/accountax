import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { db } from "@/db"
import { appSettings } from "@/db/schema"
import { hasPermission } from "@/lib/rbac"
import {
  getAllSettings,
  isSettingKey,
  SETTING_DEFS,
  validateSettingValue,
} from "@/lib/settings"

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  if (!hasPermission(session.user.role, "company:manage")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const values = await getAllSettings()
  return NextResponse.json({
    settings: Object.entries(SETTING_DEFS).map(([key, def]) => ({
      key,
      ...def,
      value: values[key as keyof typeof values],
    })),
  })
}

export async function PATCH(req: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  if (!hasPermission(session.user.role, "company:manage")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const body = await req.json().catch(() => null)
  const updates = body?.settings
  if (!updates || typeof updates !== "object") {
    return NextResponse.json({ error: "settings object required" }, { status: 400 })
  }

  const entries = Object.entries(updates as Record<string, unknown>)
  const validated: { key: string; value: number }[] = []

  for (const [key, raw] of entries) {
    if (!isSettingKey(key)) {
      return NextResponse.json({ error: `Unknown setting: ${key}` }, { status: 400 })
    }
    const value = validateSettingValue(key, raw)
    if (value === null) {
      const def = SETTING_DEFS[key]
      return NextResponse.json(
        { error: `${def.label} must be an integer between ${def.min} and ${def.max}` },
        { status: 400 }
      )
    }
    validated.push({ key, value })
  }

  for (const { key, value } of validated) {
    await db
      .insert(appSettings)
      .values({ key, value: String(value) })
      .onConflictDoUpdate({
        target: appSettings.key,
        set: { value: String(value), updatedAt: new Date() },
      })
  }

  const values = await getAllSettings()
  return NextResponse.json({ settings: values })
}
