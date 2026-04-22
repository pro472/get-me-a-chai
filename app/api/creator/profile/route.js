import connectDb from "@/db/connectDb"
import User from "@/models/User"
import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"

export async function GET(req) {
  await connectDb()
  const { searchParams } = new URL(req.url)
  const username = searchParams.get("username")
  if (!username) return NextResponse.json({ error: "username required" }, { status: 400 })

  const u = await User.findOne({ username }).lean()
  if (!u) return NextResponse.json({ error: "User not found" }, { status: 404 })

  // return public-safe fields (include razorpayKeyId for supporter pay, but never secret)
  return NextResponse.json({
    ok: true,
    name: u.name || "",
    username: u.username || "",
    profilepic: u.profilepic || "",
    coverpic: u.coverpic || "",
    about: u.about || "",
    fundingReason: u.fundingReason || "",
    razorpayKeyId: u.razorpayKeyId || "",
  })
}

export async function POST(req) {
  await connectDb()
  const session = await getServerSession(authOptions)

  if (!session?.user || session.user.role !== "creator") {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 })
  }

  const body = await req.json()
  const username = body.username

  if (!username) return NextResponse.json({ ok: false, error: "username required" }, { status: 400 })

  // ✅ only owner can update their profile
  if (username !== session.user.username) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 })
  }

  const update = {
    name: body.name ?? "",
    about: body.about ?? "",
    fundingReason: body.fundingReason ?? "",
    profilepic: body.profilepic ?? "",
  }

  // optional
  if (typeof body.coverpic === "string") update.coverpic = body.coverpic
  if (typeof body.razorpayKeyId === "string") update.razorpayKeyId = body.razorpayKeyId

  // secret only updates when explicitly sent (don’t overwrite with blank)
  if (typeof body.razorpayKeySecret === "string" && body.razorpayKeySecret.trim()) {
    update.razorpayKeySecret = body.razorpayKeySecret.trim()
  }

  const u = await User.findOneAndUpdate({ username }, update, { new: true }).lean()
  if (!u) return NextResponse.json({ ok: false, error: "User not found" }, { status: 404 })

  return NextResponse.json({ ok: true })
}
