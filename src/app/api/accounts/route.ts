import { NextResponse } from "next/server"
import { asc, eq } from "drizzle-orm"
import { auth } from "@/auth"
import { db } from "@/db"
import { chartOfAccounts } from "@/db/schema"
import { toAccount } from "@/lib/accounts"

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const rows = await db
    .select()
    .from(chartOfAccounts)
    .where(eq(chartOfAccounts.userId, session.user.id))
    .orderBy(asc(chartOfAccounts.code), asc(chartOfAccounts.name))

  return NextResponse.json({ accounts: rows.map(toAccount) })
}

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const userId = session.user.id

  const body = await req.json().catch(() => null)
  const name = String(body?.name ?? "").trim()

  if (!name) {
    return NextResponse.json({ error: "Account name is required" }, { status: 400 })
  }

  const [row] = await db
    .insert(chartOfAccounts)
    .values({
      userId,
      code: String(body?.code ?? "").trim(),
      name,
      accountType: String(body?.accountType ?? "").trim() || "Bank",
      detailType: String(body?.detailType ?? "").trim() || "Checking",
      openingBalance: Number(body?.openingBalance) || 0,
      bankBalance: body?.bankBalance == null ? null : Number(body.bankBalance),
      isSubaccount: Boolean(body?.isSubaccount),
      parentAccount: body?.parentAccount ? String(body.parentAccount) : null,
      isLocked: Boolean(body?.isLocked),
      balanceAsOf: body?.asOf ? String(body.asOf) : null,
      description: body?.description ? String(body.description).trim() : null,
    })
    .returning()

  return NextResponse.json({ account: toAccount(row) }, { status: 201 })
}
