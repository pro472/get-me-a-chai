import mongoose from "mongoose"
const { Schema, model } = mongoose

const UserSchema = new Schema(
  {
    email: { type: String, required: true, unique: true },
    name: { type: String, default: "" },
    username: { type: String, required: true, unique: true },

    role: {
      type: String,
      enum: ["creator", "supporter"],
      default: "supporter",
      required: true,
    },

    profilepic: { type: String, default: "" },
    coverpic: { type: String, default: "" },

    about: { type: String, default: "" },
    fundingReason: { type: String, default: "" },

    // ✅ Razorpay credentials (new names)
    razorpayKeyId: { type: String, default: "" },
    razorpayKeySecret: { type: String, default: "" },

    // (Optional) If you still had old fields in DB earlier, you can keep them:
    // razorpayid: { type: String, default: "" },
    // razorpaysecret: { type: String, default: "" },
  },
  { timestamps: true }
)

export default mongoose.models.User || model("User", UserSchema)