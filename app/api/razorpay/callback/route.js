import { NextResponse } from "next/server"
import crypto from "crypto"
import connectDb from "@/db/connectDb"
import User from "@/models/User"
import Payment from "@/models/Payment"

export async function POST(req) {
  try {
    await connectDb()

    const { searchParams } = new URL(req.url)
    const username = searchParams.get("username")
    if (!username) {
      return NextResponse.redirect(new URL(`/`, req.url), { status: 303 })
    }

    // Razorpay sends form-data
    const form = await req.formData()
    const razorpay_payment_id = form.get("razorpay_payment_id")
    const razorpay_order_id = form.get("razorpay_order_id")
    const razorpay_signature = form.get("razorpay_signature")

    if (!razorpay_payment_id || !razorpay_order_id || !razorpay_signature) {
      return NextResponse.redirect(
        new URL(`/${username}?paymentdone=false`, req.url),
        { status: 303 }
      )
    }

    // Get creator secret
    const creator = await User.findOne({ username }).lean()
    if (!creator?.razorpayKeySecret) {
      return NextResponse.redirect(
        new URL(`/${username}?paymentdone=false`, req.url),
        { status: 303 }
      )
    }

    // ✅ Verify signature
    const body = `${razorpay_order_id}|${razorpay_payment_id}`
    const expected = crypto
      .createHmac("sha256", creator.razorpayKeySecret)
      .update(body)
      .digest("hex")

    if (expected !== razorpay_signature) {
      return NextResponse.redirect(
        new URL(`/${username}?paymentdone=false`, req.url),
        { status: 303 }
      )
    }

    // ✅ Mark payment as done
    await Payment.findOneAndUpdate(
      { oid: razorpay_order_id, to_user: username },
      { $set: { done: true, updatedAt: new Date() } }
    )

    // ✅ Redirect back to creator page
    return NextResponse.redirect(
      new URL(`/${username}?paymentdone=true`, req.url),
      { status: 303 }
    )
  } catch (err) {
    console.error("Razorpay callback error:", err)
    return NextResponse.redirect(new URL(`/`, req.url), { status: 303 })
  }
}
