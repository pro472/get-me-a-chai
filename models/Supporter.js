import mongoose from "mongoose"
const { Schema, model } = mongoose

const SupporterSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    email: { type: String, default: "" },

    name: { type: String, default: "" },
    image: { type: String, default: "" },
    bio: { type: String, default: "" },

    isComplete: { type: Boolean, default: false },
  },
  { timestamps: true }
)

export default mongoose.models.Supporter || model("Supporter", SupporterSchema)
