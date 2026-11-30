"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

const footerColumns = [
  {
    title: "Product",
    links: [
      { label: "Overview", href: "/#hero-title" },
      { label: "Features", href: "/#features" },
      { label: "Pricing", href: "/#pricing" },
      { label: "Sign in", href: "/sign-in" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "mailto:hello@afternoon.studio?subject=About%20AccounTax" },
      { label: "Contact", href: "/#contact" },
      { label: "Careers", href: "mailto:hello@afternoon.studio?subject=Careers" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "FAQs", href: "/#faq-title" },
      { label: "Support", href: "/contact" },
      { label: "Book a demo", href: "/contact" },
      { label: "Book free demo", href: "/contact" },
    ],
  },
]

export function Footer() {
  const pathname = usePathname()

  if (pathname?.startsWith("/dashboard")) {
    return null
  }

  return (
    <>
      <section
        aria-labelledby="closing-cta-title"
        className="border-t border-[#e3e4e7] bg-[#f7f8fa] px-5 py-10 text-[#141416] sm:px-8 sm:py-11"
      >
        <div className="mx-auto flex max-w-[884px] flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <h2 id="closing-cta-title" className="text-[clamp(1.7rem,3.2vw,2.1rem)] leading-tight tracking-tighter">
            <span className="font-semibold">Ready to close the books?</span> Start today.
          </h2>
          <div className="flex flex-wrap gap-3">
            <a
              href="/contact"
              className="inline-flex min-h-10 items-center justify-center bg-[#151515] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#303033] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#151515]"
            >
              Book free demo
            </a>
            <a
              href="/contact"
              className="inline-flex min-h-10 items-center justify-center border border-[#9b9ca0] px-5 text-xs font-medium text-[#141416] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#151515]"
            >
              Book a demo
            </a>
          </div>
        </div>
      </section>

      <footer className="bg-[#151515] px-5 py-10 text-white sm:px-8 sm:py-12">
        <div className="mx-auto max-w-[884px]">
          <div className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-4 sm:gap-8">
            <div className="col-span-2 sm:col-span-1">
              <Link
                href="/#hero-title"
                className="inline-flex items-center gap-2.5 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                <span aria-hidden="true" className="size-5 rounded-[6px] bg-white" />
                <span className="text-[15px] font-semibold tracking-[-0.04em]">AccounTax</span>
              </Link>
              <p className="mt-3 max-w-[180px] text-xs leading-5 text-white/55">
                Invoicing, expenses, payroll, and reports — all in one calm place.
              </p>
            </div>

            {footerColumns.map((column) => (
              <nav key={column.title} aria-label={`${column.title} links`}>
                <h3 className="text-[11px] font-semibold">{column.title}</h3>
                <ul className="mt-4 flex flex-col gap-2.5">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        className="text-xs text-white/60 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>

          <div className="mt-10 flex flex-col gap-4 border-t border-white/15 pt-5 text-[11px] text-white/60 sm:flex-row sm:items-center sm:justify-between">
            <p>
              © 2026 AccounTax. All rights reserved. Made by{" "}
              <a
                href="https://devkins.dev"
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                devkins.dev
              </a>
            </p>
            <div className="flex items-center gap-5">
              <a href="mailto:hello@afternoon.studio?subject=Privacy%20Policy" className="transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
                Privacy
              </a>
              <a href="mailto:hello@afternoon.studio?subject=Terms%20of%20Service" className="transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
                Terms
              </a>
              <a href="mailto:hello@afternoon.studio" className="transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
                Email
              </a>
            </div>
          </div>
        </div>
      </footer>
    </>
  )
}
