import { NextRequest, NextResponse } from "next/server"
import { transporter } from "@/lib/mailer"
import { rateLimit } from "@/lib/rate-limit"

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

export async function POST(req: NextRequest) {
  if (!rateLimit(req, "contact", 5, 10 * 60 * 1000)) {
    return NextResponse.json(
      { error: "Too many messages. Please try again later." },
      { status: 429 }
    )
  }

  try {
    const { name, email, companyCode, message } = await req.json()

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "Name, email, and message are required" },
        { status: 400 }
      )
    }

    const safeName = escapeHtml(String(name))
    const safeEmail = escapeHtml(String(email))
    const safeCompanyCode = companyCode ? escapeHtml(String(companyCode)) : "—"
    const safeMessage = escapeHtml(String(message)).replace(/\n/g, "<br>")

    await transporter.sendMail({
      from: `"AccounTax Website" <${process.env.EMAIL_USER}>`,
      replyTo: email,
      to: process.env.EMAIL_USER,
      subject: `New contact request from ${name}`,
      html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #ddd; border-radius: 8px; overflow: hidden;">
        <header style="background-color: #151515; padding: 20px; text-align: center;">
          <h1 style="font-size: 20px; color: #ffffff; margin: 0;">New Contact Request</h1>
        </header>
        <div style="padding: 20px;">
          <p style="font-size: 16px; color: #333;"><strong>Name:</strong> ${safeName}</p>
          <p style="font-size: 16px; color: #333;"><strong>Email:</strong> ${safeEmail}</p>
          <p style="font-size: 16px; color: #333;"><strong>Company code:</strong> ${safeCompanyCode}</p>
          <p style="font-size: 16px; color: #333;"><strong>Message:</strong><br>${safeMessage}</p>
        </div>
        <footer style="background-color: #f5f5f5; padding: 10px; text-align: center;">
          <p style="font-size: 14px; color: #999; margin: 0;">&copy; ${new Date().getFullYear()} AccounTax. All rights reserved.</p>
        </footer>
      </div>
      `,
    })

    return NextResponse.json({ success: true }, { status: 200 })
  } catch (error) {
    console.error("Error sending email:", error)
    return NextResponse.json({ error: "Failed to send email" }, { status: 500 })
  }
}
