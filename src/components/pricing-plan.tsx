import { Check } from "lucide-react"

const includedFeatures = [
  "Unlimited users",
  "Multi-companies",
  "100+ features and reports",
]

export function PricingPlan() {
  return (
    <section
      id="pricing"
      aria-labelledby="pricing-title"
      className="bg-[#151515] px-5 py-14 text-white sm:px-8 sm:py-16"
    >
      <div className="mx-auto max-w-[1000px] border-t border-white/10 pt-12 md:pt-16">
        <div className="grid gap-8 md:grid-cols-[1fr_auto] md:items-end md:gap-12">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.16em] text-white/50">
              OUR PRICING
            </p>
            <h1
              id="pricing-title"
              className="mt-3 text-[clamp(2.5rem,5vw,4rem)] font-medium leading-[1.02] tracking-[-0.06em]"
            >
              Pricing  Plan
            </h1>
            <p className="mt-4 text-base text-white/60 sm:text-lg">
              Easy and affordable payment plans
            </p>
          </div>

          <div className="flex flex-col items-start gap-3 md:items-end md:text-right">
            <p className="max-w-[360px] text-lg font-medium leading-snug tracking-[-0.035em] sm:text-xl">
              #1 Accounting Software in Pakistan
            </p>
            <p className="text-xs text-white/60">
              Used by more than 500 Businesses in Pakistan
            </p>
            <a
              href="/sign-up"
              className="inline-flex min-h-10 items-center justify-center border border-white/25 px-5 text-xs font-medium text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              Free Demo
            </a>
          </div>
        </div>

        <article className="mx-auto mt-12 max-w-[640px] border border-white/10 bg-[#1e1f22] shadow-[0_16px_48px_rgba(0,0,0,0.35)] sm:mt-14">
          <div className="border-b border-white/10 px-6 py-6 sm:px-9 sm:py-7">
            <p className="text-[11px] font-semibold tracking-[0.14em] text-white/50">
              STANDARD
            </p>
            <div className="mt-4 flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <p className="text-[clamp(2.5rem,6vw,3.75rem)] font-medium leading-none tracking-[-0.065em]">
                Rs.6,600
              </p>
              <span className="text-sm text-white/60">per month*</span>
            </div>
            <p className="mt-3 text-xs text-white/60">
              Billed Annually at Rs.79,200 / Year
            </p>
          </div>

          <div className="px-6 py-6 sm:px-9 sm:py-8">
            <h2 className="text-xs font-semibold">Included in Standard</h2>
            <ul className="mt-5 grid gap-4 sm:grid-cols-2">
              {includedFeatures.map((feature) => (
                <li key={feature} className="flex items-start gap-2.5 text-sm text-white/80">
                  <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-white" strokeWidth={2} />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
            <a
              href="/sign-up"
              className="mt-8 inline-flex min-h-11 w-full items-center justify-center bg-white px-6 text-xs font-semibold tracking-[0.04em] text-[#151515] transition-colors hover:bg-white/85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              GET STARTED
            </a>
          </div>
        </article>
      </div>
    </section>
  )
}
