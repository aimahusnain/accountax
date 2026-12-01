import { NextResponse } from "next/server"
import bcrypt from "bcryptjs"
import { asc, eq } from "drizzle-orm"
import { auth } from "@/auth"
import { db } from "@/db"
import { companies, users } from "@/db/schema"
import { canAssignRole, hasPermission, isRole, ROLE_LABELS } from "@/lib/rbac"

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  if (!hasPermission(session.user.role, "users:manage")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const scope =
    session.user.role === "company_admin"
      ? eq(users.companyId, session.user.companyId ?? "")
      : undefined

  const rows = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      companyId: users.companyId,
      companyName: companies.name,
    })
    .from(users)
    .leftJoin(companies, eq(users.companyId, companies.id))
    .where(scope)
    .orderBy(asc(users.name), asc(users.email))

  return NextResponse.json({ users: rows })
}

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  if (!hasPermission(session.user.role, "users:manage")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const body = await req.json().catch(() => null)
  const name = String(body?.name ?? "").trim()
  const email = String(body?.email ?? "").trim().toLowerCase()
  const password = String(body?.password ?? "")
  const role = String(body?.role ?? "viewer")
  const companyId = body?.companyId ? String(body.companyId) : null

  if (!name || !email || !password) {
    return NextResponse.json(
      { error: "Name, email and password are required" },
      { status: 400 }
    )
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Invalid email" }, { status: 400 })
  }
  if (password.length < 8) {
    return NextResponse.json(
      { error: "Password must be at least 8 characters" },
      { status: 400 }
    )
  }
  if (!isRole(role) || !canAssignRole(session.user.role, role)) {
    return NextResponse.json({ error: "Invalid role" }, { status: 400 })
  }

  if (companyId) {
    const [company] = await db
      .select({ id: companies.id })
      .from(companies)
      .where(eq(companies.id, companyId))
      .limit(1)
    if (!company) {
      return NextResponse.json({ error: "Company not found" }, { status: 400 })
    }
  }

  const [existing] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email))
    .limit(1)
  if (existing) {
    return NextResponse.json(
      { error: "An account with this email already exists" },
      { status: 409 }
    )
  }

  const passwordHash = await bcrypt.hash(password, 10)
  const [row] = await db
    .insert(users)
    .values({ name, email, password: passwordHash, role, companyId })
    .returning({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      companyId: users.companyId,
    })

  return NextResponse.json(
    { user: { ...row, roleLabel: ROLE_LABELS[row.role as keyof typeof ROLE_LABELS] ?? row.role } },
    { status: 201 }
  )
}
