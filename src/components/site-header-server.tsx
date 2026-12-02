import { connection } from "next/server"
import { auth } from "@/auth"
import { SiteHeader } from "@/components/site-header"

export async function SiteHeaderWithSession() {
  await connection()
  const session = await auth()
  return <SiteHeader user={session?.user ?? null} />
}
