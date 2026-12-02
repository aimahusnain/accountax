import { NextResponse } from "next/server"
import bcrypt from "bcryptjs"
import { eq } from "drizzle-orm"
import { auth } from "@/auth"
import { db } from "@/db"
import { users } from "@/db/schema"

export async function PATCH(req: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await req.json().catch(() => null)
  const name = body?.name !== undefined ? String(body.name).trim() : undefined
  const currentPassword = String(body?.currentPassword ?? "")
  const newPassword = String(body?.newPassword ?? "")

  const wantsPasswordChange = newPassword.length > 0

  if (name !== undefined && !name) {
    return NextResponse.json({ error: "Name cannot be empty" }, { status: 400 })
  }
  if (wantsPasswordChange && newPassword.length < 8) {
    return NextResponse.json(
      { error: "New password must be at least 8 characters" },
      { status: 400 }
    )
  }
  if (name === undefined && !wantsPasswordChange) {
    return NextResponse.json({ error: "Nothing to update" }, { status: 400 })
  }

  const [user] = await db
    .select({ id: users.id, password: users.password })
    .from(users)
    .where(eq(users.id, session.user.id))
    .limit(1)

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 })
  }

  const updates: Partial<typeof users.$inferInsert> = {}

  if (name !== undefined) updates.name = name

  if (wantsPasswordChange) {
    if (user.password) {
      const valid = await bcrypt.compare(currentPassword, user.password)
      if (!valid) {
        return NextResponse.json(
          { error: "Current password is incorrect" },
          { status: 400 }
        )
      }
    }
    // Accounts without a password (e.g. Google-only) can set one directly.
    updates.password = await bcrypt.hash(newPassword, 10)
  }

  await db.update(users).set(updates).where(eq(users.id, user.id))

  return NextResponse.json({ success: true })
}
