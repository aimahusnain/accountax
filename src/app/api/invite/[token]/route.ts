import { NextResponse } from "next/server"
import bcrypt from "bcryptjs"
import { eq } from "drizzle-orm"
import { db } from "@/db"
import { users } from "@/db/schema"
import { inviteExpired, isPendingInvite } from "@/lib/invites"

async function findInvite(token: string) {
  const [user] = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      inviteToken: users.inviteToken,
      inviteExpiresAt: users.inviteExpiresAt,
    })
    .from(users)
    .where(eq(users.inviteToken, token))
    .limit(1)
  return user
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params
  const invite = await findInvite(token)

  if (!invite || !isPendingInvite(invite)) {
    return NextResponse.json(
      { error: "This invitation is invalid or has already been used" },
      { status: 404 }
    )
  }
  if (inviteExpired(invite)) {
    return NextResponse.json(
      { error: "This invitation has expired. Ask your admin to resend it." },
      { status: 410 }
    )
  }

  return NextResponse.json({
    name: invite.name,
    email: invite.email,
    role: invite.role,
  })
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params
  const body = await req.json().catch(() => null)
  const name = String(body?.name ?? "").trim()
  const password = String(body?.password ?? "")

  if (password.length < 8) {
    return NextResponse.json(
      { error: "Password must be at least 8 characters" },
      { status: 400 }
    )
  }

  const invite = await findInvite(token)
  if (!invite || !isPendingInvite(invite)) {
    return NextResponse.json(
      { error: "This invitation is invalid or has already been used" },
      { status: 404 }
    )
  }
  if (inviteExpired(invite)) {
    return NextResponse.json(
      { error: "This invitation has expired. Ask your admin to resend it." },
      { status: 410 }
    )
  }

  const passwordHash = await bcrypt.hash(password, 10)

  await db
    .update(users)
    .set({
      name: name || invite.name,
      password: passwordHash,
      emailVerified: new Date(),
      inviteToken: null,
      inviteExpiresAt: null,
    })
    .where(eq(users.id, invite.id))

  return NextResponse.json({ email: invite.email })
}
