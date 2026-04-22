import crypto from "crypto"
import connectDb from "@/db/connectDb"
import Payment from "@/models/Payment"
import User from "@/models/User"
import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"

export async function POST(req) {
  await connectDb()

  const session = await getServerSession(authOptions)
  if (!session?.user || session.user.role !== "supporter") {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 })
  }

  const body = await req.json()
  const {
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
  } = body

  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return NextResponse.json({ success: false, message: "Invalid payload" }, { status: 400 })
  }

  // find pending payment
  const payment = await Payment.findOne({ oid: razorpay_order_id, done: false })
  if (!payment) {
    return NextResponse.json({ success: false, message: "Payment not found" }, { status: 404 })
  }

  // get creator secret
  const creator = await User.findOne({ username: payment.to_user }).lean()
  if (!creator?.razorpayKeySecret) {
    return NextResponse.json({ success: false, message: "Creator secret missing" }, { status: 400 })
  }

  // verify signature
  const generatedSignature = crypto
    .createHmac("sha256", creator.razorpayKeySecret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest("hex")

  if (generatedSignature !== razorpay_signature) {
    return NextResponse.json({ success: false, message: "Signature mismatch" }, { status: 400 })
  }

  // mark payment successful
  payment.done = true
  await payment.save()

  return NextResponse.json({ success: true })
}
