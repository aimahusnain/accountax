import { NextResponse } from "next/server"
import { and, eq } from "drizzle-orm"
import { auth } from "@/auth"
import { db } from "@/db"
import { companies, users } from "@/db/schema"
import { canAssignRole, hasPermission, isRole } from "@/lib/rbac"
import { isPendingInvite, sendPermissionUpdateEmail } from "@/lib/invites"

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  if (!hasPermission(session.user.role, "users:manage")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const { id } = await params
  const body = await req.json().catch(() => null)

  const [target] = await db
    .select({
      id: users.id,
      role: users.role,
      companyId: users.companyId,
    })
    .from(users)
    .where(eq(users.id, id))
    .limit(1)

  if (!target) {
    return NextResponse.json({ error: "User not found" }, { status: 404 })
  }

  // No self role/company changes — prevents accidental lockout.
  if (target.id === session.user.id) {
    return NextResponse.json(
      { error: "You cannot modify your own role or company" },
      { status: 400 }
    )
  }

  // Only super admins can touch other super admins.
  if (target.role === "super_admin" && session.user.role !== "super_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  // Company admins can only manage users inside their own company.
  if (
    session.user.role === "company_admin" &&
    target.companyId !== session.user.companyId
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const updates: Partial<typeof users.$inferInsert> = {}

  if (body?.role !== undefined) {
    const role = String(body.role)
    if (!isRole(role) || !canAssignRole(session.user.role, role)) {
      return NextResponse.json({ error: "Invalid role" }, { status: 400 })
    }
    updates.role = role
  }

  if (body?.companyId !== undefined) {
    if (session.user.role !== "super_admin") {
      return NextResponse.json(
        { error: "Only super admins can change a user's company" },
        { status: 403 }
      )
    }
    const companyId = body.companyId ? String(body.companyId) : null
    if (companyId) {
      const [company] = await db
        .select({ id: companies.id })
        .from(companies)
        .where(eq(companies.id, companyId))
        .limit(1)
      if (!company) {
        return NextResponse.json(
          { error: "Company not found" },
          { status: 400 }
        )
      }
    }
    updates.companyId = companyId
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: "No fields to update" }, { status: 400 })
  }

  const scopeClause =
    session.user.role === "company_admin"
      ? eq(users.companyId, session.user.companyId ?? "")
      : undefined

  const [row] = await db
    .update(users)
    .set(updates)
    .where(and(eq(users.id, id), scopeClause))
    .returning({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      companyId: users.companyId,
    })

  if (!row) {
    return NextResponse.json({ error: "User not found" }, { status: 404 })
  }

  if (
    updates.role &&
    updates.role !== target.role &&
    row.email &&
    session.user.email
  ) {
    try {
      const [company] = row.companyId
        ? await db
            .select({ name: companies.name })
            .from(companies)
            .where(eq(companies.id, row.companyId))
            .limit(1)
        : []
      await sendPermissionUpdateEmail({
        to: row.email,
        recipientName: row.name ?? row.email,
        updaterEmail: session.user.email,
        companyName: company?.name ?? null,
      })
    } catch (err) {
      console.error("Failed to send permission update email", err)
    }
  }

  return NextResponse.json({ user: row })
}

// Revokes a pending invitation. Active users cannot be deleted here.
export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  if (!hasPermission(session.user.role, "users:manage")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const { id } = await params

  const [target] = await db
    .select({
      id: users.id,
      role: users.role,
      companyId: users.companyId,
      inviteToken: users.inviteToken,
    })
    .from(users)
    .where(eq(users.id, id))
    .limit(1)

  if (!target) {
    return NextResponse.json({ error: "User not found" }, { status: 404 })
  }
  if (target.id === session.user.id) {
    return NextResponse.json(
      { error: "You cannot revoke your own account" },
      { status: 400 }
    )
  }
  if (target.role === "super_admin" && session.user.role !== "super_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }
  if (
    session.user.role === "company_admin" &&
    target.companyId !== session.user.companyId
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }
  if (!isPendingInvite(target)) {
    return NextResponse.json(
      { error: "Only pending invitations can be revoked" },
      { status: 400 }
    )
  }

  await db.delete(users).where(eq(users.id, id))

  return NextResponse.json({ success: true })
}
