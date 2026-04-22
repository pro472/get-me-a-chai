import mongoose from "mongoose"

const ActivitySchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["creator", "supporter", "blog"],
      required: true,
      index: true,
    },

    // what we will show in the UI
    text: { type: String, required: true },

    // optional: store names/usernames for future use
    actorName: { type: String, default: "" },
    actorUsername: { type: String, default: "" },
    targetName: { type: String, default: "" },
    targetUsername: { type: String, default: "" },
  },
  { timestamps: true }
)

export default mongoose.models.Activity || mongoose.model("Activity", ActivitySchema)
