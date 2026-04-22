import { NextResponse } from "next/server"
import connectDb from "@/db/connectDb"
import User from "@/models/User"

export async function GET(req) {
  try {
    await connectDb()
    const { searchParams } = new URL(req.url)
    const q = (searchParams.get("q") || "").trim()

    if (!q) return NextResponse.json({ ok: true, creators: [] })

    // escape regex special chars
    const safe = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    const rx = new RegExp(safe, "i")

    const creators = await User.find(
      {
        role: "creator",
        $or: [{ name: rx }, { username: rx }],
      },
      { name: 1, username: 1, profilepic: 1 }
    )
      .limit(8)
      .lean()

    return NextResponse.json({
      ok: true,
      creators: creators.map((c) => ({
        name: c.name || "",
        username: c.username || "",
        profilepic: c.profilepic || "",
      })),
    })
  } catch (e) {
    return NextResponse.json({ ok: false, error: "Search failed" }, { status: 500 })
  }
}
