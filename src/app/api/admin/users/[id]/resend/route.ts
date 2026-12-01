import { NextResponse } from "next/server"
import { and, eq } from "drizzle-orm"
import { auth } from "@/auth"
import { db } from "@/db"
import { companies, users } from "@/db/schema"
import { hasPermission, ROLE_LABELS } from "@/lib/rbac"
import {
  isPendingInvite,
  newInviteExpiry,
  newInviteToken,
  sendInviteEmail,
} from "@/lib/invites"

export async function POST(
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
      name: users.name,
      email: users.email,
      role: users.role,
      companyId: users.companyId,
      inviteToken: users.inviteToken,
      companyName: companies.name,
    })
    .from(users)
    .leftJoin(companies, eq(users.companyId, companies.id))
    .where(eq(users.id, id))
    .limit(1)

  if (!target) {
    return NextResponse.json({ error: "User not found" }, { status: 404 })
  }
  if (target.id === session.user.id) {
    return NextResponse.json(
      { error: "You cannot resend your own invitation" },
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
  if (!isPendingInvite(target) || !target.email) {
    return NextResponse.json(
      { error: "Only pending invitations can be resent" },
      { status: 400 }
    )
  }

  const token = newInviteToken()
  await db
    .update(users)
    .set({ inviteToken: token, inviteExpiresAt: newInviteExpiry() })
    .where(and(eq(users.id, id)))

  try {
    await sendInviteEmail({
      to: target.email,
      inviteeName: target.name ?? target.email,
      inviterName: session.user.name ?? session.user.email ?? "A teammate",
      roleLabel: ROLE_LABELS[target.role as keyof typeof ROLE_LABELS] ?? target.role,
      companyName: target.companyName,
      token,
    })
  } catch (error) {
    console.error("Failed to resend invite email:", error)
    return NextResponse.json(
      { error: "Could not send the invitation email" },
      { status: 502 }
    )
  }

  return NextResponse.json({ success: true })
}
