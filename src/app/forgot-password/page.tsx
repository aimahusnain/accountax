import Link from "next/link"
import type { Metadata } from "next"
import { ForgotPasswordForm } from "@/components/forgot-password-form"
import { redirectIfAuthed } from "@/lib/require-guest"

export const metadata: Metadata = {
  title: "Forgot password — AccounTax",
  description: "Reset your AccounTax password.",
}

export const instant = false

export default async function ForgotPasswordPage() {
  await redirectIfAuthed()

  return (
    <main className="flex flex-1 items-center justify-center px-5 py-16">
      <div className="w-full max-w-md rounded-[14px] border border-black/5 bg-white p-8 text-[#141416] shadow-[0_8px_18px_rgba(0,0,0,0.08)] sm:p-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#151515]"
        >
          <span aria-hidden="true" className="size-5 rounded-[6px] bg-[#151515]" />
          <span className="text-[20px] font-semibold tracking-[-0.04em] text-[#151515]">
            AccounTax
          </span>
        </Link>

        <h1 className="mt-8 text-[clamp(1.6rem,4vw,2rem)] leading-tight tracking-tighter text-[#141416]">
          Forgot your password?
        </h1>
        <p className="mt-2 text-sm leading-6 text-[#66676a]">
          Enter your email and we&apos;ll send you a verification code to reset
          your password.
        </p>

        <ForgotPasswordForm />

        <p className="mt-6 text-center text-[13px] text-[#66676a]">
          Remembered it?{" "}
          <Link
            href="/sign-in"
            className="font-medium text-[#141416] underline-offset-4 transition-colors hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </main>
  )
}
