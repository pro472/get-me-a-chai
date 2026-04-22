"use client"
import React, { useEffect, useMemo, useState } from "react"
import { useSession } from "next-auth/react"
import { useRouter, useParams } from "next/navigation"
import Link from "next/link"

async function safeJson(res) {
  const text = await res.text().catch(() => "")
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

export default function EditBlog() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const params = useParams()
  const id = params?.id

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    title: "",
    excerpt: "",
    content: "",
    coverImage: "",
    tags: "",
    published: true,
  })

  const tagsArr = useMemo(
    () => form.tags.split(",").map((t) => t.trim()).filter(Boolean).slice(0, 10),
    [form.tags]
  )

  useEffect(() => {
    if (status === "loading") return
    if (!session) return router.replace("/login")
    if (session?.user?.role !== "creator") return router.replace("/")
    if (!id) return

    const run = async () => {
      try {
        setLoading(true)
        const res = await fetch(`/api/blog/manage/${id}`, { cache: "no-store" })
        const data = await safeJson(res)
        if (!res.ok || !data?.ok) throw new Error(data?.error || "Failed to load")
        const b = data.blog

        setForm({
          title: b.title || "",
          excerpt: b.excerpt || "",
          content: b.content || "",
          coverImage: b.coverImage || "",
          tags: (b.tags || []).join(", "),
          published: typeof b.published === "boolean" ? b.published : true,
        })
      } catch (e) {
        alert(e.message || "Failed to load")
        router.push("/dashboard/blogs")
      } finally {
        setLoading(false)
      }
    }

    run()
  }, [session, status, router, id])

  const save = async () => {
    try {
      setSaving(true)
      const res = await fetch(`/api/blog/manage/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, tags: tagsArr }),
      })
      const data = await safeJson(res)
      if (!res.ok || !data?.ok) return alert(data?.error || "Save failed")
      alert("Saved ✅")
      router.push("/dashboard/blogs")
    } catch (e) {
      alert(e.message || "Save failed")
    } finally {
      setSaving(false)
    }
  }

  if (status === "loading" || loading) {
    return (
      <main className="min-h-screen bg-[#eaf2ff] text-black flex items-center justify-center">
        <p className="text-lg font-medium">Loading…</p>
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
              <h1 className="text-4xl md:text-5xl font-semibold tracking-tight mt-2">Edit Blog</h1>
            </div>

            <div className="flex gap-3">
              <Link href="/dashboard/blogs">
                <button className="px-5 py-2 rounded-full bg-white/70 border border-black/10 hover:bg-white transition">
                  Back
                </button>
              </Link>

              <button
                onClick={save}
                disabled={saving}
                className={[
                  "px-5 py-2 rounded-full bg-black text-white hover:shadow-lg transition",
                  saving ? "opacity-60 cursor-not-allowed" : "",
                ].join(" ")}
              >
                {saving ? "Saving…" : "Save"}
              </button>
            </div>
          </div>

          <div className="p-8 md:p-10 grid lg:grid-cols-2 gap-10">
            <div className="space-y-4">
              <div className="space-y-2">
                <p className="text-sm font-medium text-black/70">Title</p>
                <input
                  className="w-full rounded-2xl bg-white/70 border border-black/10 px-4 py-3 outline-none focus:ring-2 focus:ring-black/20"
                  value={form.title}
                  onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <p className="text-sm font-medium text-black/70">Excerpt</p>
                <input
                  className="w-full rounded-2xl bg-white/70 border border-black/10 px-4 py-3 outline-none focus:ring-2 focus:ring-black/20"
                  value={form.excerpt}
                  onChange={(e) => setForm((p) => ({ ...p, excerpt: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <p className="text-sm font-medium text-black/70">Tags (comma separated)</p>
                <input
                  className="w-full rounded-2xl bg-white/70 border border-black/10 px-4 py-3 outline-none focus:ring-2 focus:ring-black/20"
                  value={form.tags}
                  onChange={(e) => setForm((p) => ({ ...p, tags: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <p className="text-sm font-medium text-black/70">Cover Image URL</p>
                <input
                  className="w-full rounded-2xl bg-white/70 border border-black/10 px-4 py-3 outline-none focus:ring-2 focus:ring-black/20"
                  value={form.coverImage}
                  onChange={(e) => setForm((p) => ({ ...p, coverImage: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <p className="text-sm font-medium text-black/70">Content</p>
                <textarea
                  className="w-full min-h-[360px] rounded-2xl bg-white/70 border border-black/10 px-4 py-3 outline-none focus:ring-2 focus:ring-black/20 resize-none"
                  value={form.content}
                  onChange={(e) => setForm((p) => ({ ...p, content: e.target.value }))}
                />
              </div>

              <label className="flex items-center gap-3 text-sm text-black/70">
                <input
                  type="checkbox"
                  checked={form.published}
                  onChange={(e) => setForm((p) => ({ ...p, published: e.target.checked }))}
                />
                Published (visible on /blog)
              </label>
            </div>

            {/* Preview */}
            <div className="rounded-3xl border border-black/10 bg-white/65 shadow-xl overflow-hidden">
              {form.coverImage ? (
                <div className="w-full aspect-[16/9] overflow-hidden bg-black/5">
                  <img src={form.coverImage} alt="cover" className="w-full h-full object-cover" />
                </div>
              ) : null}

              <div className="p-6">
                <p className="text-black/60 text-sm">Preview</p>
                <h2 className="text-2xl font-semibold mt-2">{form.title || "Title…"}</h2>
                {form.excerpt ? <p className="text-sm text-black/70 mt-3">{form.excerpt}</p> : null}
                <div className="mt-5 rounded-2xl border border-black/10 bg-white/70 p-4">
                  <p className="text-sm text-black/70 whitespace-pre-line line-clamp-[12]">
                    {form.content || "Start writing…"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="pointer-events-none absolute -top-20 -left-20 w-72 h-72 rounded-full bg-blue-500/25 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -right-24 w-72 h-72 rounded-full bg-indigo-500/25 blur-3xl" />
        </div>
      </div>
    </main>
  )
}
