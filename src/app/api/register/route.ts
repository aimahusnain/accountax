import { NextRequest, NextResponse } from "next/server"
import { timingSafeEqual } from "crypto"
import bcrypt from "bcryptjs"
import { eq } from "drizzle-orm"
import { db } from "@/db"
import { users } from "@/db/schema"
import { rateLimit } from "@/lib/rate-limit"

// The admin key travels in the request BODY (not a header) so it doesn't
// appear in proxy/server access logs or custom-header traces.
function isValidApiKey(provided: unknown) {
  const expected = process.env.ADMIN_API_KEY
  if (!expected || typeof provided !== "string" || !provided) return false
  const a = Buffer.from(expected)
  const b = Buffer.from(provided)
  return a.length === b.length && timingSafeEqual(a, b)
}

export async function POST(req: NextRequest) {
  if (!rateLimit(req, "register", 30, 60 * 60 * 1000)) {
    return NextResponse.json(
      { error: "Too many requests. Try again later." },
      { status: 429 }
    )
  }

  try {
    const { name, email, password, apiKey } = await req.json()

    if (!isValidApiKey(apiKey)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const normalizedEmail = String(email ?? "").trim().toLowerCase()
    const normalizedName = String(name ?? "").trim()
    const normalizedPassword = String(password ?? "")

    if (!normalizedName || !normalizedEmail || !normalizedPassword) {
      return NextResponse.json(
        { error: "Name, email, and password are required" },
        { status: 400 }
      )
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return NextResponse.json({ error: "Invalid email" }, { status: 400 })
    }
    if (normalizedPassword.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters" },
        { status: 400 }
      )
    }

    const [existing] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, normalizedEmail))
      .limit(1)

    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 409 }
      )
    }

    const passwordHash = await bcrypt.hash(normalizedPassword, 10)

    await db.insert(users).values({
      name: normalizedName,
      email: normalizedEmail,
      password: passwordHash,
    })

    return NextResponse.json({ success: true }, { status: 201 })
  } catch (error) {
    console.error("Error registering user:", error)
    return NextResponse.json({ error: "Registration failed" }, { status: 500 })
  }
}
