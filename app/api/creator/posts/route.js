import connectDb from "@/db/connectDb"
import Post from "@/models/Post"
import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"

const clampStr = (v, max = 5000) => {
  if (typeof v !== "string") return ""
  const s = v.trim()
  return s.length > max ? s.slice(0, max) : s
}

export async function GET(req) {
  try {
    await connectDb()

    const { searchParams } = new URL(req.url)
    const username = searchParams.get("username")

    if (!username?.trim()) {
      return NextResponse.json({ ok: false, error: "username required" }, { status: 400 })
    }

    const posts = await Post.find({ creatorUsername: username.trim() })
      .sort({ createdAt: -1 })
      .lean()

    return NextResponse.json({ ok: true, posts })
  } catch (e) {
    return NextResponse.json(
      { ok: false, error: e?.message || "Something went wrong" },
      { status: 500 }
    )
  }
}

export async function POST(req) {
  try {
    await connectDb()
    const session = await getServerSession(authOptions)

    if (!session?.user || session.user.role !== "creator") {
      return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 })
    }

    const body = await req.json().catch(() => null)
    if (!body) {
      return NextResponse.json({ ok: false, error: "Invalid JSON body" }, { status: 400 })
    }

    const creatorUsername = typeof body.creatorUsername === "string" ? body.creatorUsername.trim() : ""
    const image = typeof body.image === "string" ? body.image.trim() : ""

    if (!creatorUsername || !image) {
      return NextResponse.json(
        { ok: false, error: "creatorUsername and image are required" },
        { status: 400 }
      )
    }

    // ✅ only owner can create
    if (creatorUsername !== session.user.username) {
      return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 })
    }

    const post = await Post.create({
      creatorUsername,
      title: clampStr(body.title, 120),     // short title
      caption: clampStr(body.caption, 4000), // longer caption
      image,
      link: clampStr(body.link, 500),
    })

    return NextResponse.json({ ok: true, post: post.toObject() })
  } catch (e) {
    return NextResponse.json(
      { ok: false, error: e?.message || "Something went wrong" },
      { status: 500 }
    )
  }
}
