import { NextResponse } from "next/server"
import { asc, eq } from "drizzle-orm"
import { auth } from "@/auth"
import { db } from "@/db"
import { suppliers } from "@/db/schema"
import { canWriteSuppliers, toSupplier } from "@/lib/suppliers"
import { hasPermission } from "@/lib/rbac"

const optional = (value: unknown) => {
  const text = value == null ? "" : String(value).trim()
  return text || null
}

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  if (!hasPermission(session.user.role, "accounts:read")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const rows = await db
    .select()
    .from(suppliers)
    .where(eq(suppliers.userId, session.user.id))
    .orderBy(asc(suppliers.name))

  return NextResponse.json({ suppliers: rows.map(toSupplier) })
}

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  if (!canWriteSuppliers(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const body = await req.json().catch(() => null)
  const name = String(body?.name ?? "").trim()
  if (!name) {
    return NextResponse.json({ error: "Supplier name is required" }, { status: 400 })
  }

  const [row] = await db
    .insert(suppliers)
    .values({
      userId: session.user.id,
      name,
      code: optional(body?.code),
      contactName: optional(body?.contactName),
      typeOfCredit: optional(body?.typeOfCredit),
      corporate: Boolean(body?.corporate),
      currency: optional(body?.currency) ?? "PKR",
      ntnNo: optional(body?.ntnNo),
      srbGstNo: optional(body?.srbGstNo),
      account: optional(body?.account),
      taxId: optional(body?.taxId),
      email: optional(body?.email),
      phone: optional(body?.phone),
      phone2: optional(body?.phone2),
      fax: optional(body?.fax),
      address: optional(body?.address),
      postalCode: optional(body?.postalCode),
      creditLimit: Number(body?.creditLimit) || 0,
      creditDays: Math.max(0, Math.trunc(Number(body?.creditDays) || 0)),
      class: optional(body?.class),
      tax: optional(body?.tax),
      isActive: body?.isActive === undefined ? true : Boolean(body.isActive),
      excludeFromLedger: Boolean(body?.excludeFromLedger),
      alsoShowAsCustomer: Boolean(body?.alsoShowAsCustomer),
      paymentTerms: optional(body?.paymentTerms),
      balance: Number(body?.balance) || 0,
      notes: optional(body?.notes),
    })
    .returning()

  return NextResponse.json({ supplier: toSupplier(row) }, { status: 201 })
}
