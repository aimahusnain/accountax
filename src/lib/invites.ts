import { randomBytes } from "crypto"
import { transporter } from "@/lib/mailer"

export const INVITE_TTL_MS = 7 * 24 * 60 * 60 * 1000

export function isPendingInvite(user: {
  inviteToken: string | null
}): boolean {
  return user.inviteToken != null
}

export function inviteExpired(user: {
  inviteExpiresAt: Date | null
}): boolean {
  return !user.inviteExpiresAt || user.inviteExpiresAt.getTime() < Date.now()
}

export function newInviteToken() {
  return randomBytes(32).toString("base64url")
}

export function newInviteExpiry() {
  return new Date(Date.now() + INVITE_TTL_MS)
}

export function inviteUrl(token: string) {
  const base = process.env.AUTH_URL ?? "http://localhost:3000"
  return `${base.replace(/\/$/, "")}/invite/${token}`
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

export async function sendInviteEmail({
  to,
  inviteeName,
  inviterName,
  roleLabel,
  companyName,
  token,
}: {
  to: string
  inviteeName: string
  inviterName: string
  roleLabel: string
  companyName: string | null
  token: string
}) {
  const url = inviteUrl(token)
  const safeName = escapeHtml(inviteeName || to)
  const safeInviter = escapeHtml(inviterName)
  const safeRole = escapeHtml(roleLabel)
  const safeCompany = companyName ? escapeHtml(companyName) : null

  await transporter.sendMail({
    from: `"AccounTax" <${process.env.EMAIL_USER}>`,
    to,
    subject: `${inviterName} invited you to AccounTax`,
    html: `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #ddd; border-radius: 8px; overflow: hidden;">
      <header style="background-color: #151515; padding: 20px; text-align: center;">
        <h1 style="font-size: 20px; color: #ffffff; margin: 0;">You're invited to AccounTax</h1>
      </header>
      <div style="padding: 20px;">
        <p style="font-size: 16px; color: #333;">Hi ${safeName},</p>
        <p style="font-size: 16px; color: #333;">
          ${safeInviter} invited you to join${safeCompany ? ` <strong>${safeCompany}</strong>` : ""} on AccounTax as <strong>${safeRole}</strong>.
        </p>
        <p style="text-align: center; margin: 28px 0;">
          <a href="${url}" style="display: inline-block; background-color: #151515; color: #ffffff; text-decoration: none; padding: 12px 28px; border-radius: 8px; font-size: 15px;">Accept invitation</a>
        </p>
        <p style="font-size: 14px; color: #666;">
          This link expires in 7 days. If you weren't expecting this invitation, you can ignore this email.
        </p>
        <p style="font-size: 13px; color: #999; word-break: break-all;">
          Or paste this link into your browser:<br>${escapeHtml(url)}
        </p>
      </div>
      <footer style="background-color: #f5f5f5; padding: 10px; text-align: center;">
        <p style="font-size: 14px; color: #999; margin: 0;">&copy; ${new Date().getFullYear()} AccounTax. All rights reserved.</p>
      </footer>
    </div>
    `,
  })
}

export async function sendPermissionUpdateEmail({
  to,
  recipientName,
  updaterEmail,
  companyName,
}: {
  to: string
  recipientName: string
  updaterEmail: string
  companyName: string | null
}) {
  const safeName = escapeHtml(recipientName || to)
  const safeUpdater = escapeHtml(updaterEmail)
  const safeCompany = companyName ? escapeHtml(companyName) : "AccounTax"

  await transporter.sendMail({
    from: `"AccounTax" <${process.env.EMAIL_USER}>`,
    to,
    subject: "Your permissions have been updated",
    html: `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #ddd; border-radius: 8px; overflow: hidden;">
      <header style="background-color: #151515; padding: 20px; text-align: center;">
        <h1 style="font-size: 20px; color: #ffffff; margin: 0;">Your Permissions Have Been Updated</h1>
      </header>
      <div style="padding: 20px;">
        <p style="font-size: 16px; color: #333;">Hello, ${safeName}!</p>
        <p style="font-size: 16px; color: #333;">
          We wanted to inform you that your permissions on ${safeCompany} have been updated.
        </p>
        <p style="font-size: 16px; color: #333;">
          Updated By: <a href="mailto:${safeUpdater}" style="color: #151515;">${safeUpdater}</a>
        </p>
        <p style="font-size: 16px; color: #333;">
          Please review your account to see the changes and ensure everything is as expected.
        </p>
        <p style="font-size: 16px; color: #333;">
          If you did not expect this change or have any questions, please contact our support team immediately.
        </p>
        <p style="font-size: 16px; color: #333;">
          Thank you for being a valued member of ${safeCompany}.
        </p>
        <p style="font-size: 16px; color: #333;">
          Best regards,<br>The AccounTax Team
        </p>
      </div>
      <footer style="background-color: #f5f5f5; padding: 10px; text-align: center;">
        <p style="font-size: 14px; color: #999; margin: 0;">&copy; ${new Date().getFullYear()} AccounTax. All rights reserved.</p>
      </footer>
    </div>
    `,
  })
}

