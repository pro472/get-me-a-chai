import mongoose from "mongoose"

const BlogSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 180 },
    slug: { type: String, required: true, unique: true, index: true },
    excerpt: { type: String, default: "", trim: true, maxlength: 260 },
    content: { type: String, required: true, default: "" }, // markdown/plain text
    coverImage: { type: String, default: "" },
    tags: { type: [String], default: [] },

    authorUsername: { type: String, required: true, index: true },
    authorName: { type: String, default: "" },
    authorProfilePic: { type: String, default: "" },

    published: { type: Boolean, default: true },
  },
  { timestamps: true }
)

export default mongoose.models.Blog || mongoose.model("Blog", BlogSchema)
