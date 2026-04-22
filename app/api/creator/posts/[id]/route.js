import connectDb from "@/db/connectDb"
import Post from "@/models/Post"
import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"

const clampStr = (v, max = 5000) => {
  if (typeof v !== "string") return undefined
  const s = v.trim()
  return s.length > max ? s.slice(0, max) : s
}

export async function PUT(req, { params }) {
  try {
    await connectDb()
    const session = await getServerSession(authOptions)

    if (!session?.user || session.user.role !== "creator") {
      return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 })
    }

    const existing = await Post.findById(params.id).lean()
    if (!existing) {
      return NextResponse.json({ ok: false, error: "Post not found" }, { status: 404 })
    }

    // ✅ only owner
    if (existing.creatorUsername !== session.user.username) {
      return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 })
    }

    const body = await req.json().catch(() => null)
    if (!body) {
      return NextResponse.json({ ok: false, error: "Invalid JSON body" }, { status: 400 })
    }

    // ✅ text-only updates, image cannot be updated
    // allow empty strings (creator may want to clear title/link/caption)
    const title = typeof body.title === "string" ? clampStr(body.title, 120) : undefined
    const caption = typeof body.caption === "string" ? clampStr(body.caption, 4000) : undefined
    const link = typeof body.link === "string" ? clampStr(body.link, 500) : undefined

    const $set = {}
    if (title !== undefined) $set.title = title
    if (caption !== undefined) $set.caption = caption
    if (link !== undefined) $set.link = link

    const post = await Post.findByIdAndUpdate(params.id, { $set }, { new: true }).lean()

    return NextResponse.json({ ok: true, post })
  } catch (e) {
    return NextResponse.json(
      { ok: false, error: e?.message || "Something went wrong" },
      { status: 500 }
    )
  }
}

export async function DELETE(req, { params }) {
  try {
    await connectDb()
    const session = await getServerSession(authOptions)

    if (!session?.user || session.user.role !== "creator") {
      return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 })
    }

    const existing = await Post.findById(params.id).lean()
    if (!existing) {
      return NextResponse.json({ ok: false, error: "Post not found" }, { status: 404 })
    }

    if (existing.creatorUsername !== session.user.username) {
      return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 })
    }

    await Post.findByIdAndDelete(params.id)
    return NextResponse.json({ ok: true })
  } catch (e) {
    return NextResponse.json(
      { ok: false, error: e?.message || "Something went wrong" },
      { status: 500 }
    )
  }
}
