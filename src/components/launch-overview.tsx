"use client"

const featureCards = [
  {
    title: "Invoices in one click",
    description: "Send polished invoices and get paid faster.",
  },
  {
    title: "Reports ready for your accountant",
    description: "P&L, balance sheet, and tax reports on demand.",
  },
  {
    title: "Tax season, handled",
    description: "Receipts and deductions organized year-round.",
  },
  {
    title: "Real-time profit & loss",
    description: "Know your numbers before the quarter ends.",
  },
]

function PreviewLine({ className = "" }: { className?: string }) {
  return <span aria-hidden="true" className={`block h-1.5 rounded-full bg-[#a9aaad] ${className}`} />
}

function DashboardPreview() {
  return (
    <div
      aria-label="A preview of the AccounTax dashboard"
      role="img"
      className="flex min-h-70 flex-1 flex-col overflow-hidden rounded-[13px] bg-[#c9cace] p-4 sm:min-h-90 md:min-h-0"
    >
      <div className="flex flex-1 flex-col overflow-hidden rounded-[9px] border border-black/5 bg-[#f0f1f3] shadow-[0_8px_18px_rgba(0,0,0,0.08)]">
        <div className="flex h-10 shrink-0 items-center justify-between border-b border-black/5 bg-[#e3e4e6] px-4">
          <span aria-hidden="true" className="h-1.5 w-20 rounded-full bg-[#a4a5a7]" />
          <span aria-hidden="true" className="h-1.5 w-10 rounded-full bg-[#a4a5a7]" />
        </div>
        <div className="grid flex-1 grid-cols-[88px_minmax(0,1fr)] sm:grid-cols-[110px_minmax(0,1fr)]">
          <div className="flex flex-col gap-3 border-r border-black/5 bg-[#e9eaec] p-3 sm:p-4">
            {["Dashboard", "Invoices", "Expenses", "Payroll", "Reports"].map((item, i) => (
              <span
                key={item}
                className={`block truncate text-[11px] leading-4 ${i === 0 ? "font-semibold text-[#333438]" : "text-[#8b8c8e]"}`}
              >
                {item}
              </span>
            ))}
          </div>
          <div className="flex min-w-0 flex-col gap-4 p-4 sm:p-5">
            <span className="text-[12px] font-semibold tracking-[-0.02em] text-[#333438]">
              Cash flow
            </span>
            <div className="grid grid-cols-3 gap-2.5">
              <div className="flex h-14 flex-col justify-end rounded-md border border-black/5 bg-[#e0e1e3] px-2 pb-2 sm:h-16">
                <span className="text-[9px] text-[#6d6e70]">Revenue</span>
                <div className="mt-1.5 h-5 rounded-b-sm bg-[#ccd4e1]" />
              </div>
              <div className="flex h-14 flex-col justify-end rounded-md border border-black/5 bg-[#e0e1e3] px-2 pb-2 sm:h-16">
                <span className="text-[9px] text-[#6d6e70]">Expenses</span>
              </div>
              <div className="flex h-14 flex-col justify-end rounded-md border border-black/5 bg-[#e0e1e3] px-2 pb-2 sm:h-16">
                <span className="text-[9px] text-[#6d6e70]">Net</span>
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <PreviewLine className="w-full" />
              <PreviewLine className="w-4/5" />
              <PreviewLine className="w-3/5" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function FeatureCard({ title, description }: { title: string; description: string }) {
  return (
    <article className="flex min-h-47.5 flex-col justify-end rounded-[14px] bg-[#dedfe2] p-6 md:min-h-0">
      <span aria-hidden="true" className="mb-2.5 block h-[2px] w-6 bg-[#171719]" />
      <h3 className="text-[17px] font-medium tracking-[-0.02em]">{title}</h3>
      <p className="mt-2 text-[13px] leading-6 text-[#66676a]">{description}</p>
    </article>
  )
}

export function LaunchOverview() {
  return (
    <section
      id="features"
      aria-labelledby="launch-overview-title"
      className="bg-[#eff0f3] px-5 py-20 text-[#141416] sm:px-120 sm:py-24 lg:py-28"
    >
      <div className="max-w-full">
        <div className="flex items-center justify-center flex-col text-center mb-8">
          <h2
            id="launch-overview-title"
            className="max-w-190 text-[clamp(2.4rem,5vw,3.4rem)] leading-[1.05] tracking-[-0.055em]"
          >
            Your whole business,
            one calm dashboard
          </h2>
          <p className="mt-4 max-w-xl text-base leading-7 text-[#66676a]">
            Invoicing, expenses, payroll, and reports — always in sync, never a mess.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:auto-rows-52.5">
          <article className="col-span-2 flex min-h-100 flex-col gap-4 rounded-[14px] bg-[#dedfe2] p-4 sm:min-h-115 sm:p-5 md:col-span-2 md:row-span-2 md:min-h-0">
            <DashboardPreview />
            <div>
              <h3 className="text-[17px] font-medium tracking-[-0.02em]">Your books, always up to date</h3>
              <p className="mt-1.5 text-[13px] leading-6 text-[#66676a]">
                Cash flow, invoices, and expenses at a glance.
              </p>
            </div>
          </article>

          <article className="col-span-2 flex min-h-47.5 flex-col justify-between rounded-[14px] bg-[#151515] p-6 text-white md:col-span-1 md:min-h-0">
            <p className="text-[64px] leading-none tracking-[-0.06em]">12 min</p>
            <p className="text-[13px] text-white/70">average month-end close</p>
          </article>

          {featureCards.map((card) => (
            <FeatureCard key={card.title} title={card.title} description={card.description} />
          ))}
        </div>
      </div>
    </section>
  )
}
