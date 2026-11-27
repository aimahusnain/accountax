import { ArrowRight } from "lucide-react"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

const questions = [
  {
    value: "easy",
    question: "Is AccounTax easy to use if I'm not an accountant?",
    answer:
      "Yes — that's the whole point. AccounTax is built for founders and small teams, with plain-language reports, one-click invoicing, and automated expense tracking. No accounting degree required.",
  },
  {
    value: "migrate",
    question: "Can I switch from QuickBooks or spreadsheets?",
    answer:
      "Absolutely. Import your customers, vendors, and chart of accounts from QuickBooks, Xero, or a CSV export. Our team helps with the migration so nothing gets lost along the way.",
  },
  {
    value: "bank",
    question: "Does it connect to my bank?",
    answer:
      "Yes. AccounTax syncs with thousands of banks and automatically categorizes transactions, so your books stay up to date without manual entry.",
  },
  {
    value: "invoicing",
    question: "Can I send invoices and get paid online?",
    answer:
      "Yes. Create and send professional invoices in seconds, accept card and bank payments online, and automatically match payments to invoices.",
  },
  {
    value: "taxes",
    question: "Does it help with taxes?",
    answer:
      "AccounTax tracks deductible expenses, organizes receipts, and generates the reports your accountant needs at tax time — so you're never scrambling in April.",
  },
  {
    value: "payroll",
    question: "Does it handle payroll?",
    answer:
      "Payroll is built in. Run payroll on schedule, handle taxes and deductions automatically, and keep employee records in the same place as the rest of your books.",
  },
  {
    value: "team",
    question: "Can my accountant or team access it?",
    answer:
      "Yes. Invite your accountant, bookkeeper, or teammates with role-based access — they see exactly what they need, nothing more.",
  },
  {
    value: "security",
    question: "Is my financial data secure?",
    answer:
      "Your data is encrypted in transit and at rest, with bank-level security and regular backups. You control who has access to what.",
  },
]

export function FAQSection() {
  return (
    <section
      aria-labelledby="faq-title"
      className="bg-[#eff0f3] px-5 py-16 text-[#141416] sm:px-8 sm:py-20"
    >
      <div className="mx-auto grid max-w-[884px] gap-10 md:grid-cols-[0.9fr_1.7fr] md:gap-14 lg:gap-20">
        <div>
          <h2 id="faq-title" className="text-[25px] leading-tight tracking-[-0.05em]">
            <span>Questions,</span> answered
          </h2>
          <p className="mt-4 max-w-[240px] text-sm leading-6 text-[#66676a]">
            A few quick answers to help your team get moving.
          </p>
          <a
            href="mailto:hello@afternoon.studio?subject=Support%20question"
            className="mt-5 inline-flex min-h-8 items-center gap-1 text-xs font-medium transition-colors hover:text-[#606268] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#141416]"
          >
            Contact support
            <ArrowRight aria-hidden="true" className="size-3.5" />
          </a>
        </div>

        <Accordion
          aria-label="Frequently asked questions"
          defaultValue={["easy"]}
          className="w-full"
        >
          {questions.map((item) => (
            <AccordionItem
              key={item.value}
              value={item.value}
              className="border-b border-[#d6d7da] last:border-b"
            >
              <AccordionTrigger className="min-h-[56px] rounded-none px-5 py-4 text-[14px] font-medium text-[#141416] hover:no-underline focus-visible:ring-2 focus-visible:ring-[#141416]/40">
                {item.question}
              </AccordionTrigger>
              <AccordionContent className="text-[13px] leading-6 text-[#66676a]">
                <p>{item.answer}</p>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  )
}
