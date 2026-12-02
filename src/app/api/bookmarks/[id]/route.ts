import { NextResponse } from "next/server"
import { and, eq } from "drizzle-orm"
import { auth } from "@/auth"
import { db } from "@/db"
import { userBookmarks } from "@/db/schema"

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { id } = await params

  const [deleted] = await db
    .delete(userBookmarks)
    .where(
      and(
        eq(userBookmarks.id, id),
        eq(userBookmarks.userId, session.user.id)
      )
    )
    .returning({ id: userBookmarks.id })

  if (!deleted) {
    return NextResponse.json({ error: "Bookmark not found" }, { status: 404 })
  }

  return NextResponse.json({ success: true })
}
