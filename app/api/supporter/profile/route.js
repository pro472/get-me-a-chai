import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"

import connectDb from "@/db/connectDb"
import User from "@/models/User"
import Supporter from "@/models/Supporter"

export async function GET() {
  try {
    await connectDb()

    const session = await getServerSession(authOptions)
    if (!session?.user?.email) {
      return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 })
    }

    const dbUser = await User.findOne({ email: session.user.email })
    if (!dbUser) {
      return NextResponse.json({ ok: false, error: "User not found" }, { status: 404 })
    }

    if (dbUser.role !== "supporter") {
      return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 })
    }

    const profile = await Supporter.findOne({ userId: dbUser._id }).lean()

    return NextResponse.json({
      ok: true,
      profile: profile || null,
      user: {
        name: dbUser.name || "",
        image: dbUser.profilepic || "",
      },
    })
  } catch (err) {
    console.error("GET /api/supporter/profile error:", err)
    return NextResponse.json({ ok: false, error: "Server error" }, { status: 500 })
  }
}

export async function POST(req) {
  try {
    await connectDb()

    const session = await getServerSession(authOptions)
    if (!session?.user?.email) {
      return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 })
    }

    const dbUser = await User.findOne({ email: session.user.email })
    if (!dbUser) {
      return NextResponse.json({ ok: false, error: "User not found" }, { status: 404 })
    }

    if (dbUser.role !== "supporter") {
      return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 })
    }

    const body = await req.json().catch(() => null)
    const name = (body?.name || "").trim()
    const bio = (body?.bio || "").trim()
    const image = (body?.image || "").trim()

    // basic validation
    if (!name) {
      return NextResponse.json({ ok: false, error: "Name is required" }, { status: 400 })
    }

    // ✅ update/create supporter profile
    const update = {
      name,
      bio,
      image,
      isComplete: Boolean(name && image),
    }

    const supporter = await Supporter.findOneAndUpdate(
      { userId: dbUser._id },
      { $set: update },
      { upsert: true, new: true }
    )

    // ✅ IMPORTANT: also update User.profilepic
    // so NextAuth JWT/session can pick the new avatar
    dbUser.name = name || dbUser.name
    if (image) dbUser.profilepic = image
    await dbUser.save()

    return NextResponse.json({ ok: true, profile: supporter })
  } catch (err) {
    console.error("POST /api/supporter/profile error:", err)
    return NextResponse.json({ ok: false, error: "Server error" }, { status: 500 })
  }
}
