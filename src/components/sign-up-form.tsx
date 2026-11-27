"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"

const inputClass =
  "h-11 rounded-md border border-[#d6d7da] bg-white px-3 text-sm placeholder:text-[#a3a4a6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#151515]"

export function SignUpForm() {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return
    setIsSubmitting(true)
    router.push("/contact")
  }

  return (
    <form className="mt-8 flex flex-col gap-4" onSubmit={handleSubmit}>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="name" className="text-[13px] font-medium text-[#141416]">
          Full name
        </label>
        <input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          required
          placeholder="Alex Rivera"
          className={inputClass}
        />
      </div>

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

      <div className="flex flex-col gap-1.5">
        <label htmlFor="company-code" className="text-[13px] font-medium text-[#141416]">
          Company code
        </label>
        <input
          id="company-code"
          name="companyCode"
          type="text"
          autoComplete="organization"
          required
          placeholder="e.g. ACC-1024"
          className={inputClass}
        />
        <p className="text-[12px] leading-5 text-[#66676a]">
          Get this code from your company administrator.
        </p>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="password" className="text-[13px] font-medium text-[#141416]">
          Password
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

      <label className="flex items-start gap-2.5 text-[13px] leading-5 text-[#66676a]">
        <input
          type="checkbox"
          required
          className="mt-0.5 size-4 accent-[#151515]"
        />
        <span>
          I agree to the{" "}
          <a href="mailto:hello@afternoon.studio?subject=Terms%20of%20Service" className="text-[#141416] underline-offset-4 hover:underline">
            Terms
          </a>{" "}
          and{" "}
          <a href="mailto:hello@afternoon.studio?subject=Privacy%20Policy" className="text-[#141416] underline-offset-4 hover:underline">
            Privacy Policy
          </a>
          .
        </span>
      </label>

      <button
        type="submit"
        disabled={isSubmitting}
        className="mt-2 inline-flex h-11 w-full items-center justify-center rounded-md bg-[#151515] text-sm font-semibold text-white transition-colors hover:bg-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#151515] disabled:opacity-60"
      >
        {isSubmitting ? "Redirecting…" : "Book free demo"}
      </button>
    </form>
  )
}
