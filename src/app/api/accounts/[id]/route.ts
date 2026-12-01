import { NextResponse } from "next/server"
import { and, eq } from "drizzle-orm"
import { auth } from "@/auth"
import { db } from "@/db"
import { chartOfAccounts } from "@/db/schema"
import { toAccount } from "@/lib/accounts"
import { hasPermission } from "@/lib/rbac"
import { getAccountLimits } from "@/lib/settings"

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  if (!hasPermission(session.user.role, "accounts:write")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const { id } = await params
  const body = await req.json().catch(() => null)

  const limits = await getAccountLimits()

  const updates: Partial<typeof chartOfAccounts.$inferInsert> = {}
  if (body?.code !== undefined) {
    const code = String(body.code).trim()
    if (code.length > limits.maxCodeLength) {
      return NextResponse.json(
        { error: `Account number must be ${limits.maxCodeLength} characters or fewer` },
        { status: 400 }
      )
    }
    updates.code = code
  }
  if (body?.name !== undefined) {
    const name = String(body.name).trim()
    if (!name) {
      return NextResponse.json({ error: "name cannot be empty" }, { status: 400 })
    }
    if (name.length > limits.maxNameLength) {
      return NextResponse.json(
        { error: `Account name must be ${limits.maxNameLength} characters or fewer` },
        { status: 400 }
      )
    }
    updates.name = name
  }
  if (body?.accountType !== undefined) updates.accountType = String(body.accountType)
  if (body?.detailType !== undefined) updates.detailType = String(body.detailType)
  if (body?.openingBalance !== undefined) updates.openingBalance = Number(body.openingBalance) || 0
  if (body?.bankBalance !== undefined) {
    updates.bankBalance = body.bankBalance == null ? null : Number(body.bankBalance)
  }
  if (body?.isSubaccount !== undefined) updates.isSubaccount = Boolean(body.isSubaccount)
  if (body?.parentAccount !== undefined) {
    updates.parentAccount = body.parentAccount ? String(body.parentAccount) : null
  }
  if (body?.isLocked !== undefined) updates.isLocked = Boolean(body.isLocked)
  if (body?.asOf !== undefined) updates.balanceAsOf = body.asOf ? String(body.asOf) : null
  if (body?.description !== undefined) {
    const description = body.description ? String(body.description).trim() : null
    if (description && description.length > limits.maxDescriptionLength) {
      return NextResponse.json(
        { error: `Description must be ${limits.maxDescriptionLength} characters or fewer` },
        { status: 400 }
      )
    }
    updates.description = description
  }

  // Validate subaccount nesting when the parent/subaccount flags change.
  const nextIsSubaccount =
    updates.isSubaccount !== undefined
      ? Boolean(updates.isSubaccount)
      : undefined
  const nextParent =
    updates.parentAccount !== undefined
      ? updates.parentAccount
      : undefined
  if (nextIsSubaccount === true && nextParent) {
    const [target] = await db
      .select({ name: chartOfAccounts.name })
      .from(chartOfAccounts)
      .where(
        and(
          eq(chartOfAccounts.id, id),
          eq(chartOfAccounts.userId, session.user.id)
        )
      )
      .limit(1)
    if (!target) {
      return NextResponse.json({ error: "Account not found" }, { status: 404 })
    }

    const siblings = await db
      .select({
        name: chartOfAccounts.name,
        isSubaccount: chartOfAccounts.isSubaccount,
        parentAccount: chartOfAccounts.parentAccount,
      })
      .from(chartOfAccounts)
      .where(eq(chartOfAccounts.userId, session.user.id))
    const byName = new Map(siblings.map((a) => [a.name, a]))
    const parent = byName.get(String(nextParent))
    if (!parent) {
      return NextResponse.json({ error: "Parent account not found" }, { status: 400 })
    }

    // Reject cycles: the new parent must not be this account or its descendant.
    const seen = new Set<string>([parent.name])
    let cursor = parent
    let parentDepth = 0
    while (cursor.isSubaccount && cursor.parentAccount) {
      const next = byName.get(cursor.parentAccount)
      if (!next || seen.has(next.name)) break
      if (next.name === target.name) {
        return NextResponse.json(
          { error: "An account cannot be a subaccount of itself or its subaccounts" },
          { status: 400 }
        )
      }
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

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: "No fields to update" }, { status: 400 })
  }

  const [row] = await db
    .update(chartOfAccounts)
    .set(updates)
    .where(
      and(
        eq(chartOfAccounts.id, id),
        eq(chartOfAccounts.userId, session.user.id)
      )
    )
    .returning()

  if (!row) {
    return NextResponse.json({ error: "Account not found" }, { status: 404 })
  }

  return NextResponse.json({ account: toAccount(row) })
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  if (!hasPermission(session.user.role, "accounts:write")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const { id } = await params
  const [deleted] = await db
    .delete(chartOfAccounts)
    .where(
      and(
        eq(chartOfAccounts.id, id),
        eq(chartOfAccounts.userId, session.user.id)
      )
    )
    .returning({ id: chartOfAccounts.id })

  if (!deleted) {
    return NextResponse.json({ error: "Account not found" }, { status: 404 })
  }

  return NextResponse.json({ success: true })
}
