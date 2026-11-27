import Image from "next/image"

export function TestimonialSection() {
  return (
    <section
      aria-labelledby="customer-quote"
      className="bg-[#151515] px-5 py-20 text-white sm:py-24"
    >
      <div className="mx-auto flex max-w-[760px] flex-col items-center text-center">
        <span
          aria-hidden="true"
          className="text-[64px] font-semibold leading-[0.65] tracking-[-0.08em]"
        >
          “
        </span>
        <blockquote className="mt-7">
          <p
            id="customer-quote"
            className="text-[clamp(1.8rem,4.5vw,2.45rem)] leading-[1.2] tracking-[-0.05em]"
          >
            It replaced three tools on day one, and our launches got calmer.
          </p>
          <footer className="mt-7 flex items-center justify-center gap-3">
            <Image
              src="/lena-ortiz.png"
              alt="Portrait of Lena Ortiz"
              width={40}
              height={40}
              sizes="40px"
              className="size-10 rounded-full object-cover"
            />
            <div className="text-left">
              <cite className="block text-[12px] font-semibold not-italic text-white">Lena Ortiz</cite>
              <p className="mt-0.5 text-[11px] text-white/60">Head of growth, Fernway</p>
            </div>
          </footer>
        </blockquote>
      </div>
    </section>
  )
}
