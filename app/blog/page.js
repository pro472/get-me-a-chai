import Link from "next/link"
import connectDb from "@/db/connectDb"
import Blog from "@/models/Blog"

export const dynamic = "force-dynamic"

export default async function BlogPage() {
  await connectDb()

  const posts = await Blog.find({ published: true })
    .sort({ createdAt: -1 })
    .select("title slug excerpt coverImage authorUsername authorName createdAt")
    .lean()

  return (
    <main className="min-h-screen bg-[#eaf2ff] text-black">
      <div className="container mx-auto px-6 py-14">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-5xl font-semibold tracking-tight">Blog</h1>
            <p className="text-black/70 mt-2">Creator updates, stories, and tips. Fresh posts, hot chai.</p>
          </div>

          <div className="flex gap-3">
            <Link href="/">
              <button
                type="button"
                className="px-6 py-2.5 rounded-full bg-white/70 border border-black/10 hover:bg-white transition"
              >
                Back to home
              </button>
            </Link>

            <Link href="/blog/new">
              <button type="button" className="px-6 py-2.5 rounded-full bg-black text-white hover:shadow-lg transition">
                Write a blog
              </button>
            </Link>
          </div>
        </div>

        {/* Blog grid */}
        <div className="mt-10">
          {posts.length === 0 ? (
            <div className="rounded-3xl border border-black/10 bg-white/60 p-10 text-center">
              <p className="font-semibold text-lg">No posts yet</p>
              <p className="text-black/60 mt-1">Creators can start publishing soon.</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {posts.map((p) => (
                <Link key={p.slug} href={`/blog/${p.slug}`} className="block">
                  {/* OUTER shell */}
                  <div className="rounded-3xl overflow-hidden border border-black/10 bg-white/65 backdrop-blur-md shadow-xl">
                    {/* INNER hover transform layer (transform lives HERE) */}
                    <div className="group transform-gpu will-change-transform transition-transform duration-300 hover:-translate-y-1 hover:shadow-2xl">
                      {p.coverImage ? (
                        <div className="relative w-full aspect-[16/9] overflow-hidden bg-black/5">
                          <img
                            src={p.coverImage}
                            alt={p.title || "cover"}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
                          />
                          <div className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-70 transition-opacity duration-300 bg-gradient-to-tr from-white/70 via-white/25 to-transparent" />
                        </div>
                      ) : (
                        <div className="w-full aspect-[16/9] bg-black/5 flex items-center justify-center">
                          <p className="text-black/40 text-sm">No cover</p>
                        </div>
                      )}

                      <div className="p-5">
                        <p className="font-semibold text-lg leading-snug line-clamp-2">{p.title || "Untitled"}</p>

                        {p.excerpt ? (
                          <p className="text-sm text-black/70 mt-2 line-clamp-3">{p.excerpt}</p>
                        ) : (
                          <p className="text-sm text-black/50 mt-2 line-clamp-3">Tap to read the full post.</p>
                        )}

                        <div className="mt-4 flex items-center justify-between text-xs text-black/50">
                          <span>@{p.authorUsername || "creator"}</span>
                          <span>{new Date(p.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
