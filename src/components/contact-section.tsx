import { Mail, MapPin, MessageCircle, Phone } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

const contactOptions = [
  {
    label: "Email",
    detail: "Answers within a day",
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

export function ContactSection() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="bg-[#eff0f3] px-5 py-14 text-[#141416] sm:px-8 sm:py-16"
    >
      <div className="mx-auto max-w-[884px] border-t border-[#d6d7da] pt-12 md:pt-16">
        <div className="grid gap-9 md:grid-cols-[0.9fr_1.3fr] md:gap-14 lg:gap-20">
          <div>
            <h2 id="contact-title" className="text-[30px] leading-tight tracking-[-0.055em]">
              Talk to the team
            </h2>
            <p className="mt-4 max-w-[320px] text-sm leading-6 text-[#66676a]">
              Tell us what you&apos;re planning. We&apos;ll help you find the right next step.
            </p>
          </div>

          <form
            action="mailto:hello@afternoon.studio"
            method="post"
            encType="text/plain"
            className="flex flex-col gap-4"
          >
            <input type="hidden" name="subject" value="Website contact request" />
            <FieldGroup className="grid grid-cols-1 gap-x-3 gap-y-3 sm:grid-cols-2">
              <Field className="gap-1.5">
                <FieldLabel htmlFor="contact-name" className="text-[11px] font-medium text-[#141416]">
                  Name
                </FieldLabel>
                <Input
                  id="contact-name"
                  name="name"
                  autoComplete="name"
                  placeholder="Your name"
                  required
                  className="h-9 rounded-none border-[#a7a8ac] px-3 text-xs shadow-none placeholder:text-[#77797d] focus-visible:border-[#1b294b] focus-visible:ring-1 focus-visible:ring-[#1b294b]"
                />
              </Field>
              <Field className="gap-1.5">
                <FieldLabel htmlFor="contact-email" className="text-[11px] font-medium text-[#141416]">
                  Email
                </FieldLabel>
                <Input
                  id="contact-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  required
                  className="h-9 rounded-none border-[#a7a8ac] px-3 text-xs shadow-none placeholder:text-[#77797d] focus-visible:border-[#1b294b] focus-visible:ring-1 focus-visible:ring-[#1b294b]"
                />
              </Field>
              <Field className="gap-1.5 sm:col-span-2">
                <FieldLabel htmlFor="contact-message" className="text-[11px] font-medium text-[#141416]">
                  Message
                </FieldLabel>
                <Textarea
                  id="contact-message"
                  name="message"
                  placeholder="How can we help?"
                  required
                  className="min-h-[96px] resize-y rounded-none border-[#a7a8ac] px-3 py-2.5 text-xs shadow-none placeholder:text-[#77797d] focus-visible:border-[#1b294b] focus-visible:ring-1 focus-visible:ring-[#1b294b]"
                />
              </Field>
            </FieldGroup>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <Button
                type="submit"
                className="h-9 rounded-none bg-[#1b294b] px-5 text-xs text-white hover:bg-[#293861]"
              >
                Send message
              </Button>
              <p className="text-[11px] text-[#66676a]">We reply within a day.</p>
            </div>
          </form>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-x-5 gap-y-8 border-t border-[#d6d7da] pt-6 sm:grid-cols-4 sm:gap-6">
          {contactOptions.map(({ label, detail, href, Icon }) => (
            <a
              key={label}
              href={href}
              className="group flex flex-col items-start rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#141416]"
            >
              <span className="grid size-8 place-items-center rounded-[9px] border border-[#a7a8ac] transition-colors group-hover:bg-white/60">
                <Icon aria-hidden="true" className="size-4" strokeWidth={1.6} />
              </span>
              <span className="mt-2 text-[13px] font-medium">{label}</span>
              <span className="mt-1 text-[11px] text-[#66676a]">{detail}</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
