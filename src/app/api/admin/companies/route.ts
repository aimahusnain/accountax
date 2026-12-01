import { NextResponse } from "next/server"
import { asc } from "drizzle-orm"
import { auth } from "@/auth"
import { db } from "@/db"
import { companies } from "@/db/schema"
import { hasPermission } from "@/lib/rbac"

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  if (
    !hasPermission(session.user.role, "users:manage") &&
    !hasPermission(session.user.role, "company:manage")
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const rows = await db
    .select()
    .from(companies)
    .orderBy(asc(companies.name))

  return NextResponse.json({ companies: rows })
}

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  if (!hasPermission(session.user.role, "company:manage")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const body = await req.json().catch(() => null)
  const name = String(body?.name ?? "").trim()
  if (!name) {
    return NextResponse.json({ error: "Company name is required" }, { status: 400 })
  }

  const [row] = await db.insert(companies).values({ name }).returning()
  return NextResponse.json({ company: row }, { status: 201 })
}
