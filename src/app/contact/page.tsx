import Link from "next/link"
import type { Metadata } from "next"
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react"
import { ContactForm } from "@/components/contact-form"
import { auth } from "@/auth"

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

export const instant = false

export default async function ContactPage() {
  const session = await auth()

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

          <ContactForm />
        </div>

        <p className="mt-10 border-t border-black/5 pt-6 text-center text-[13px] text-[#66676a]">
          {session?.user ? (
            <>
              Signed in?{" "}
              <Link
                href="/dashboard"
                className="font-medium text-[#141416] underline-offset-4 transition-colors hover:underline"
              >
                Go to dashboard
              </Link>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <Link
                href="/sign-in"
                className="font-medium text-[#141416] underline-offset-4 transition-colors hover:underline"
              >
                Sign in
              </Link>
            </>
          )}
        </p>
      </div>
    </main>
  )
}
