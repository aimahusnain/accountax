const desktopImage =
  "/hero-desktop.jpg"
const mobileImage =
  "/hero-desktop.jpg"

function TeamAvatars() {
  return (
    <div className="flex items-center" aria-hidden="true">
      {[
        "https://i.pravatar.cc/80?img=12",
        "https://i.pravatar.cc/80?img=47",
        "https://i.pravatar.cc/80?img=32",
      ].map((src, index) => (
        <img
          key={src}
          src={src}
          alt=""
          className={`size-7 rounded-full border-2 border-[#151515] object-cover ${index ? "-ml-2" : ""}`}
        />
      ))}
    </div>
  )
}

export default function Page() {
  return (
      <section
        aria-labelledby="hero-title"
        className="relative min-h-125 w-full overflow-hidden bg-[#151515] text-white md:h-175 md:min-h-0 md:rounded-lg"
      >
        <picture className="block h-[min(62vw,230px)] w-full overflow-hidden md:absolute md:inset-0 md:h-full">
          <source media="(max-width: 767px)" srcSet={mobileImage} />
          <img
            src={desktopImage}
            alt="A bright creative studio desk with a laptop, plants, pencils, and colorful design samples"
            className="h-full w-full object-cover object-top"
          />
        </picture>

        <div className="relative z-10 grid min-h-75 grid-cols-1 gap-8 bg-[#151515] px-[18px] pb-9 pt-6 md:absolute md:bottom-0 md:left-0 md:mt-0 md:min-h-0 md:w-[78%] md:grid-cols-[1.15fr_0.85fr] md:items-center md:gap-10 md:px-10 md:py-8 lg:w-[76%] lg:px-14 lg:py-12">
          <div className="lg:ml-20">
            <div className="mb-4 flex bg-black/40 text-white/80 h-8 w-fit items-center gap-2.5 px-3">
              <span className="text-[11px] font-medium tracking-wide">
                Accounting software for everyone
              </span>
            </div>
            <h1
              id="hero-title"
              className="max-w-160 text-[clamp(2.65rem,7vw,4.35rem)] leading-[0.98]"
            >
              <span className="font-semibold">Books that balance</span>
              <br className="hidden md:block" /> the moment you do
            </h1>
          </div>

          <div className="flex flex-col items-start gap-4 md:max-w-[330px] md:justify-self-end">
            <p className="max-w-[330px] text-[15px] leading-[1.55] text-[#aaa8a8] md:text-[14px]">
              AccounTax handles invoicing, expenses, payroll, and reports in one place — so you can close the month in minutes, not weekends.
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href="/sign-up"
                className="inline-flex min-h-11 items-center justify-center bg-white px-6 text-[13px] font-semibold text-[#151515] transition-colors hover:bg-[#e8e8e8] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                Get started
              </a>
              <a
                href="mailto:hello@afternoon.studio?subject=Book%20a%20demo"
                className="inline-flex min-h-11 items-center justify-center border border-white/25 px-6 text-[13px] font-semibold text-white transition-colors hover:border-white/60 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                Book a demo
              </a>
            </div>
            <div className="flex items-center gap-3 pt-0.5">
              <TeamAvatars />
              <span className="text-xs text-[#aaa8a8]">Trusted by 4,000 teams</span>
            </div>
          </div>
        </div>
      </section>
  )
}
