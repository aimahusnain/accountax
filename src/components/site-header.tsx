"use client"

import type { MouseEvent, KeyboardEvent } from "react"
import { Menu, X } from "lucide-react"

const menuItems = [
  { label: "Product", href: "/#hero-title" },
  { label: "Features", href: "/#features" },
  { label: "Pricing", href: "mailto:hello@afternoon.studio?subject=Pricing" },
  { label: "Docs", href: "mailto:hello@afternoon.studio?subject=Documentation" },
]

function closeMobileMenu(event: MouseEvent<HTMLAnchorElement>) {
  event.currentTarget.closest("details")?.removeAttribute("open")
}

function handleMenuKeyDown(event: KeyboardEvent<HTMLDetailsElement>) {
  if (event.key === "Escape") {
    event.currentTarget.open = false
    event.currentTarget.querySelector("summary")?.focus()
  }
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#151515] text-white">
      <div className="relative flex h-15.5 w-full items-center justify-between px-5 lg:px-35">
        <a href="#hero-title" className="inline-flex items-center gap-2.5 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
          <span aria-hidden="true" className="size-5 rounded-[6px] bg-white" />
          <span className="text-[20px] font-semibold tracking-[-0.04em]">AccounTax</span>
        </a>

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
          <a
            href="/sign-in"
            className="text-[14px] text-white/85 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            Sign in
          </a>
          <a
            href="/sign-up"
            className="inline-flex h-9 items-center justify-center bg-white px-4 text-[15px] font-medium text-[#151515] transition-colors hover:bg-white/85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            Get started
          </a>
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
                className="px-3 py-3 text-sm text-white/80 transition-colors hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white"
              >
                {item.label}
              </a>
            ))}
            <a
              href="/sign-in"
              onClick={closeMobileMenu}
              className="px-3 py-3 text-sm text-white/80 transition-colors hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white"
            >
              Sign in
            </a>
            <a
              href="/sign-up"
              onClick={closeMobileMenu}
              className="mt-1 flex min-h-11 items-center justify-center bg-white px-4 text-sm font-medium text-[#151515] transition-colors hover:bg-white/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Get started
            </a>
          </nav>
        </details>
      </div>
    </header>
  )
}
