import { NextResponse } from "next/server"
import { and, eq } from "drizzle-orm"
import { auth } from "@/auth"
import { db } from "@/db"
import { suppliers } from "@/db/schema"
import { canWriteSuppliers, toSupplier } from "@/lib/suppliers"

const optional = (value: unknown) => {
  if (value === undefined) return undefined
  const text = value == null ? "" : String(value).trim()
  return text || null
}

const bool = (value: unknown) => {
  if (value === undefined) return undefined
  return Boolean(value)
}

const num = (value: unknown) => {
  if (value === undefined) return undefined
  return Number(value) || 0
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  if (!canWriteSuppliers(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const { id } = await params
  const body = await req.json().catch(() => null)

  const updates: Partial<typeof suppliers.$inferInsert> = {}
  if (body?.name !== undefined) {
    const name = String(body.name).trim()
    if (!name) {
      return NextResponse.json({ error: "name cannot be empty" }, { status: 400 })
    }
    updates.name = name
  }
  const fields: [string, keyof typeof suppliers.$inferInsert][] = [
    ["code", "code"],
    ["contactName", "contactName"],
    ["typeOfCredit", "typeOfCredit"],
    ["currency", "currency"],
    ["ntnNo", "ntnNo"],
    ["srbGstNo", "srbGstNo"],
    ["account", "account"],
    ["taxId", "taxId"],
    ["email", "email"],
    ["phone", "phone"],
    ["phone2", "phone2"],
    ["fax", "fax"],
    ["address", "address"],
    ["postalCode", "postalCode"],
    ["class", "class"],
    ["tax", "tax"],
    ["paymentTerms", "paymentTerms"],
    ["notes", "notes"],
  ]
  for (const [key, column] of fields) {
    const value = optional(body?.[key])
    if (value !== undefined) {
      ;(updates as Record<string, unknown>)[column] = value
    }
  }
  const boolFields: [string, keyof typeof suppliers.$inferInsert][] = [
    ["corporate", "corporate"],
    ["isActive", "isActive"],
    ["excludeFromLedger", "excludeFromLedger"],
    ["alsoShowAsCustomer", "alsoShowAsCustomer"],
  ]
  for (const [key, column] of boolFields) {
    const value = bool(body?.[key])
    if (value !== undefined) {
      ;(updates as Record<string, unknown>)[column] = value
    }
  }
  const creditLimit = num(body?.creditLimit)
  if (creditLimit !== undefined) updates.creditLimit = creditLimit
  const creditDays = body?.creditDays === undefined ? undefined : Math.max(0, Math.trunc(Number(body.creditDays) || 0))
  if (creditDays !== undefined) updates.creditDays = creditDays
  const balance = num(body?.balance)
  if (balance !== undefined) updates.balance = balance

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: "No fields to update" }, { status: 400 })
  }

  const [row] = await db
    .update(suppliers)
    .set(updates)
    .where(and(eq(suppliers.id, id), eq(suppliers.userId, session.user.id)))
    .returning()

  if (!row) {
    return NextResponse.json({ error: "Supplier not found" }, { status: 404 })
  }

  return NextResponse.json({ supplier: toSupplier(row) })
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  if (!canWriteSuppliers(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const { id } = await params
  const [deleted] = await db
    .delete(suppliers)
    .where(and(eq(suppliers.id, id), eq(suppliers.userId, session.user.id)))
    .returning({ id: suppliers.id })

  if (!deleted) {
    return NextResponse.json({ error: "Supplier not found" }, { status: 404 })
  }

  return NextResponse.json({ success: true })
}
