import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import connectDb from "@/db/connectDb"
import Blog from "@/models/Blog"
import User from "@/models/User" // ✅ add this

function slugify(s = "") {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
}

async function uniqueSlug(base) {
  let slug = base || "post"
  let i = 0
  while (await Blog.findOne({ slug }).lean()) {
    i += 1
    slug = `${base}-${i}`
  }
  return slug
}

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 })
    if (session?.user?.role !== "creator") {
      return NextResponse.json({ ok: false, error: "Creators only" }, { status: 403 })
    }

    const body = await req.json().catch(() => null)
    if (!body) return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 })

    const title = (body.title || "").trim()
    const excerpt = (body.excerpt || "").trim()
    const content = (body.content || "").trim()
    const coverImage = (body.coverImage || "").trim()
    const tags = Array.isArray(body.tags)
      ? body.tags.map((t) => String(t).trim()).filter(Boolean).slice(0, 10)
      : []

    if (!title) return NextResponse.json({ ok: false, error: "Title required" }, { status: 400 })
    const wc = content.split(/\s+/).filter(Boolean).length
    if (wc < 20) {
      return NextResponse.json({ ok: false, error: "Content too short (min ~20 words)" }, { status: 400 })
    }

    await connectDb()

    // ✅ SAFETY: ensure username exists (fallback to DB)
    let authorUsername = session?.user?.username
    if (!authorUsername?.trim()) {
      const email = session?.user?.email
      if (email) {
        const dbUser = await User.findOne({ email }).select("username name profilepic").lean()
        authorUsername = dbUser?.username
      }
    }

    if (!authorUsername?.trim()) {
      return NextResponse.json(
        { ok: false, error: "Username not found in session. Please logout/login once." },
        { status: 400 }
      )
    }

    const base = slugify(title)
    const slug = await uniqueSlug(base)

    const blog = await Blog.create({
      title,
      slug,
      excerpt,
      content,
      coverImage,
      tags,
      authorUsername,
      authorName: session.user.name || "",
      authorProfilePic: session.user.image || "",
      published: true,
    })

    return NextResponse.json({ ok: true, blog }, { status: 201 })
  } catch (e) {
    console.error("BLOG CREATE ERROR:", e)

    // ✅ clearer errors
    if (e?.code === 11000) {
      return NextResponse.json({ ok: false, error: "A blog with similar slug already exists. Try a new title." }, { status: 409 })
    }
    if (e?.name === "ValidationError") {
      return NextResponse.json({ ok: false, error: e.message }, { status: 400 })
    }

    return NextResponse.json({ ok: false, error: "Server error" }, { status: 500 })
  }
}
