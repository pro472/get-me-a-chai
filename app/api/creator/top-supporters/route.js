import { NextResponse } from "next/server"
import connectDb from "@/db/connectDb"
import Payment from "@/models/Payment"

export const GET = async (req) => {
  await connectDb()
  const { searchParams } = new URL(req.url)
  const username = searchParams.get("username")

  if (!username) return NextResponse.json({ top: [], total: 0, count: 0 })

  const top = await Payment.find({ to_user: username, done: true })
    .sort({ amount: -1, createdAt: -1 })
    .limit(10)
    .select("name amount message createdAt")
    .lean()

  const agg = await Payment.aggregate([
    { $match: { to_user: username, done: true } },
    { $group: { _id: null, total: { $sum: "$amount" }, count: { $sum: 1 } } },
  ])

  const stats = agg?.[0] || { total: 0, count: 0 }

  return NextResponse.json({
    top,
    total: stats.total || 0,
    count: stats.count || 0,
  })
}
