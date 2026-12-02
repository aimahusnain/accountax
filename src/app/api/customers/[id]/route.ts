import { NextResponse } from "next/server"
import { and, eq } from "drizzle-orm"
import { auth } from "@/auth"
import { db } from "@/db"
import { customers } from "@/db/schema"
import { canWriteCustomers, toCustomer, type CustomField } from "@/lib/customers"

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

const customFieldsJson = (value: unknown) => {
  if (value === undefined) return undefined
  if (!Array.isArray(value)) return null
  const fields = value
    .map((f) => ({
      name: String(f?.name ?? "").trim(),
      value: String(f?.value ?? "").trim(),
    }))
    .filter((f) => f.name || f.value)
    .slice(0, 10)
  return fields.length ? JSON.stringify(fields as CustomField[]) : null
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  if (!canWriteCustomers(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const { id } = await params
  const body = await req.json().catch(() => null)

  const updates: Partial<typeof customers.$inferInsert> = {}
  if (body?.name !== undefined) {
    const name = String(body.name).trim()
    if (!name) {
      return NextResponse.json({ error: "name cannot be empty" }, { status: 400 })
    }
    updates.name = name
  }

  const textFields: (keyof typeof customers.$inferInsert)[] = [
    "title",
    "firstName",
    "middleName",
    "lastName",
    "suffix",
    "companyName",
    "printName",
    "parentCustomer",
    "contactName",
    "email",
    "ccEmail",
    "bccEmail",
    "phone",
    "mobile",
    "fax",
    "otherContact",
    "website",
    "address",
    "address2",
    "city",
    "state",
    "zip",
    "country",
    "shipAddress1",
    "shipAddress2",
    "shipCity",
    "shipState",
    "shipZip",
    "shipCountry",
    "notes",
    "paymentMethod",
    "paymentTerms",
    "language",
    "customerType",
    "salesTax",
    "exemptionDetails",
    "balanceAsOf",
    "taxId",
  ]
  for (const column of textFields) {
    const bodyKey = column as string
    const value = optional(body?.[bodyKey])
    if (value !== undefined) {
      ;(updates as Record<string, unknown>)[column] = value
    }
  }

  const boolFields: (keyof typeof customers.$inferInsert)[] = [
    "isSubCustomer",
    "sameAsBilling",
  ]
  for (const column of boolFields) {
    const value = bool(body?.[column as string])
    if (value !== undefined) {
      ;(updates as Record<string, unknown>)[column] = value
    }
  }

  for (const column of ["creditLimit", "openingBalance", "balance"] as const) {
    const value = num(body?.[column])
    if (value !== undefined) {
      ;(updates as Record<string, unknown>)[column] = value
    }
  }

  const cf = customFieldsJson(body?.customFields)
  if (cf !== undefined) updates.customFields = cf

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: "No fields to update" }, { status: 400 })
  }

  const [row] = await db
    .update(customers)
    .set(updates)
    .where(and(eq(customers.id, id), eq(customers.userId, session.user.id)))
    .returning()

  if (!row) {
    return NextResponse.json({ error: "Customer not found" }, { status: 404 })
  }

  return NextResponse.json({ customer: toCustomer(row) })
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  if (!canWriteCustomers(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const { id } = await params
  const [deleted] = await db
    .delete(customers)
    .where(and(eq(customers.id, id), eq(customers.userId, session.user.id)))
    .returning({ id: customers.id })

  if (!deleted) {
    return NextResponse.json({ error: "Customer not found" }, { status: 404 })
  }

  return NextResponse.json({ success: true })
}
