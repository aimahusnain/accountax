import { NextResponse } from "next/server"
import { and, eq } from "drizzle-orm"
import { auth } from "@/auth"
import { db } from "@/db"
import { chartOfAccounts } from "@/db/schema"
import { toAccount } from "@/lib/accounts"

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { id } = await params
  const body = await req.json().catch(() => null)

  const updates: Partial<typeof chartOfAccounts.$inferInsert> = {}
  if (body?.code !== undefined) updates.code = String(body.code).trim()
  if (body?.name !== undefined) {
    const name = String(body.name).trim()
    if (!name) {
      return NextResponse.json({ error: "name cannot be empty" }, { status: 400 })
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
    updates.description = body.description ? String(body.description).trim() : null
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
