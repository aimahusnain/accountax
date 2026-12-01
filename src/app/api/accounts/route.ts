import { NextResponse } from "next/server"
import { asc, eq } from "drizzle-orm"
import { auth } from "@/auth"
import { db } from "@/db"
import { chartOfAccounts } from "@/db/schema"
import { toAccount } from "@/lib/accounts"
import { hasPermission } from "@/lib/rbac"
import { getAccountLimits } from "@/lib/settings"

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
  if (!hasPermission(session.user.role, "accounts:write")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }
  const userId = session.user.id

  const body = await req.json().catch(() => null)
  const name = String(body?.name ?? "").trim()
  const code = String(body?.code ?? "").trim()
  const description = body?.description ? String(body.description).trim() : ""
  const isSubaccount = Boolean(body?.isSubaccount)
  const parentName = body?.parentAccount ? String(body.parentAccount).trim() : ""

  if (!name) {
    return NextResponse.json({ error: "Account name is required" }, { status: 400 })
  }

  const limits = await getAccountLimits()
  if (name.length > limits.maxNameLength) {
    return NextResponse.json(
      { error: `Account name must be ${limits.maxNameLength} characters or fewer` },
      { status: 400 }
    )
  }
  if (code.length > limits.maxCodeLength) {
    return NextResponse.json(
      { error: `Account number must be ${limits.maxCodeLength} characters or fewer` },
      { status: 400 }
    )
  }
  if (description.length > limits.maxDescriptionLength) {
    return NextResponse.json(
      { error: `Description must be ${limits.maxDescriptionLength} characters or fewer` },
      { status: 400 }
    )
  }

  // Validate subaccount nesting depth against the configured limit.
  if (isSubaccount && parentName) {
    const siblings = await db
      .select({
        name: chartOfAccounts.name,
        isSubaccount: chartOfAccounts.isSubaccount,
        parentAccount: chartOfAccounts.parentAccount,
      })
      .from(chartOfAccounts)
      .where(eq(chartOfAccounts.userId, userId))
    const byName = new Map(siblings.map((a) => [a.name, a]))
    const parent = byName.get(parentName)
    if (!parent) {
      return NextResponse.json({ error: "Parent account not found" }, { status: 400 })
    }
    let parentDepth = 0
    const seen = new Set<string>([parent.name])
    let cursor = parent
    while (cursor.isSubaccount && cursor.parentAccount) {
      const next = byName.get(cursor.parentAccount)
      if (!next || seen.has(next.name)) break
      seen.add(next.name)
      parentDepth++
      cursor = next
    }
    if (parentDepth + 1 > limits.maxDepth) {
      return NextResponse.json(
        { error: `Subaccounts can nest at most ${limits.maxDepth} levels deep` },
        { status: 400 }
      )
    }
  }

  const [row] = await db
    .insert(chartOfAccounts)
    .values({
      userId,
      code,
      name,
      accountType: String(body?.accountType ?? "").trim() || "Bank",
      detailType: String(body?.detailType ?? "").trim() || "Checking",
      openingBalance: Number(body?.openingBalance) || 0,
      bankBalance: body?.bankBalance == null ? null : Number(body.bankBalance),
      isSubaccount,
      parentAccount: isSubaccount && parentName ? parentName : null,
      isLocked: Boolean(body?.isLocked),
      balanceAsOf: body?.asOf ? String(body.asOf) : null,
      description: description || null,
    })
    .returning()

  return NextResponse.json({ account: toAccount(row) }, { status: 201 })
}
