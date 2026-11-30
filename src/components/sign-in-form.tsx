"use client"

import { useRouter } from "next/navigation"
import { signIn } from "next-auth/react"
import { useState } from "react"

const inputClass =
  "h-11 rounded-md border border-[#d6d7da] bg-white px-3 text-sm placeholder:text-[#a3a4a6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#151515]"

export function SignInForm() {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return
    setIsSubmitting(true)
    setError(null)

    const data = new FormData(event.currentTarget)
    const result = await signIn("credentials", {
      email: data.get("email"),
      password: data.get("password"),
      redirect: false,
    })

    setIsSubmitting(false)

    if (result?.error) {
      setError("Invalid email or password. Please try again.")
      return
    }

    router.push("/dashboard")
    router.refresh()
  }

  return (
    <div className="mt-8 flex flex-col gap-4">
      <button
        type="button"
        onClick={() => signIn("google", { redirectTo: "/dashboard" })}
        className="inline-flex h-11 w-full items-center justify-center gap-2.5 rounded-md border border-[#d6d7da] bg-white text-sm font-semibold text-[#141416] transition-colors hover:bg-[#eff0f3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#151515]"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4">
          <path
            fill="#4285F4"
            d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.1h6.5c-.1 1.1-.8 2.7-2.4 3.8l-.02.15 3.5 2.7.24.02c2.2-2 3.5-5 3.5-8.6z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.8-2.9c-1 .7-2.4 1.2-4.1 1.2-3.1 0-5.8-2.1-6.8-5l-.14.01-3.6 2.8-.05.13C3.4 21.3 7.4 24 12 24z"
          />
          <path
            fill="#FBBC05"
            d="M5.2 14.4c-.2-.7-.4-1.5-.4-2.4s.1-1.7.4-2.4l-.01-.16-3.7-2.9-.12.06C.4 8.3 0 10.1 0 12s.4 3.7 1.1 5.3l4.1-2.9z"
          />
          <path
            fill="#EA4335"
            d="M12 4.6c1.8 0 3 .8 3.7 1.4l3.3-3.2C17.9 1.1 15.2 0 12 0 7.4 0 3.4 2.7 1.1 6.7l4.1 2.9c1-2.9 3.7-5 6.8-5z"
          />
        </svg>
        Continue with Google
      </button>

      <div className="flex items-center gap-3 text-[11px] text-[#a3a4a6]">
        <span className="h-px flex-1 bg-[#e3e4e7]" />
        or
        <span className="h-px flex-1 bg-[#e3e4e7]" />
      </div>

      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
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
          <div className="flex items-center justify-between">
            <label htmlFor="password" className="text-[13px] font-medium text-[#141416]">
              Password
            </label>
            <a
              href="/forgot-password"
              className="text-[12px] text-[#66676a] transition-colors hover:text-[#141416]"
            >
              Forgot password?
            </a>
          </div>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            placeholder="••••••••"
            className={inputClass}
          />
        </div>

        {error && (
          <p role="alert" className="text-[13px] text-red-600">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 inline-flex h-11 w-full items-center justify-center rounded-md bg-[#151515] text-sm font-semibold text-white transition-colors hover:bg-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#151515] disabled:opacity-60"
        >
          {isSubmitting ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </div>
  )
}
