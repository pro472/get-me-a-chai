import { NextResponse } from "next/server"
import connectDb from "@/db/connectDb"
import Blog from "@/models/Blog"

export async function GET() {
  try {
    await connectDb()

    const blogs = await Blog.find({ published: true })
      .sort({ createdAt: -1 })
      .limit(50)
      .select("title slug excerpt coverImage tags authorUsername authorName authorProfilePic createdAt")
      .lean()

    return NextResponse.json({ ok: true, blogs })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ ok: false, error: "Server error" }, { status: 500 })
  }
}
