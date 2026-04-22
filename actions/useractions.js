"use server"

import Razorpay from "razorpay"
import Payment from "@/models/Payment"
import connectDb from "@/db/connectDb"
import User from "@/models/User"

export const initiate = async (amount, to_username, paymentform) => {
  await connectDb()

  // fetch the creator (the user who is getting the payment)
  const user = await User.findOne({ username: to_username }).lean()

  if (!user) {
    throw new Error("Creator not found")
  }

  // ✅ NEW FIELD NAMES (match your updated User schema + dashboard)
  const keyId = user.razorpayKeyId || user.razorpayid || "" // ✅ backward compatible
  const secret = user.razorpayKeySecret || user.razorpaysecret || "" // ✅ backward compatible

  // ✅ Prevent Razorpay crash when creds are missing
  if (!keyId || !secret) {
    throw new Error("Creator Razorpay credentials missing. Please add Key ID + Secret in dashboard.")
  }

  const instance = new Razorpay({ key_id: keyId, key_secret: secret })

  const options = {
    amount: Number.parseInt(amount, 10),
    currency: "INR",
  }

  const order = await instance.orders.create(options)

  // create a payment object which shows a pending payment in the database
  await Payment.create({
    oid: order.id,
    amount: amount / 100,
    to_user: to_username,
    name: paymentform.name,
    message: paymentform.message,
    done: false, // ✅ make explicit
  })

  return order
}

export const fetchuser = async (username) => {
  await connectDb()

  // ✅ use lean for clean plain object
  const user = await User.findOne({ username }).lean()
  if (!user) return null

  // ✅ Normalize fields so frontend always receives what it expects
  return {
    // public profile stuff
    username: user.username || username,
    name: user.name || "",
    profilepic: user.profilepic || "",
    coverpic: user.coverpic || "",
    about: user.about || "",
    fundingReason: user.fundingReason || "",

    // ✅ important: consistent Key ID name for PaymentPage
    razorpayKeyId: user.razorpayKeyId || user.razorpayid || "",

    // never expose secret to client
    razorpayKeySecret: "",

    // optional extras
    role: user.role || "",
    email: user.email || "",
  }
}

export const fetchpayments = async (username) => {
  await connectDb()
  // find all payments sorted by decreasing order of amount and flatten object ids
  const p = await Payment.find({ to_user: username, done: true })
    .sort({ amount: -1 })
    .limit(10)
    .lean()
  return p
}

export const updateProfile = async (data, oldusername) => {
  await connectDb()
  const ndata = Object.fromEntries(data)

  // ✅ safety: do not overwrite secret with empty string
  if (typeof ndata.razorpayKeySecret === "string" && ndata.razorpayKeySecret.trim() === "") {
    delete ndata.razorpayKeySecret
  }

  // If the username is being updated, check if username is available
  if (oldusername !== ndata.username) {
    const u = await User.findOne({ username: ndata.username })
    if (u) {
      return { error: "Username already exists" }
    }

    await User.updateOne({ email: ndata.email }, ndata)

    // Now update all the usernames in the Payments table
    await Payment.updateMany({ to_user: oldusername }, { to_user: ndata.username })
  } else {
    await User.updateOne({ email: ndata.email }, ndata)
  }
}