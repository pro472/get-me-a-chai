import mongoose from "mongoose"
const { Schema, model } = mongoose

const PostSchema = new Schema(
  {
    creatorUsername: { type: String, required: true, index: true },
    title: { type: String, default: "" },
    caption: { type: String, default: "" },
    image: { type: String, required: true },
    link: { type: String, default: "" },
  },
  { timestamps: true }
)

export default mongoose.models.Post || model("Post", PostSchema)