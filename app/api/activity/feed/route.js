import { NextResponse } from "next/server"
import connectDb from "@/db/connectDb"
import User from "@/models/User"
import Post from "@/models/Post"
import Payment from "@/models/Payment"
import Blog from "@/models/Blog"

export async function GET(req) {
  try {
    await connectDb()

    const { searchParams } = new URL(req.url)
    const type = (searchParams.get("type") || "creator").toLowerCase()
    const limitRaw = parseInt(searchParams.get("limit") || "8", 10)
    const limit = Number.isFinite(limitRaw) ? Math.min(Math.max(limitRaw, 1), 20) : 8

    const mapItem = (kind, createdAt, text) => ({
      kind,
      createdAt,
      text,
    })

    // ==========================
    // CREATOR FEED
    // - creator joined
    // - creator posted
    // ==========================
    if (type === "creator") {
      const creators = await User.find({ role: "creator" })
        .sort({ createdAt: -1 })
        .limit(limit)
        .select("name username createdAt")
        .lean()

      const posts = await Post.find({})
        .sort({ createdAt: -1 })
        .limit(limit)
        .select("creatorUsername createdAt")
        .lean()

      const usernames = Array.from(
        new Set(posts.map((p) => (p.creatorUsername || "").trim()).filter(Boolean))
      )

      const usersForPosts = usernames.length
        ? await User.find({ username: { $in: usernames } }).select("username name").lean()
        : []

      const nameByUsername = new Map(
        usersForPosts.map((u) => [u.username, (u.name || u.username || "").trim()])
      )

      const items = [
        ...creators
          .filter((u) => (u.name || u.username || "").trim())
          .map((u) =>
            mapItem("join", u.createdAt, `${(u.name || u.username).trim()} joined for a chai`)
          ),

        ...posts
          .filter((p) => (p.creatorUsername || "").trim())
          .map((p) => {
            const uname = (p.creatorUsername || "").trim()
            const display = nameByUsername.get(uname) || uname
            return mapItem("post", p.createdAt, `${display} posted a new update`)
          }),
      ]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, limit)

      return NextResponse.json(
        { ok: true, items },
        {
          headers: {
            "Cache-Control": "no-store, max-age=0",
          },
        }
      )
    }

    // ==========================
    // SUPPORTER FEED
    // - successful payments
    // - no amount shown
    // ==========================
    if (type === "supporter") {
      const payments = await Payment.find({ done: true })
        .sort({ createdAt: -1 })
        .limit(limit)
        .select("name to_user createdAt")
        .lean()

      const creatorUsernames = Array.from(
        new Set(payments.map((p) => (p.to_user || "").trim()).filter(Boolean))
      )

      const creators = creatorUsernames.length
        ? await User.find({ username: { $in: creatorUsernames } })
            .select("username name")
            .lean()
        : []

      const creatorNameByUsername = new Map(
        creators.map((u) => [u.username, (u.name || u.username || "").trim()])
      )

      const items = payments
        .filter((p) => (p.to_user || "").trim())
        .map((p) => {
          const supporterName = (p.name || "Someone").trim()
          const toU = (p.to_user || "").trim()
          const creatorDisplay = creatorNameByUsername.get(toU) || toU
          return mapItem("support", p.createdAt, `${supporterName} supported ${creatorDisplay} for a chai`)
        })

      return NextResponse.json(
        { ok: true, items },
        {
          headers: {
            "Cache-Control": "no-store, max-age=0",
          },
        }
      )
    }

    // ==========================
    // BLOG FEED
    // - new blogs
    // - supports common schema fields
    // ==========================
    if (type === "blog") {
      const blogs = await Blog.find({})
        .sort({ createdAt: -1 })
        .limit(limit)
        .select("authorName authorUsername author name username title createdAt")
        .lean()

      const items = blogs.map((b) => {
        const author =
          (b.authorName ||
            b.authorUsername ||
            b.author ||
            b.name ||
            b.username ||
            "Someone")?.toString().trim()

        return mapItem("blog", b.createdAt, `${author} just posted a new blog`)
      })

      return NextResponse.json(
        { ok: true, items },
        {
          headers: {
            "Cache-Control": "no-store, max-age=0",
          },
        }
      )
    }

    return NextResponse.json(
      { ok: false, error: "invalid type" },
      { status: 400, headers: { "Cache-Control": "no-store, max-age=0" } }
    )
  } catch (e) {
    return NextResponse.json(
      { ok: false, error: e?.message || "server error" },
      { status: 500, headers: { "Cache-Control": "no-store, max-age=0" } }
    )
  }
}
