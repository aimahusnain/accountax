import Link from "next/link"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Server error — AccounTax",
  description: "There is a problem with the server configuration.",
  robots: { index: false },
}

export default function ServerErrorPage() {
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
          Server error
        </h1>
        <p className="mt-2 text-sm leading-6 text-[#66676a]">
          There is a problem with the server configuration. Check the server
          logs for more information.
        </p>

        <Link
          href="/sign-in"
          className="mt-8 inline-flex h-10 w-full items-center justify-center rounded-lg bg-[#151515] px-4 text-sm font-medium text-white transition-colors hover:bg-[#2a2a2e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#151515]"
        >
          Sign in
        </Link>
      </div>
    </main>
  )
}
