import CreatorPublicPage from "@/components/CreatorPublicPage"
import connectDb from "@/db/connectDb"
import User from "@/models/User"
import { notFound } from "next/navigation"

export default async function CreatorPage({ params }) {
  const { username } = params

  if (!username) {
    notFound()
  }

  // ✅ server-side check: creator exists
  await connectDb()
  const user = await User.findOne({
    username,
    role: "creator",
  }).select("_id username")

  if (!user) {
    notFound()
  }

  // ✅ render public creator page
  return <CreatorPublicPage username={username} />
}
