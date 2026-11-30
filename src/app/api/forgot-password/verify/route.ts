import { NextRequest, NextResponse } from "next/server"
import { createHash } from "crypto"
import bcrypt from "bcryptjs"
import { and, eq, gt } from "drizzle-orm"
import { db } from "@/db"
import { users, verificationTokens } from "@/db/schema"
import { rateLimit } from "@/lib/rate-limit"

export async function POST(req: NextRequest) {
  if (!rateLimit(req, "forgot-password-verify", 10, 10 * 60 * 1000)) {
    return NextResponse.json(
      { error: "Too many attempts. Please try again later." },
      { status: 429 }
    )
  }

  try {
    const { email, otp, password } = await req.json()
    const normalizedEmail = String(email ?? "").trim().toLowerCase()
    const code = String(otp ?? "").trim()
    const newPassword = String(password ?? "")

    if (!normalizedEmail || !/^\d{6}$/.test(code)) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 })
    }
    if (newPassword.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters" },
        { status: 400 }
      )
    }

    const tokenHash = createHash("sha256").update(code).digest("hex")

    const [token] = await db
      .select()
      .from(verificationTokens)
      .where(
        and(
          eq(verificationTokens.identifier, normalizedEmail),
          eq(verificationTokens.token, tokenHash),
          gt(verificationTokens.expires, new Date())
        )
      )
      .limit(1)

    if (!token) {
      return NextResponse.json(
        { error: "Invalid or expired code" },
        { status: 400 }
      )
    }

    const passwordHash = await bcrypt.hash(newPassword, 10)

    await db
      .update(users)
      .set({
        password: passwordHash,
        emailVerified: new Date(),
      })
      .where(eq(users.email, normalizedEmail))

    await db
      .delete(verificationTokens)
      .where(eq(verificationTokens.identifier, normalizedEmail))

    return NextResponse.json({ success: true }, { status: 200 })
  } catch (error) {
    console.error("Error verifying OTP:", error)
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 })
  }
}
