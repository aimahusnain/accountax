import { NextResponse } from "next/server"
import { desc, eq } from "drizzle-orm"
import { auth } from "@/auth"
import { db } from "@/db"
import { userBookmarks } from "@/db/schema"

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const rows = await db
    .select({
      id: userBookmarks.id,
      url: userBookmarks.url,
      title: userBookmarks.title,
      createdAt: userBookmarks.createdAt,
    })
    .from(userBookmarks)
    .where(eq(userBookmarks.userId, session.user.id))
    .orderBy(desc(userBookmarks.createdAt))

  return NextResponse.json({ bookmarks: rows })
}

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await req.json().catch(() => null)
  const url = String(body?.url ?? "")
  const title = String(body?.title ?? "")
    .trim()
    .slice(0, 200)

  // Internal app paths only.
  if (!url.startsWith("/") || url.length > 500 || url.startsWith("//")) {
    return NextResponse.json({ error: "Invalid URL" }, { status: 400 })
  }
  if (!title) {
    return NextResponse.json({ error: "Title is required" }, { status: 400 })
  }

  // Upsert per (user, url): refresh the title if already bookmarked.
  const [row] = await db
    .insert(userBookmarks)
    .values({ userId: session.user.id, url, title })
    .onConflictDoUpdate({
      target: [userBookmarks.userId, userBookmarks.url],
      set: { title },
    })
    .returning({
      id: userBookmarks.id,
      url: userBookmarks.url,
      title: userBookmarks.title,
    })

  return NextResponse.json({ bookmark: row }, { status: 201 })
}
