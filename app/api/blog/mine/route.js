import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import connectDb from "@/db/connectDb"
import Blog from "@/models/Blog"

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 })
    if (session?.user?.role !== "creator") {
      return NextResponse.json({ ok: false, error: "Creators only" }, { status: 403 })
    }

    const username = session?.user?.username
    if (!username) return NextResponse.json({ ok: false, error: "No username in session" }, { status: 400 })

    await connectDb()

    const blogs = await Blog.find({ authorUsername: username })
      .sort({ createdAt: -1 })
      .select("title slug excerpt coverImage published createdAt updatedAt")
      .lean()

    return NextResponse.json({ ok: true, blogs })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ ok: false, error: "Server error" }, { status: 500 })
  }
}
