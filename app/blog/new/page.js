"use client"
import React, { useMemo, useState } from "react"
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

function wordCount(s = "") {
  return s.trim().split(/\s+/).filter(Boolean).length
}

export default function NewBlogPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)

  const [form, setForm] = useState({
    title: "",
    excerpt: "",
    content: "",
    coverImage: "",
    tags: "",
  })

  const contentWords = useMemo(() => wordCount(form.content), [form.content])
  const canWrite = session?.user?.role === "creator"

  const uploadCover = async (file) => {
    const fd = new FormData()
    fd.append("file", file)
    const res = await fetch("/api/upload", { method: "POST", body: fd })
    const data = await safeJson(res)
    if (!data?.ok) throw new Error(data?.error || "Upload failed")
    return data.url
  }

  const onPickCover = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      setUploading(true)
      const url = await uploadCover(file)
      setForm((p) => ({ ...p, coverImage: url }))
    } catch (err) {
      alert(err?.message || "Upload failed")
    } finally {
      setUploading(false)
      e.target.value = ""
    }
  }

  const publish = async () => {
    if (!form.title.trim()) return alert("Title required")
    if (contentWords < 20) return alert("Write a bit more (min ~20 words).")

    const tagsArr = form.tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 10)

    try {
      setSaving(true)
      const res = await fetch("/api/blog/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title,
          excerpt: form.excerpt,
          content: form.content,
          coverImage: form.coverImage,
          tags: tagsArr,
        }),
      })

      const data = await safeJson(res)
      if (!res.ok || !data?.ok) return alert(data?.error || "Publish failed")

      router.push(`/blog/${data.blog.slug}`)
    } catch (e) {
      alert(e?.message || "Publish failed")
    } finally {
      setSaving(false)
    }
  }

  if (status === "loading") {
    return (
      <main className="min-h-screen bg-[#eaf2ff] text-black flex items-center justify-center">
        <p className="text-lg font-medium">Loading…</p>
      </main>
    )
  }

  if (!session) {
    router.replace("/login")
    return null
  }

  if (!canWrite) {
    return (
      <main className="min-h-screen bg-[#eaf2ff] text-black flex items-center justify-center px-6">
        <div className="max-w-lg w-full rounded-3xl bg-white/70 border border-black/10 p-6 shadow-xl">
          <p className="text-xl font-semibold">Creators only</p>
          <p className="text-sm text-black/70 mt-2">
            This page is for creators. Supporters can read blogs on the blog page.
          </p>
          <button
            className="mt-5 px-5 py-2 rounded-full bg-black text-white"
            onClick={() => router.push("/blog")}
            type="button"
          >
            Go to blogs →
          </button>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[#eaf2ff] text-black">
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-b from-[#eaf2ff] via-[#cfe0ff] to-[#9fbfff]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.8),rgba(255,255,255,0)_45%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgba(255,255,255,0.55),rgba(255,255,255,0)_50%)]" />
      </div>

      <div className="container mx-auto px-6 py-12">
        <div className="rounded-[34px] border border-black/10 bg-white/35 backdrop-blur-md shadow-2xl overflow-hidden">
          <div className="p-8 md:p-10 border-b border-black/10">
            <p className="text-black/60 text-sm">Blogs</p>
            <h1 className="flex items-center gap-4 text-4xl md:text-5xl font-semibold tracking-tight mt-2">
              Write a new blog
              <img
                src="/blog.gif"
                alt="Blog"
                className="w-14 h-14 md:w-16 md:h-16 object-contain"
              />
            </h1>


            <p className="text-sm text-black/70 mt-2">
              Words: <span className="font-semibold">{contentWords}</span> (min ~20)
            </p>

            <div className="mt-6 flex gap-3 flex-wrap">
              <button
                type="button"
                onClick={() => router.push("/blog")}
                className="px-5 py-2 rounded-full text-sm font-medium transition bg-white/60 border border-black/10 hover:bg-white/80"
              >
                Back to blogs
              </button>

              <button
                type="button"
                onClick={() => router.push("/dashboard/blogs")}
                className="px-5 py-2 rounded-full text-sm font-medium transition bg-white/60 border border-black/10 hover:bg-white/80"
              >
                View your blogs
              </button>

              {/* ✅ NEW DASHBOARD BUTTON */}
              <button
                type="button"
                onClick={() => router.push("/dashboard")}
                className="px-5 py-2 rounded-full text-sm font-medium transition bg-white/60 border border-black/10 hover:bg-white/80"
              >
                Dashboard
              </button>

              <button
                type="button"
                disabled={saving || uploading}
                onClick={publish}
                className={[
                  "px-5 py-2 rounded-full text-sm font-medium transition",
                  "bg-black text-white shadow-lg hover:shadow-xl hover:-translate-y-[1px] active:translate-y-0",
                  saving || uploading ? "opacity-60 cursor-not-allowed" : "",
                ].join(" ")}
              >
                {saving ? "Publishing…" : "Publish"}
              </button>
            </div>
          </div>

          <div className="p-8 md:p-10 grid lg:grid-cols-2 gap-10">
            {/* editor */}
            <div className="space-y-4">
              <div className="space-y-2">
                <p className="text-sm font-medium text-black/70">Title</p>
                <input
                  value={form.title}
                  onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                  placeholder="Your blog title"
                  className="w-full select-text rounded-2xl bg-white/70 border border-black/10 px-4 py-3 outline-none focus:ring-2 focus:ring-black/20"
                />
              </div>

              <div className="space-y-2">
                <p className="text-sm font-medium text-black/70">Excerpt (optional)</p>
                <input
                  value={form.excerpt}
                  onChange={(e) => setForm((p) => ({ ...p, excerpt: e.target.value }))}
                  placeholder="One-line summary (shows on /blog)"
                  className="w-full select-text rounded-2xl bg-white/70 border border-black/10 px-4 py-3 outline-none focus:ring-2 focus:ring-black/20"
                />
              </div>

              <div className="space-y-2">
                <p className="text-sm font-medium text-black/70">Tags (comma separated)</p>
                <input
                  value={form.tags}
                  onChange={(e) => setForm((p) => ({ ...p, tags: e.target.value }))}
                  placeholder="e.g. building, nextjs, creator"
                  className="w-full select-text rounded-2xl bg-white/70 border border-black/10 px-4 py-3 outline-none focus:ring-2 focus:ring-black/20"
                />
              </div>

              <div className="space-y-2">
                <p className="text-sm font-medium text-black/70">Cover image (optional)</p>
                <label className="group flex items-center justify-between gap-4 cursor-pointer rounded-2xl border border-black/10 bg-white/70 px-4 py-3 hover:bg-white/90 transition">
                  <span className="text-sm text-black/70">
                    {uploading ? "Uploading…" : form.coverImage ? "Uploaded ✅" : "Pick an image"}
                  </span>
                  <span className="text-xs rounded-full px-3 py-1 bg-black text-white">Browse</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    className="hidden"
                    disabled={uploading}
                    onChange={onPickCover}
                  />
                </label>
              </div>

              <div className="space-y-2">
                <p className="text-sm font-medium text-black/70">Content</p>
                <textarea
                  value={form.content}
                  onChange={(e) => setForm((p) => ({ ...p, content: e.target.value }))}
                  placeholder="Write your post here…"
                  className="w-full select-text min-h-[360px] rounded-2xl bg-white/70 border border-black/10 px-4 py-3 outline-none focus:ring-2 focus:ring-black/20 resize-none"
                />
              </div>
            </div>

            {/* preview */}
            <div className="rounded-3xl border border-black/10 bg-white/65 backdrop-blur-md shadow-xl overflow-hidden">
              {form.coverImage ? (
                <div className="w-full aspect-[16/9] bg-black/10 overflow-hidden">
                  <img src={form.coverImage} alt="cover" className="w-full h-full object-cover" />
                </div>
              ) : null}

              <div className="p-6">
                <p className="text-black/60 text-sm">Preview</p>
                <h2 className="text-2xl font-semibold mt-2">{form.title || "Your title…"}</h2>
                {form.excerpt ? (
                  <p className="text-sm text-black/70 mt-3 whitespace-pre-line">{form.excerpt}</p>
                ) : null}

                <div className="mt-5 rounded-2xl border border-black/10 bg-white/70 p-4">
                  <p className="text-sm font-semibold">Body</p>
                  <p className="text-sm text-black/70 mt-2 whitespace-pre-line line-clamp-[12]">
                    {form.content || "Start writing to see content preview…"}
                  </p>
                </div>

                <p className="text-xs text-black/50 mt-4">by {session.user.name || session.user.username}</p>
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
