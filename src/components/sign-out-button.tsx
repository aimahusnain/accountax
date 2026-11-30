"use client"

import { signOut } from "next-auth/react"

export function SignOutButton({ className }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={() => signOut({ redirectTo: "/" })}
      className={
        className ??
        "mt-6 inline-flex h-11 w-full items-center justify-center rounded-md border border-[#d6d7da] bg-white text-sm font-semibold text-[#141416] transition-colors hover:bg-[#eff0f3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#151515]"
      }
    >
      Sign out
    </button>
  )
}
