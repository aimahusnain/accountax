import type { Metadata } from "next"
import { AcceptInviteForm } from "@/components/accept-invite-form"
import { redirectIfAuthed } from "@/lib/require-guest"

export const metadata: Metadata = {
  title: "Accept invitation — AccounTax",
  description: "Accept your AccounTax invitation and set your password.",
}

export const instant = false

export default async function InvitePage({
  params,
}: {
  params: Promise<{ token: string }>
}) {
  await redirectIfAuthed()
  const { token } = await params

  return (
    <main className="flex flex-1 items-center justify-center px-5 py-16">
      <AcceptInviteForm token={token} />
    </main>
  )
}
