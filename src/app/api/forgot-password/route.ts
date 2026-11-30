import { NextRequest, NextResponse } from "next/server"
import { createHash, randomInt } from "crypto"
import { eq } from "drizzle-orm"
import { db } from "@/db"
import { users, verificationTokens } from "@/db/schema"
import { transporter } from "@/lib/mailer"
import { rateLimit } from "@/lib/rate-limit"

const OTP_TTL_MS = 10 * 60 * 1000

export async function POST(req: NextRequest) {
  if (!rateLimit(req, "forgot-password", 5, 10 * 60 * 1000)) {
    return NextResponse.json(
      { error: "Too many requests. Please try again later." },
      { status: 429 }
    )
  }

  try {
    const { email } = await req.json()
    const normalizedEmail = String(email ?? "").trim().toLowerCase()

    if (!normalizedEmail) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 })
    }

    const [user] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, normalizedEmail))
      .limit(1)

    // Always return success so we don't reveal whether the email exists.
    if (user) {
      const otp = String(randomInt(0, 1_000_000)).padStart(6, "0")
      const tokenHash = createHash("sha256").update(otp).digest("hex")
      const expires = new Date(Date.now() + OTP_TTL_MS)

      await db
        .delete(verificationTokens)
        .where(eq(verificationTokens.identifier, normalizedEmail))

      await db.insert(verificationTokens).values({
        identifier: normalizedEmail,
        token: tokenHash,
        expires,
      })

      await transporter.sendMail({
        from: `"AccounTax" <${process.env.EMAIL_USER}>`,
        to: normalizedEmail,
        subject: "Your AccounTax password reset code",
        html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #ddd; border-radius: 8px; overflow: hidden;">
          <header style="background-color: #151515; padding: 20px; text-align: center;">
            <h1 style="font-size: 20px; color: #ffffff; margin: 0;">Password Reset</h1>
          </header>
          <div style="padding: 20px; text-align: center;">
            <p style="font-size: 15px; color: #333;">Use this code to reset your password. It expires in 10 minutes.</p>
            <p style="font-size: 36px; font-weight: bold; letter-spacing: 8px; color: #151515; margin: 24px 0;">${otp}</p>
          </div>
          <footer style="background-color: #f5f5f5; padding: 10px; text-align: center;">
            <p style="font-size: 13px; color: #999; margin: 0;">If you didn't request this, you can ignore this email.</p>
          </footer>
        </div>
        `,
      })
    }

    return NextResponse.json({ success: true }, { status: 200 })
  } catch (error) {
    console.error("Error sending OTP:", error)
    return NextResponse.json({ error: "Failed to send code" }, { status: 500 })
  }
}
