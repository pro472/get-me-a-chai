import { NextResponse } from "next/server"
import connectDb from "@/db/connectDb"
import Otp from "@/models/Otp"
import bcrypt from "bcryptjs"
import { Resend } from "resend"

const resend = new Resend(process.env.RESEND_API_KEY)

function genOtp() {
  return Math.floor(100000 + Math.random() * 900000).toString()
}

function otpEmailHtml(code) {
  return `
  <div style="font-family: ui-sans-serif, system-ui, -apple-system; line-height: 1.4;">
    <h2 style="margin: 0 0 12px;">Your OTP for Get Me A Chai ☕</h2>
    <p style="margin: 0 0 16px;">Use this code to sign in:</p>
    <div style="font-size: 28px; letter-spacing: 6px; font-weight: 700; padding: 12px 16px; border: 1px solid #eee; border-radius: 12px; display: inline-block;">
      ${code}
    </div>
    <p style="margin: 16px 0 0; color: #666;">
      This code expires in ${process.env.OTP_EXP_MINUTES || 5} minutes.
      If you didn't request this, you can ignore this email.
    </p>
  </div>
  `
}

export async function POST(req) {
  try {
    const { email } = await req.json()
    const clean = (email || "").toLowerCase().trim()

    if (!clean) {
      return NextResponse.json({ ok: false, error: "email required" }, { status: 400 })
    }

    await connectDb()

    // ✅ cooldown: 30 sec between sends
    const recent = await Otp.findOne({ email: clean }).sort({ createdAt: -1 }).lean()
    if (recent) {
      const ageMs = Date.now() - new Date(recent.createdAt).getTime()
      if (ageMs < 30 * 1000) {
        return NextResponse.json(
          { ok: false, error: "Please wait 30 seconds before resending." },
          { status: 429 }
        )
      }
    }

    // ✅ invalidate old OTPs
    await Otp.updateMany({ email: clean, used: false }, { used: true })

    const otp = genOtp()
    const otpHash = await bcrypt.hash(otp, 10)

    await Otp.create({ email: clean, otpHash, used: false, attempts: 0 })

    const { data, error } = await resend.emails.send({
      from: process.env.RESEND_FROM,
      to: clean,
      subject: "Your OTP for Get Me A Chai",
      html: otpEmailHtml(otp),
    })

    if (error) {
      console.error("Resend error:", error)
      return NextResponse.json({ ok: false, error: "email failed" }, { status: 500 })
    }

    return NextResponse.json({ ok: true, id: data?.id })
  } catch (e) {
    console.error("request-otp error:", e)
    return NextResponse.json({ ok: false, error: "server error" }, { status: 500 })
  }
}
