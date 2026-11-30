"use client"

import type { MouseEvent, KeyboardEvent } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { signOut } from "next-auth/react"
import { Menu, X } from "lucide-react"

const menuItems = [
  { label: "Product", href: "/#hero-title" },
  { label: "Features", href: "/#features" },
  { label: "Pricing", href: "/#pricing" },
  { label: "Docs", href: "/contact" },
]

type HeaderUser = {
  name?: string | null
  email?: string | null
  image?: string | null
}

function closeMobileMenu(event: MouseEvent<HTMLAnchorElement>) {
  event.currentTarget.closest("details")?.removeAttribute("open")
}

function handleMenuKeyDown(event: KeyboardEvent<HTMLDetailsElement>) {
  if (event.key === "Escape") {
    event.currentTarget.open = false
    event.currentTarget.querySelector("summary")?.focus()
  }
}

function userInitial(user: HeaderUser) {
  return (user.name ?? user.email ?? "?").charAt(0).toUpperCase()
}

export function SiteHeader({ user }: { user?: HeaderUser | null }) {
  const pathname = usePathname()

  if (pathname?.startsWith("/dashboard")) {
    return null
  }

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#151515] text-white">
      <div className="relative flex h-15.5 w-full items-center justify-between px-5 lg:px-35">
        <Link href="/" className="inline-flex items-center gap-2.5 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
          <span aria-hidden="true" className="size-5 rounded-[6px] bg-white" />
          <span className="text-[20px] font-semibold tracking-[-0.04em]">AccounTax</span>
        </Link>

        <nav aria-label="Main navigation" className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-8 md:flex">
          {menuItems.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="text-[14px] text-white/75 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-5 md:flex">
          {user ? (
            <>
              <Link
                href="/dashboard"
                className="flex items-center gap-2.5 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                <span
                  aria-hidden="true"
                  className="grid size-8 place-items-center rounded-full bg-white/10 text-[13px] font-semibold"
                >
                  {userInitial(user)}
                </span>
                <span className="max-w-40 truncate text-[14px] text-white/85">
                  {user.name ?? user.email}
                </span>
              </Link>
              <button
                type="button"
                onClick={() => signOut({ redirectTo: "/" })}
                className="text-[14px] text-white/75 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link
                href="/sign-in"
                className="text-[14px] text-white/85 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                Sign in
              </Link>
              <Link
                href="/contact"
                className="inline-flex h-9 items-center justify-center bg-white px-4 text-[15px] font-medium text-[#151515] transition-colors hover:bg-white/85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                Book free demo
              </Link>
            </>
          )}
        </div>

        <details className="group relative md:hidden" onKeyDown={handleMenuKeyDown}>
          <summary
            aria-label="Toggle navigation menu"
            className="flex size-10 cursor-pointer list-none items-center justify-center rounded-sm text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white [&::-webkit-details-marker]:hidden"
          >
            <Menu aria-hidden="true" className="size-5 group-open:hidden" />
            <X aria-hidden="true" className="hidden size-5 group-open:block" />
          </summary>
          <nav
            aria-label="Mobile navigation"
            className="absolute right-0 top-[calc(100%+12px)] flex w-[min(20rem,calc(100vw-2.5rem))] flex-col gap-1 border border-white/10 bg-[#1b1b1b] p-2 shadow-xl"
          >
            {menuItems.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={closeMobileMenu}
                className="px-3 py-3 text-sm text-white/80 transition-colors hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white"
              >
                {item.label}
              </a>
            ))}
            {user ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={closeMobileMenu}
                  className="flex items-center gap-2.5 px-3 py-3 text-sm text-white/80 transition-colors hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white"
                >
                  <span
                    aria-hidden="true"
                    className="grid size-7 place-items-center rounded-full bg-white/10 text-[12px] font-semibold"
                  >
                    {userInitial(user)}
                  </span>
                  <span className="truncate">{user.name ?? user.email}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => signOut({ redirectTo: "/" })}
                  className="mt-1 flex min-h-11 items-center justify-center px-4 text-sm font-medium text-white/80 transition-colors hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/sign-in"
                  onClick={closeMobileMenu}
                  className="px-3 py-3 text-sm text-white/80 transition-colors hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white"
                >
                  Sign in
                </Link>
                <Link
                  href="/contact"
                  onClick={closeMobileMenu}
                  className="mt-1 flex min-h-11 items-center justify-center bg-white px-4 text-sm font-medium text-[#151515] transition-colors hover:bg-white/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  Book free demo
                </Link>
              </>
            )}
          </nav>
        </details>
      </div>
    </header>
  )
}
