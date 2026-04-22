import mongoose from "mongoose"

const OtpSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, index: true },
    otpHash: { type: String, required: true },
    used: { type: Boolean, default: false },
    attempts: { type: Number, default: 0 }, // optional safety
  },
  { timestamps: true }
)

export default mongoose.models.Otp || mongoose.model("Otp", OtpSchema)
