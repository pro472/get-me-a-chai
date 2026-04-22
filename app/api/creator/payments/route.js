import connectDb from "@/db/connectDb"
import Payment from "@/models/Payment"
import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"

export async function GET(req) {
  await connectDb()
  const session = await getServerSession(authOptions)

  if (!session?.user || session.user.role !== "creator") {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 })
  }

  const { searchParams } = new URL(req.url)
  const username = searchParams.get("username")
  if (!username) return NextResponse.json({ ok: false, error: "username required" }, { status: 400 })

  // ✅ only owner can view earnings
  if (username !== session.user.username) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 })
  }

  const payments = await Payment.find({ to_user: username, done: true })
    .sort({ createdAt: -1 })
    .lean()

  return NextResponse.json({ ok: true, payments })
}
