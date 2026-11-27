import Link from "next/link"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Sign in — AccounTax",
  description: "Sign in to your AccounTax account.",
}

export default function SignInPage() {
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
          Welcome back
        </h1>
        <p className="mt-2 text-sm leading-6 text-[#66676a]">
          Sign in to pick up right where you left off.
        </p>

        <form className="mt-8 flex flex-col gap-4" action="#">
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
              className="h-11 rounded-md border border-[#d6d7da] bg-white px-3 text-sm placeholder:text-[#a3a4a6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#151515]"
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
              className="h-11 rounded-md border border-[#d6d7da] bg-white px-3 text-sm placeholder:text-[#a3a4a6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#151515]"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="password" className="text-[13px] font-medium text-[#141416]">
                Password
              </label>
              <Link
                href="/forgot-password"
                className="text-[12px] text-[#66676a] transition-colors hover:text-[#141416]"
              >
                Forgot password?
              </Link>
            </div>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              placeholder="••••••••"
              className="h-11 rounded-md border border-[#d6d7da] bg-white px-3 text-sm placeholder:text-[#a3a4a6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#151515]"
            />
          </div>

          <button
            type="submit"
            className="mt-2 inline-flex h-11 w-full items-center justify-center rounded-md bg-[#151515] text-sm font-semibold text-white transition-colors hover:bg-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#151515]"
          >
            Sign in
          </button>
        </form>

        <p className="mt-6 text-center text-[13px] text-[#66676a]">
          Don&apos;t have an account?{" "}
          <Link
            href="/sign-up"
            className="font-medium text-[#141416] underline-offset-4 transition-colors hover:underline"
          >
            Book a free demo
          </Link>
        </p>
      </div>
    </main>
  )
}
