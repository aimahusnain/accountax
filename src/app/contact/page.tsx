import Link from "next/link"
import type { Metadata } from "next"
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react"

export const metadata: Metadata = {
  title: "Contact us — AccounTax",
  description: "Get in touch with the AccounTax team.",
}

const contactOptions = [
  {
    label: "Email",
    detail: "hello@afternoon.studio",
    href: "mailto:hello@afternoon.studio",
    Icon: Mail,
  },
  {
    label: "Phone",
    detail: "+1 555 0100",
    href: "tel:+15550100",
    Icon: Phone,
  },
  {
    label: "Chat",
    detail: "Weekdays, 9 to 5",
    href: "mailto:hello@afternoon.studio?subject=Chat%20with%20the%20team",
    Icon: MessageCircle,
  },
  {
    label: "Office",
    detail: "By appointment",
    href: "mailto:hello@afternoon.studio?subject=Office%20appointment",
    Icon: MapPin,
  },
]

const inputClass =
  "h-11 rounded-md border border-[#d6d7da] bg-white px-3 text-sm placeholder:text-[#a3a4a6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#151515]"

export default function ContactPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-5 py-16">
      <div className="w-full max-w-3xl rounded-[14px] border border-black/5 bg-white p-8 text-[#141416] shadow-[0_8px_18px_rgba(0,0,0,0.08)] sm:p-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#151515]"
        >
          <span aria-hidden="true" className="size-5 rounded-[6px] bg-[#151515]" />
          <span className="text-[20px] font-semibold tracking-[-0.04em] text-[#151515]">
            AccounTax
          </span>
        </Link>

        <div className="mt-8 grid gap-10 md:grid-cols-[0.9fr_1.1fr] md:gap-12">
          <div>
            <h1 className="text-[clamp(1.6rem,4vw,2rem)] leading-tight tracking-tighter text-[#141416]">
              Contact us
            </h1>
            <p className="mt-2 text-sm leading-6 text-[#66676a]">
              Questions about pricing, setup, or your company workspace? Send us a
              message and we&apos;ll get back to you.
            </p>

            <ul className="mt-8 flex flex-col gap-5">
              {contactOptions.map(({ label, detail, href, Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    className="group flex items-start gap-3 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#151515]"
                  >
                    <span className="grid size-9 shrink-0 place-items-center rounded-[9px] border border-[#d6d7da] transition-colors group-hover:bg-[#eff0f3]">
                      <Icon aria-hidden="true" className="size-4" strokeWidth={1.6} />
                    </span>
                    <span>
                      <span className="block text-[13px] font-medium text-[#141416]">
                        {label}
                      </span>
                      <span className="mt-0.5 block text-[12px] text-[#66676a]">
                        {detail}
                      </span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <form
            action="mailto:hello@afternoon.studio"
            method="post"
            encType="text/plain"
            className="flex flex-col gap-4"
          >
            <input type="hidden" name="subject" value="AccounTax contact request" />

            <div className="flex flex-col gap-1.5">
              <label htmlFor="name" className="text-[13px] font-medium text-[#141416]">
                Name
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
                placeholder="e.g. ACC-1024"
                className={inputClass}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="message" className="text-[13px] font-medium text-[#141416]">
                Message
              </label>
              <textarea
                id="message"
                name="message"
                required
                rows={4}
                placeholder="How can we help?"
                className="resize-y rounded-md border border-[#d6d7da] bg-white px-3 py-2.5 text-sm placeholder:text-[#a3a4a6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#151515]"
              />
            </div>

            <button
              type="submit"
              className="mt-2 inline-flex h-11 w-full items-center justify-center rounded-md bg-[#151515] text-sm font-semibold text-white transition-colors hover:bg-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#151515]"
            >
              Send message
            </button>
            <p className="text-center text-[12px] text-[#66676a]">
              We reply within a day.
            </p>
          </form>
        </div>

        <p className="mt-10 border-t border-black/5 pt-6 text-center text-[13px] text-[#66676a]">
          Already have an account?{" "}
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
