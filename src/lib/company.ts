import { eq } from "drizzle-orm"
import { db } from "@/db"
import { companies } from "@/db/schema"

/** Look up a company's display name; null when unset or missing. */
export async function getCompanyName(
  companyId: string | null | undefined
): Promise<string | null> {
  if (!companyId) return null
  const [row] = await db
    .select({ name: companies.name })
    .from(companies)
    .where(eq(companies.id, companyId))
    .limit(1)
  return row?.name ?? null
}
