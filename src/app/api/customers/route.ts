import { NextResponse } from "next/server"
import { asc, eq } from "drizzle-orm"
import { auth } from "@/auth"
import { db } from "@/db"
import { customers } from "@/db/schema"
import { canWriteCustomers, toCustomer, type CustomField } from "@/lib/customers"
import { hasPermission } from "@/lib/rbac"

const optional = (value: unknown) => {
  const text = value == null ? "" : String(value).trim()
  return text || null
}

const customFieldsJson = (value: unknown) => {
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
    .from(customers)
    .where(eq(customers.userId, session.user.id))
    .orderBy(asc(customers.name))

  return NextResponse.json({ customers: rows.map(toCustomer) })
}

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  if (!canWriteCustomers(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const body = await req.json().catch(() => null)
  const name = String(body?.name ?? "").trim()
  if (!name) {
    return NextResponse.json({ error: "Customer name is required" }, { status: 400 })
  }

  const [row] = await db
    .insert(customers)
    .values({
      userId: session.user.id,
      name,
      title: optional(body?.title),
      firstName: optional(body?.firstName),
      middleName: optional(body?.middleName),
      lastName: optional(body?.lastName),
      suffix: optional(body?.suffix),
      companyName: optional(body?.companyName),
      printName: optional(body?.printName),
      isSubCustomer: Boolean(body?.isSubCustomer),
      parentCustomer: optional(body?.parentCustomer),
      contactName: optional(body?.contactName),
      email: optional(body?.email),
      ccEmail: optional(body?.ccEmail),
      bccEmail: optional(body?.bccEmail),
      phone: optional(body?.phone),
      mobile: optional(body?.mobile),
      fax: optional(body?.fax),
      otherContact: optional(body?.otherContact),
      website: optional(body?.website),
      address: optional(body?.address),
      address2: optional(body?.address2),
      city: optional(body?.city),
      state: optional(body?.state),
      zip: optional(body?.zip),
      country: optional(body?.country),
      sameAsBilling:
        body?.sameAsBilling === undefined ? true : Boolean(body.sameAsBilling),
      shipAddress1: optional(body?.shipAddress1),
      shipAddress2: optional(body?.shipAddress2),
      shipCity: optional(body?.shipCity),
      shipState: optional(body?.shipState),
      shipZip: optional(body?.shipZip),
      shipCountry: optional(body?.shipCountry),
      notes: optional(body?.notes),
      paymentMethod: optional(body?.paymentMethod),
      paymentTerms: optional(body?.paymentTerms),
      language: optional(body?.language),
      creditLimit: Number(body?.creditLimit) || 0,
      customerType: optional(body?.customerType),
      salesTax: optional(body?.salesTax),
      exemptionDetails: optional(body?.exemptionDetails),
      openingBalance: Number(body?.openingBalance) || 0,
      balanceAsOf: optional(body?.balanceAsOf),
      balance: Number(body?.balance) || 0,
      taxId: optional(body?.taxId),
      customFields: customFieldsJson(body?.customFields),
    })
    .returning()

  return NextResponse.json({ customer: toCustomer(row) }, { status: 201 })
}
