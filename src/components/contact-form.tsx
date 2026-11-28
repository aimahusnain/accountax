"use client"

import { useState } from "react"

const inputClass =
  "h-11 rounded-md border border-[#d6d7da] bg-white px-3 text-sm placeholder:text-[#a3a4a6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#151515]"

export function ContactForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle")

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status === "sending") return
    setStatus("sending")

    const data = new FormData(event.currentTarget)
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: data.get("name"),
        email: data.get("email"),
        companyCode: data.get("companyCode"),
        message: data.get("message"),
      }),
    })

    setStatus(res.ok ? "sent" : "error")
    if (res.ok) event.currentTarget.reset()
  }

  if (status === "sent") {
    return (
      <div className="rounded-md border border-[#d6d7da] bg-[#eff0f3] px-4 py-6 text-center text-sm leading-6 text-[#141416]">
        Thanks for reaching out — we&apos;ll get back to you within a day.
      </div>
    )
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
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

      {status === "error" && (
        <p role="alert" className="text-[13px] text-red-600">
          Something went wrong. Please try again or email us directly.
        </p>
      )}

      <button
        type="submit"
        disabled={status === "sending"}
        className="mt-2 inline-flex h-11 w-full items-center justify-center rounded-md bg-[#151515] text-sm font-semibold text-white transition-colors hover:bg-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#151515] disabled:opacity-60"
      >
        {status === "sending" ? "Sending…" : "Send message"}
      </button>
      <p className="text-center text-[12px] text-[#66676a]">
        We reply within a day.
      </p>
    </form>
  )
}
