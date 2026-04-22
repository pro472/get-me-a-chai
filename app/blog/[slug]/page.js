import Link from "next/link"
import { notFound } from "next/navigation"
import connectDb from "@/db/connectDb"
import Blog from "@/models/Blog"

// ✅ next-auth (server)
import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"

export const dynamic = "force-dynamic"

export default async function BlogPost({ params }) {
  const slug = params?.slug
  if (!slug) notFound()

  await connectDb()

  const post = await Blog.findOne({
    slug,
    $or: [{ published: true }, { published: { $exists: false } }],
  })
    .select("title excerpt content coverImage authorUsername authorName createdAt")
    .lean()

  if (!post) notFound()

  // ✅ session
  const session = await getServerSession(authOptions).catch(() => null)

  // ✅ simplest rule: show dashboard button to any logged-in creator
  const showDashboardBtn = session?.user?.role === "creator"

  return (
    <main className="min-h-screen bg-[#eaf2ff] text-black">
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-b from-[#eaf2ff] via-[#cfe0ff] to-[#9fbfff]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.8),rgba(255,255,255,0)_45%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgba(255,255,255,0.55),rgba(255,255,255,0)_50%)]" />
      </div>

      <div className="container mx-auto px-6 py-14">
        {/* ✅ Top actions */}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <Link href="/blog" className="text-sm underline text-black/70 hover:text-black">
            ← Back to blog
          </Link>

          {showDashboardBtn ? (
            <Link
              href="/dashboard"
              className="text-sm px-5 py-2.5 rounded-full bg-black text-white hover:scale-[1.02] transition"
            >
              Go to Dashboard
            </Link>
          ) : null}
        </div>

        <div className="mt-6 rounded-[34px] border border-black/10 bg-white/35 backdrop-blur-md shadow-2xl overflow-hidden">
          {post.coverImage ? (
            <div className="w-full aspect-[16/9] bg-black/10 overflow-hidden">
              <img src={post.coverImage} alt="cover" className="w-full h-full object-cover" />
            </div>
          ) : null}

          <div className="p-8 md:p-10">
            <p className="text-sm text-black/60">
              by <span className="font-medium">{post.authorName || post.authorUsername}</span> ·{" "}
              {new Date(post.createdAt).toLocaleDateString()}
            </p>

            <h1 className="mt-3 text-4xl md:text-5xl font-semibold tracking-tight">{post.title}</h1>

            {post.excerpt ? <p className="mt-4 text-lg text-black/70">{post.excerpt}</p> : null}

            <div className="mt-8 rounded-3xl border border-black/10 bg-white/70 p-6">
              <p className="whitespace-pre-line leading-relaxed text-black/80">{post.content}</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
