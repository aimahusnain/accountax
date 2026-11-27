"use client"

import Link from "next/link"
import { useState } from "react"

const inputClass =
  "h-11 rounded-md border border-[#d6d7da] bg-white px-3 text-sm placeholder:text-[#a3a4a6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#151515]"

type Step = "email" | "otp" | "success"

export function ForgotPasswordForm() {
  const [step, setStep] = useState<Step>("email")
  const [email, setEmail] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isResending, setIsResending] = useState(false)

  function handleEmailSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return
    setIsSubmitting(true)
    const data = new FormData(event.currentTarget)
    setEmail(String(data.get("email") ?? ""))
    setStep("otp")
    setIsSubmitting(false)
  }

  function handleOtpSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return
    setIsSubmitting(true)
    setStep("success")
  }

  if (step === "success") {
    return (
      <div className="mt-8 flex flex-col gap-4">
        <div className="rounded-md border border-[#d6d7da] bg-[#eff0f3] px-4 py-3 text-sm leading-6 text-[#141416]">
          Your password has been updated. You can now sign in with your new
          password.
        </div>
        <Link
          href="/sign-in"
          className="inline-flex h-11 w-full items-center justify-center rounded-md bg-[#151515] text-sm font-semibold text-white transition-colors hover:bg-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#151515]"
        >
          Back to sign in
        </Link>
      </div>
    )
  }

  if (step === "otp") {
    return (
      <form className="mt-8 flex flex-col gap-4" onSubmit={handleOtpSubmit}>
        <div className="rounded-md border border-[#d6d7da] bg-[#eff0f3] px-4 py-3 text-sm leading-6 text-[#141416]">
          We sent a 6-digit code to{" "}
          <span className="font-medium">{email}</span>. Enter it below to
          continue.
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="otp" className="text-[13px] font-medium text-[#141416]">
            Verification code
          </label>
          <input
            id="otp"
            name="otp"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            required
            minLength={6}
            maxLength={6}
            pattern="\d{6}"
            placeholder="••••••"
            className={`${inputClass} text-center text-lg tracking-[0.4em]`}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="password" className="text-[13px] font-medium text-[#141416]">
            New password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            placeholder="At least 8 characters"
            className={inputClass}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="confirm-password" className="text-[13px] font-medium text-[#141416]">
            Confirm new password
          </label>
          <input
            id="confirm-password"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            placeholder="Repeat your new password"
            className={inputClass}
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 inline-flex h-11 w-full items-center justify-center rounded-md bg-[#151515] text-sm font-semibold text-white transition-colors hover:bg-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#151515] disabled:opacity-60"
        >
          {isSubmitting ? "Verifying…" : "Verify & reset password"}
        </button>

        <div className="flex items-center justify-between text-[12px] text-[#66676a]">
          <button
            type="button"
            onClick={() => setStep("email")}
            className="transition-colors hover:text-[#141416]"
          >
            Use a different email
          </button>
          <button
            type="button"
            disabled={isResending}
            onClick={() => {
              setIsResending(true)
              setTimeout(() => setIsResending(false), 1500)
            }}
            className="transition-colors hover:text-[#141416] disabled:opacity-60"
          >
            {isResending ? "Sent" : "Resend code"}
          </button>
        </div>
      </form>
    )
  }

  return (
    <form className="mt-8 flex flex-col gap-4" onSubmit={handleEmailSubmit}>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="email" className="text-[13px] font-medium text-[#141416]">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="you@company.com"
          className={inputClass}
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="mt-2 inline-flex h-11 w-full items-center justify-center rounded-md bg-[#151515] text-sm font-semibold text-white transition-colors hover:bg-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#151515] disabled:opacity-60"
      >
        {isSubmitting ? "Sending…" : "Send verification code"}
      </button>
    </form>
  )
}
