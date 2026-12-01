import { NextResponse } from "next/server"
import { asc, eq } from "drizzle-orm"
import { auth } from "@/auth"
import { db } from "@/db"
import { companies, users } from "@/db/schema"
import { canAssignRole, hasPermission, isRole, ROLE_LABELS } from "@/lib/rbac"
import {
  isPendingInvite,
  newInviteExpiry,
  newInviteToken,
  sendInviteEmail,
} from "@/lib/invites"

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  if (!hasPermission(session.user.role, "users:manage")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const scope =
    session.user.role === "company_admin"
      ? eq(users.companyId, session.user.companyId ?? "")
      : undefined

  const rows = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      companyId: users.companyId,
      companyName: companies.name,
      inviteToken: users.inviteToken,
      invitedAt: users.invitedAt,
    })
    .from(users)
    .leftJoin(companies, eq(users.companyId, companies.id))
    .where(scope)
    .orderBy(asc(users.name), asc(users.email))

  return NextResponse.json({
    users: rows.map(({ inviteToken, ...user }) => ({
      ...user,
      pending: isPendingInvite({ inviteToken }),
    })),
  })
}

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  if (!hasPermission(session.user.role, "users:manage")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const body = await req.json().catch(() => null)
  const name = String(body?.name ?? "").trim()
  const email = String(body?.email ?? "").trim().toLowerCase()
  const role = String(body?.role ?? "viewer")
  const requestedCompanyId = body?.companyId ? String(body.companyId) : null

  if (!name || !email) {
    return NextResponse.json(
      { error: "Name and email are required" },
      { status: 400 }
    )
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Invalid email" }, { status: 400 })
  }
  if (!isRole(role) || !canAssignRole(session.user.role, role)) {
    return NextResponse.json({ error: "Invalid role" }, { status: 400 })
  }

  // Only super admins choose a company; everyone else invites into their own.
  let companyId: string | null = null
  if (session.user.role === "super_admin") {
    if (requestedCompanyId) {
      const [company] = await db
        .select({ id: companies.id })
        .from(companies)
        .where(eq(companies.id, requestedCompanyId))
        .limit(1)
      if (!company) {
        return NextResponse.json({ error: "Company not found" }, { status: 400 })
      }
      companyId = company.id
    }
  } else {
    companyId = session.user.companyId ?? null
  }

  const [existing] = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      companyId: users.companyId,
      companyName: companies.name,
      inviteToken: users.inviteToken,
      invitedAt: users.invitedAt,
    })
    .from(users)
    .leftJoin(companies, eq(users.companyId, companies.id))
    .where(eq(users.email, email))
    .limit(1)

  if (existing && !isPendingInvite(existing)) {
    return NextResponse.json(
      { error: "An account with this email already exists" },
      { status: 409 }
    )
  }

  const token = newInviteToken()
  const expiresAt = newInviteExpiry()
  const invitedAt = new Date()

  let invitee: typeof existing
  if (existing) {
    // Pending invite: refresh details, token/expiry and resend.
    await db
      .update(users)
      .set({
        name,
        role,
        companyId,
        inviteToken: token,
        inviteExpiresAt: expiresAt,
        invitedAt,
      })
      .where(eq(users.id, existing.id))
    invitee = {
      ...existing,
      name,
      role,
      companyId,
      inviteToken: token,
      invitedAt,
    }
  } else {
    const [row] = await db
      .insert(users)
      .values({
        name,
        email,
        role,
        companyId,
        inviteToken: token,
        inviteExpiresAt: expiresAt,
        invitedAt,
      })
      .returning({ id: users.id })
    invitee = {
      id: row.id,
      name,
      email,
      role,
      companyId,
      companyName: null,
      inviteToken: token,
      invitedAt,
    }
  }

  const [company] = companyId
    ? await db
        .select({ name: companies.name })
        .from(companies)
        .where(eq(companies.id, companyId))
        .limit(1)
    : [null]

  try {
    await sendInviteEmail({
      to: email,
      inviteeName: name,
      inviterName: session.user.name ?? session.user.email ?? "A teammate",
      roleLabel: ROLE_LABELS[role],
      companyName: company?.name ?? invitee?.companyName ?? null,
      token,
    })
  } catch (error) {
    console.error("Failed to send invite email:", error)
    return NextResponse.json(
      { error: "Invite created but the email could not be sent. Use Resend to try again." },
      { status: 502 }
    )
  }

  return NextResponse.json(
    { user: { id: invitee!.id, name: invitee!.name, email: invitee!.email, pending: true } },
    { status: existing ? 200 : 201 }
  )
}
