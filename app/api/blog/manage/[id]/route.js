import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import connectDb from "@/db/connectDb"
import Blog from "@/models/Blog"

export async function GET(req, { params }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 })
    if (session?.user?.role !== "creator") {
      return NextResponse.json({ ok: false, error: "Creators only" }, { status: 403 })
    }

    const id = params?.id
    if (!id) return NextResponse.json({ ok: false, error: "id required" }, { status: 400 })

    await connectDb()

    const blog = await Blog.findById(id).lean()
    if (!blog) return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 })

    // ✅ owner check
    if (blog.authorUsername !== session.user.username) {
      return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 })
    }

    return NextResponse.json({ ok: true, blog })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ ok: false, error: "Server error" }, { status: 500 })
  }
}

export async function PUT(req, { params }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 })
    if (session?.user?.role !== "creator") {
      return NextResponse.json({ ok: false, error: "Creators only" }, { status: 403 })
    }

    const id = params?.id
    if (!id) return NextResponse.json({ ok: false, error: "id required" }, { status: 400 })

    const body = await req.json().catch(() => null)
    if (!body) return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 })

    await connectDb()

    const existing = await Blog.findById(id).lean()
    if (!existing) return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 })

    // ✅ owner check
    if (existing.authorUsername !== session.user.username) {
      return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 })
    }

    const update = {}
    if (typeof body.title === "string") update.title = body.title.trim()
    if (typeof body.excerpt === "string") update.excerpt = body.excerpt.trim()
    if (typeof body.content === "string") update.content = body.content.trim()
    if (typeof body.coverImage === "string") update.coverImage = body.coverImage.trim()
    if (typeof body.published === "boolean") update.published = body.published
    if (Array.isArray(body.tags)) update.tags = body.tags.map((t) => String(t).trim()).filter(Boolean).slice(0, 10)

    const blog = await Blog.findByIdAndUpdate(id, update, { new: true }).lean()

    return NextResponse.json({ ok: true, blog })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ ok: false, error: "Server error" }, { status: 500 })
  }
}

export async function DELETE(req, { params }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 })
    if (session?.user?.role !== "creator") {
      return NextResponse.json({ ok: false, error: "Creators only" }, { status: 403 })
    }

    const id = params?.id
    if (!id) return NextResponse.json({ ok: false, error: "id required" }, { status: 400 })

    await connectDb()

    const blog = await Blog.findById(id).lean()
    if (!blog) return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 })

    // ✅ owner check
    if (blog.authorUsername !== session.user.username) {
      return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 })
    }

    await Blog.findByIdAndDelete(id)
    return NextResponse.json({ ok: true })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ ok: false, error: "Server error" }, { status: 500 })
  }
}
