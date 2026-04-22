import Razorpay from "razorpay"
import { NextResponse } from "next/server"

export async function POST(req) {
  try {
    const body = await req.json().catch(() => null)
    const amount = Number(body?.amount)

    if (!Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json(
        { success: false, message: "Invalid amount" },
        { status: 400 }
      )
    }

    //Debug check: env exists?
    const keyId = process.env.RAZORPAY_KEY_ID
    const keySecret = process.env.RAZORPAY_KEY_SECRET

    if (!keyId || !keySecret) {
      return NextResponse.json(
        {
          success: false,
          message: "Missing Razorpay keys in .env.local (server)",
        },
        { status: 500 }
      )
    }

    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    })

    const order = await razorpay.orders.create({
      amount: Math.round(amount * 100),
      currency: "INR",
      notes: { purpose: "merch_checkout" },
    })

    return NextResponse.json({
      success: true,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      key: keyId,
    })
  } catch (err) {
    console.error("Checkout Razorpay error:", err)

    const msg =
      err?.error?.description ||
      err?.description ||
      err?.message ||
      "Razorpay order failed"

    return NextResponse.json(
      { success: false, message: msg },
      { status: 500 }
    )
  }
}
