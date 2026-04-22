import Razorpay from "razorpay";
import connectDb from "@/db/connectDb";
import User from "@/models/User";
import Payment from "@/models/Payment";
import Supporter from "@/models/Supporter";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export const POST = async (req) => {
  await connectDb();

  // ✅ Only logged-in supporters can initiate payment
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 },
    );
  }
  if (session.user.role !== "supporter") {
    return NextResponse.json(
      { success: false, message: "Only supporters can pay" },
      { status: 403 },
    );
  }

  const { amount, to_username, message } = await req.json();

  const cleanAmount = Number(amount);
  if (!cleanAmount || cleanAmount <= 0) {
    return NextResponse.json(
      { success: false, message: "Invalid amount" },
      { status: 400 },
    );
  }

  // supporter identity
  const dbUser = await User.findOne({ email: session.user.email }).lean();
  if (!dbUser) {
    return NextResponse.json(
      { success: false, message: "User not found" },
      { status: 404 },
    );
  }

  const supporter = await Supporter.findOne({ userId: dbUser._id }).lean();
  if (!supporter?.isComplete) {
    return NextResponse.json(
      { success: false, message: "Complete supporter profile first" },
      { status: 400 },
    );
  }

  // creator
  const creator = await User.findOne({ username: to_username }).lean();
  if (!creator?.razorpayKeyId || !creator?.razorpayKeySecret) {
    return NextResponse.json(
      { success: false, message: "Creator payment keys not configured" },
      { status: 400 },
    );
  }

  const razorpay = new Razorpay({
    key_id: creator.razorpayKeyId,
    key_secret: creator.razorpayKeySecret,
  });

  const order = await razorpay.orders.create({
    amount: Math.round(cleanAmount * 100),
    currency: "INR",
  });

  // ✅ FIX: Payment.name is REQUIRED in your schema
  await Payment.create({
    oid: order.id,
    amount: cleanAmount,
    to_user: to_username,
    name: supporter.name, // ✅ from supporter profile
    message: (message || "").toString().slice(0, 500),
    done: false,
  });

  return NextResponse.json({
    success: true,
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    key: creator.razorpayKeyId,
  });
};