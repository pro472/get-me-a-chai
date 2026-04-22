"use client"
import React, { useEffect, useState } from "react"
import Link from "next/link"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"

async function safeJson(res) {
  const text = await res.text().catch(() => "")
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

export default function DashboardBlogs() {
  const { data: session, status } = useSession()
  const router = useRouter()

  const [loading, setLoading] = useState(true)
  const [blogs, setBlogs] = useState([])
  const [deletingId, setDeletingId] = useState("")

  useEffect(() => {
    if (status === "loading") return
    if (!session) return router.replace("/login")
    if (session?.user?.role !== "creator") return router.replace("/")

    const run = async () => {
      try {
        setLoading(true)
        const res = await fetch("/api/blog/mine", { cache: "no-store" })
        const data = await safeJson(res)
        if (!res.ok || !data?.ok) throw new Error(data?.error || "Failed to load")
        setBlogs(data.blogs || [])
      } catch (e) {
        alert(e.message || "Failed to load")
      } finally {
        setLoading(false)
      }
    }

    run()
  }, [session, status, router])

  const deleteBlog = async (id) => {
    if (!confirm("Delete this blog permanently?")) return
    try {
      setDeletingId(id)
      const res = await fetch(`/api/blog/manage/${id}`, { method: "DELETE" })
      const data = await safeJson(res)
      if (!res.ok || !data?.ok) return alert(data?.error || "Delete failed")
      setBlogs((prev) => prev.filter((b) => b._id !== id))
    } catch (e) {
      alert(e.message || "Delete failed")
    } finally {
      setDeletingId("")
    }
  }

  if (status === "loading" || loading) {
    return (
      <main className="min-h-screen bg-[#eaf2ff] text-black flex items-center justify-center">
        <p className="text-lg font-medium">Loading your blogs…</p>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[#eaf2ff] text-black">
      <div className="container mx-auto px-6 py-12">
        <div className="rounded-[34px] border border-black/10 bg-white/35 backdrop-blur-md shadow-2xl overflow-hidden">
          <div className="p-8 md:p-10 border-b border-black/10 flex items-start justify-between gap-4 flex-wrap">
            <div>
              <p className="text-black/60 text-sm">Dashboard</p>
              <h1 className="text-4xl md:text-5xl font-semibold tracking-tight mt-2">My Blogs</h1>
              <p className="text-sm text-black/70 mt-2">Edit or delete only your own posts.</p>
            </div>

            <div className="flex gap-3">
              <Link href="/dashboard">
                <button className="px-5 py-2 rounded-full bg-white/70 border border-black/10 hover:bg-white transition">
                  Back to dashboard
                </button>
              </Link>

              <Link href="/blog/new">
                <button className="px-5 py-2 rounded-full bg-black text-white hover:shadow-lg transition">
                  Write a blog
                </button>
              </Link>
            </div>
          </div>

          <div className="p-8 md:p-10">
            {blogs.length === 0 ? (
              <div className="rounded-3xl border border-black/10 bg-white/60 p-10 text-center">
                <p className="font-semibold text-lg">No blogs yet</p>
                <p className="text-black/60 mt-1">Write your first post and it will appear here.</p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {blogs.map((b) => (
                  <div
                    key={b._id}
                    className="rounded-3xl overflow-hidden border border-black/10 bg-white/65 shadow-xl"
                  >
                    {b.coverImage ? (
                      <div className="w-full aspect-[16/9] overflow-hidden bg-black/5">
                        <img src={b.coverImage} alt="cover" className="w-full h-full object-cover" />
                      </div>
                    ) : (
                      <div className="w-full aspect-[16/9] bg-black/5 flex items-center justify-center">
                        <p className="text-black/40 text-sm">No cover</p>
                      </div>
                    )}

                    <div className="p-5">
                      <p className="font-semibold text-lg line-clamp-2">{b.title}</p>
                      {b.excerpt ? <p className="text-sm text-black/70 mt-2 line-clamp-3">{b.excerpt}</p> : null}

                      <div className="mt-4 flex items-center justify-between text-xs text-black/50">
                        <span>{b.published ? "Published" : "Hidden"}</span>
                        <span>{new Date(b.createdAt).toLocaleDateString()}</span>
                      </div>

                      <div className="mt-4 flex gap-2">
                        <Link href={`/dashboard/blogs/edit/${b._id}`} className="flex-1">
                          <button className="w-full px-4 py-2 rounded-full bg-white/70 border border-black/10 hover:bg-white transition text-sm">
                            Edit
                          </button>
                        </Link>

                        <button
                          onClick={() => deleteBlog(b._id)}
                          disabled={deletingId === b._id}
                          className={[
                            "flex-1 px-4 py-2 rounded-full text-sm transition",
                            deletingId === b._id
                              ? "bg-white/40 border border-black/10 text-black/40 cursor-not-allowed"
                              : "bg-black text-white hover:shadow-lg",
                          ].join(" ")}
                        >
                          {deletingId === b._id ? "Deleting…" : "Delete"}
                        </button>
                      </div>

                      <Link
                        href={`/blog/${b.slug}`}
                        className="mt-3 inline-block text-sm underline text-black/70 hover:text-black"
                      >
                        View public →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pointer-events-none absolute -top-20 -left-20 w-72 h-72 rounded-full bg-blue-500/25 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -right-24 w-72 h-72 rounded-full bg-indigo-500/25 blur-3xl" />
        </div>
      </div>
    </main>
  )
}
