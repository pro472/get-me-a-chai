"use client"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import React, { useEffect, useMemo, useRef, useState } from "react"

function Pill({ active, children, onClick, disabled }) {
  return (
    <button
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      className={[
        "px-5 py-2 rounded-full text-sm font-medium transition",
        disabled
          ? "bg-white/40 border border-black/10 text-black/30 cursor-not-allowed"
          : active
            ? "bg-black text-white shadow-lg"
            : "bg-white/60 border border-black/10 hover:bg-white/80",
      ].join(" ")}
      title={disabled ? "Complete your profile first" : undefined}
      type="button"
    >
      {children}
    </button>
  )
}

function Input({ label, hint, ...props }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-black/70">{label}</p>
      <input
        {...props}
        className="w-full rounded-2xl bg-white/70 border border-black/10 px-4 py-3 outline-none focus:ring-2 focus:ring-black/20"
      />
      {hint ? <p className="text-xs text-black/50">{hint}</p> : null}
    </div>
  )
}

function TextArea({ label, hint, ...props }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-black/70">{label}</p>
      <textarea
        {...props}
        className="w-full min-h-[120px] rounded-2xl bg-white/70 border border-black/10 px-4 py-3 outline-none focus:ring-2 focus:ring-black/20 resize-none"
      />
      {hint ? <p className="text-xs text-black/50">{hint}</p> : null}
    </div>
  )
}

function FilePicker({ label, hint, onChange, loading, gifSrc }) {
  const [fileName, setFileName] = useState("No file selected")

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-black/70">{label}</p>

      <label
        className={[
          "group relative flex items-center justify-between gap-4 cursor-pointer",
          "rounded-2xl border border-black/10 bg-white/70 px-4 py-3",
          "transition-all duration-200",
          "hover:bg-white/90 hover:shadow-md hover:-translate-y-[1px]",
          "focus-within:ring-2 focus-within:ring-black/20",
          loading ? "opacity-70 cursor-wait" : "",
        ].join(" ")}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={[
              "flex h-10 w-10 items-center justify-center rounded-xl overflow-hidden",
              "bg-white/80 border border-black/10 shadow-sm",
              "backdrop-blur-md",
              "transition-transform duration-200",
              loading ? "" : "group-hover:scale-[1.04]",
            ].join(" ")}
          >
            <img
              src={gifSrc}
              alt="upload"
              className={["h-10 w-10 object-contain", loading ? "opacity-70" : ""].join(" ")}
            />
          </div>

          <div className="min-w-0">
            <p className="text-sm text-black/70 truncate">{loading ? "Uploading…" : fileName}</p>
            <p className="text-xs text-black/40">Click to choose a file</p>
          </div>
        </div>

        <span
          className={[
            "shrink-0 text-xs rounded-full px-3 py-1",
            "bg-black text-white",
            "transition-all duration-200",
            "group-hover:scale-[1.04] group-hover:shadow-md",
            "active:scale-[0.98]",
            loading ? "opacity-80" : "",
          ].join(" ")}
        >
          Browse
        </span>

        <input
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          className="hidden"
          disabled={loading}
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) setFileName(file.name)
            onChange(e)
          }}
        />
      </label>

      {hint ? <p className="text-xs text-black/50">{hint}</p> : null}
    </div>
  )
}

function PostImagePicker({ label, hint, onChange, loading, gifSrc, value }) {
  const [fileName, setFileName] = useState("No file selected")

  useEffect(() => {
    if (value?.trim()) setFileName("Uploaded ✅")
  }, [value])

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-black/70">{label}</p>

      <label
        className={[
          "group relative flex items-center justify-between gap-4 cursor-pointer",
          "rounded-2xl border border-black/10 bg-white/70 px-4 py-3",
          "transition-all duration-200",
          "hover:bg-white/90 hover:shadow-md hover:-translate-y-[1px]",
          "focus-within:ring-2 focus-within:ring-black/20",
          loading ? "opacity-70 cursor-wait" : "",
        ].join(" ")}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={[
              "flex h-10 w-10 items-center justify-center rounded-xl overflow-hidden",
              "bg-white/80 border border-black/10 shadow-sm",
              "backdrop-blur-md",
              "transition-transform duration-200",
              loading ? "" : "group-hover:scale-[1.04]",
            ].join(" ")}
          >
            <img
              src={gifSrc}
              alt="pick"
              className={["h-10 w-10 object-contain", loading ? "opacity-70" : ""].join(" ")}
            />
          </div>

          <div className="min-w-0">
            <p className="text-sm text-black/70 truncate">{loading ? "Uploading…" : fileName}</p>
            <p className="text-xs text-black/40">{hint}</p>
          </div>
        </div>

        <span className="shrink-0 text-xs rounded-full px-3 py-1 bg-black text-white">Browse</span>

        <input
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          className="hidden"
          disabled={loading}
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) setFileName(file.name)
            onChange(e)
          }}
        />
      </label>
    </div>
  )
}

const wordCount = (s = "") => {
  const words = s.match(/[A-Za-z0-9]+(?:'[A-Za-z0-9]+)?/g)
  return words ? words.length : 0
}

async function safeJson(res) {
  const text = await res.text().catch(() => "")
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

export default function Dashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()

  const [tab, setTab] = useState("profile")
  const [loading, setLoading] = useState(true)

  const [uploading, setUploading] = useState({ profile: false })
  const [uploadingPostImage, setUploadingPostImage] = useState(false)
  const didHydrate = useRef(false)

  const [profile, setProfile] = useState({
    name: "",
    username: "",
    profilepic: "",
    about: "",
    fundingReason: "",
    razorpayKeyId: "",
    razorpayKeySecret: "",
  })

  // Razorpay secret UX state
  const [rpSecretShown, setRpSecretShown] = useState(false)
  const [rpSecretDirty, setRpSecretDirty] = useState(false)
  const maskedSecret = "••••••••••••••••"

  const rpSecretDisplayValue = useMemo(() => {
    if (rpSecretDirty) return profile.razorpayKeySecret || ""
    if (profile.razorpayKeySecret?.trim()) return rpSecretShown ? profile.razorpayKeySecret : maskedSecret
    return ""
  }, [profile.razorpayKeySecret, rpSecretDirty, rpSecretShown])

  const [posts, setPosts] = useState([])
  const [newPost, setNewPost] = useState({ title: "", caption: "", image: "", link: "" })

  const [editingId, setEditingId] = useState(null)
  const [editDraft, setEditDraft] = useState({ title: "", caption: "", link: "" })

  // ✅ stable auth gate
  useEffect(() => {
    if (status === "loading") return
    if (!session) return router.replace("/login")
    if (session.user.role !== "creator") return router.replace("/")
  }, [session, status, router])

  const username = useMemo(() => session?.user?.username, [session])

  const profileComplete = useMemo(() => {
    const nameOk = profile.name.trim().length >= 2
    const aboutOk = wordCount(profile.about) >= 10
    const reasonOk = wordCount(profile.fundingReason) >= 10
    return nameOk && aboutOk && reasonOk
  }, [profile.name, profile.about, profile.fundingReason])

  const razorpayComplete = useMemo(() => {
    return !!profile.razorpayKeyId?.trim() && !!profile.razorpayKeySecret?.trim()
  }, [profile.razorpayKeyId, profile.razorpayKeySecret])

  const aboutLeft = Math.max(0, 10 - wordCount(profile.about))
  const reasonLeft = Math.max(0, 10 - wordCount(profile.fundingReason))

  useEffect(() => {
    if (!username) return
    const controller = new AbortController()

    const run = async () => {
      try {
        setLoading(true)

        const pRes = await fetch(`/api/creator/profile?username=${encodeURIComponent(username)}`, {
          signal: controller.signal,
        })
        const pData = await safeJson(pRes)

        setProfile({
          name: pData?.name || "",
          username: pData?.username || username,
          profilepic: pData?.profilepic || "",
          about: pData?.about || "",
          fundingReason: pData?.fundingReason || "",
          razorpayKeyId: pData?.razorpayKeyId || "",
          razorpayKeySecret: pData?.razorpayKeySecret || "",
        })

        setRpSecretShown(false)
        setRpSecretDirty(false)

        const postRes = await fetch(`/api/creator/posts?username=${encodeURIComponent(username)}`, {
          signal: controller.signal,
        })
        const postData = await safeJson(postRes)
        setPosts(postData?.posts || [])
      } catch (e) {
        if (e?.name !== "AbortError") console.error(e)
      } finally {
        setLoading(false)
      }
    }

    run()
    return () => controller.abort()
  }, [username])

  useEffect(() => {
    if (loading) return
    if (!username) return
    if (!profileComplete) setTab("profile")
  }, [profileComplete, loading, username])

  useEffect(() => {
    if (!profileComplete && tab === "posts") setTab("profile")
  }, [profileComplete, tab])

  useEffect(() => {
    if (!username) return
    if (loading) return

    if (!didHydrate.current) {
      didHydrate.current = true
      return
    }

    const timer = setTimeout(async () => {
      try {
        const payload = {
          username,
          email: session?.user?.email,
          name: profile.name,
          about: profile.about,
          fundingReason: profile.fundingReason,
          profilepic: profile.profilepic,
        }

        if (profile.razorpayKeyId?.trim()) payload.razorpayKeyId = profile.razorpayKeyId.trim()
        if (rpSecretDirty && profile.razorpayKeySecret?.trim()) {
          payload.razorpayKeySecret = profile.razorpayKeySecret.trim()
        }

        await fetch("/api/creator/profile", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        })
      } catch (err) {
        console.error("Auto-save failed:", err)
      }
    }, 800)

    return () => clearTimeout(timer)
  }, [
    username,
    loading,
    session?.user?.email,
    profile.name,
    profile.about,
    profile.fundingReason,
    profile.profilepic,
    profile.razorpayKeyId,
    profile.razorpayKeySecret,
    rpSecretDirty,
  ])

  async function uploadFile(file) {
    const fd = new FormData()
    fd.append("file", file)
    const res = await fetch("/api/upload", { method: "POST", body: fd })
    const data = await safeJson(res)
    if (!data?.ok) throw new Error(data?.error || "Upload failed")
    return data.url
  }

  const handleProfilePicPick = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      setUploading((p) => ({ ...p, profile: true }))
      const url = await uploadFile(file)
      setProfile((p) => ({ ...p, profilepic: url }))
    } catch (err) {
      alert(err.message)
    } finally {
      setUploading((p) => ({ ...p, profile: false }))
    }
  }

  const handlePostImagePick = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      setUploadingPostImage(true)
      const url = await uploadFile(file)
      setNewPost((p) => ({ ...p, image: url }))
    } catch (err) {
      alert(err.message)
    } finally {
      setUploadingPostImage(false)
    }
  }

  const saveProfile = async () => {
    try {
      const payload = {
        username,
        email: session?.user?.email,
        name: profile.name,
        about: profile.about,
        fundingReason: profile.fundingReason,
        profilepic: profile.profilepic,
      }

      if (profile.razorpayKeyId?.trim()) payload.razorpayKeyId = profile.razorpayKeyId.trim()
      if (rpSecretDirty && profile.razorpayKeySecret?.trim()) {
        payload.razorpayKeySecret = profile.razorpayKeySecret.trim()
      }

      const res = await fetch("/api/creator/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      const data = await safeJson(res)
      if (!res.ok || !data?.ok) return alert(data?.error || "Profile update failed")

      if (rpSecretDirty && profile.razorpayKeySecret?.trim()) {
        setRpSecretDirty(false)
        setRpSecretShown(false)
      }

      alert("Saved ✅")
    } catch (e) {
      alert(e.message || "Profile update failed")
    }
  }

  const createPost = async () => {
    if (!profileComplete) {
      setTab("profile")
      return alert("Complete your profile first (About + Funding min 10 words).")
    }
    if (!newPost.image.trim()) return alert("Post image is required")

    const res = await fetch("/api/creator/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ creatorUsername: username, ...newPost }),
    })

    const data = await safeJson(res)
    if (!data?.ok) return alert(data?.error || "Post creation failed")

    setPosts((prev) => [data.post, ...prev])
    setNewPost({ title: "", caption: "", image: "", link: "" })
  }

  const startEdit = (p) => {
    setEditingId(p._id)
    setEditDraft({ title: p.title || "", caption: p.caption || "", link: p.link || "" })
  }

  const cancelEdit = () => {
    setEditingId(null)
    setEditDraft({ title: "", caption: "", link: "" })
  }

  const saveEdit = async () => {
    if (!editingId) return
    const res = await fetch(`/api/creator/posts/${editingId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editDraft),
    })
    const data = await safeJson(res)
    if (!data?.ok) return alert(data?.error || "Update failed")

    setPosts((prev) => prev.map((x) => (x._id === editingId ? data.post : x)))
    cancelEdit()
  }

  const deletePost = async (id) => {
    if (!confirm("Delete this post?")) return
    const res = await fetch(`/api/creator/posts/${id}`, { method: "DELETE" })
    const data = await safeJson(res)
    if (!data?.ok) return alert(data?.error || "Delete failed")
    setPosts((prev) => prev.filter((x) => x._id !== id))
  }

  if (status === "loading" || loading) {
    return (
      <main className="min-h-screen bg-[#eaf2ff] text-black">
        <div className="fixed inset-0 -z-10">
          <div className="absolute inset-0 bg-gradient-to-b from-[#eaf2ff] via-[#cfe0ff] to-[#9fbfff]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.8),rgba(255,255,255,0)_45%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgba(255,255,255,0.55),rgba(255,255,255,0)_50%)]" />
        </div>
        <div className="min-h-[60vh] flex items-center justify-center">
          <p className="text-lg font-medium">Loading dashboard…</p>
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
        <div className="relative rounded-[34px] border border-black/10 bg-white/35 backdrop-blur-md shadow-2xl overflow-hidden">
          <div className="p-8 md:p-10 border-b border-black/10">
            <p className="text-black/60 text-sm">Creator Dashboard</p>
            <h1 className="text-4xl md:text-5xl font-semibold tracking-tight mt-2 flex items-center gap-3">
              Build your profile, drop your work
              <img src="/tea.gif" alt="tea" className="h-14 w-14 md:h-16 md:w-16 object-contain inline-block -mb-1" />
            </h1>

            {!profileComplete && (
              <div className="mt-5 rounded-2xl border border-black/10 bg-white/70 p-4">
                <p className="font-semibold">Finish your profile to unlock posts</p>
                <p className="text-sm text-black/70 mt-1">
                  About: <span className="font-medium">{aboutLeft}</span> words left · Funding:{" "}
                  <span className="font-medium">{reasonLeft}</span> words left
                </p>
              </div>
            )}

            <div className="mt-6 flex gap-3 flex-wrap">
              <Pill active={tab === "profile"} onClick={() => setTab("profile")}>
                Profile
              </Pill>

              <Pill active={tab === "posts"} onClick={() => setTab("posts")} disabled={!profileComplete}>
                Portfolio Posts
              </Pill>

              <a
                href={profileComplete ? `/${username}` : undefined}
                onClick={(e) => {
                  if (!profileComplete) {
                    e.preventDefault()
                    setTab("profile")
                    alert("Complete your profile first to view your public page.")
                  }
                }}
                className={[
                  "px-5 py-2 rounded-full text-sm font-medium transition",
                  profileComplete
                    ? "bg-white/60 border border-black/10 hover:bg-white/80"
                    : "bg-white/40 border border-black/10 text-black/30 cursor-not-allowed",
                ].join(" ")}
              >
                View your page →
              </a>
            </div>
          </div>

          <div className="p-8 md:p-10">
            {tab === "profile" && (
              <div className="grid lg:grid-cols-2 gap-10 items-start">
                <div className="space-y-5">
                  <div className="rounded-3xl border border-black/10 bg-white/65 backdrop-blur-md shadow-xl overflow-hidden">
                    <div className="p-6">
                      <div className="flex items-center gap-4">
                        <div className="w-24 h-24 rounded-3xl bg-white border border-black/10 shadow-xl overflow-hidden ring-4 ring-white/70">
                          {profile.profilepic ? (
                            <img src={profile.profilepic} alt="dp" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-white/70">
                              <img src="/profile.gif" alt="profile placeholder" className="w-16 h-16 object-contain opacity-80" />
                            </div>
                          )}
                        </div>

                        <div className="min-w-0">
                          <p className="text-xl font-semibold">{profile.name || "Your name"}</p>
                          <p className="text-sm text-black/60">@{username}</p>
                        </div>
                      </div>

                      <p className="mt-4 text-black/70 whitespace-pre-line">
                        {profile.about || "Write something about you…"}
                      </p>

                      <div className="mt-4 rounded-2xl border border-black/10 bg-white/70 p-4">
                        <p className="text-sm font-semibold">Why I need funding</p>
                        <p className="text-sm text-black/70 mt-2 whitespace-pre-line">
                          {profile.fundingReason || "Explain it in a real, human way…"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-3xl border border-black/10 bg-white/65 backdrop-blur-md shadow-xl p-6 space-y-4">
                    <p className="text-lg font-semibold">
                      Razorpay Setup {razorpayComplete ? "✅" : ""}
                    </p>
                    <p className="text-sm text-black/60">Enter your Razorpay credentials here.</p>

                    <Input
                      label="Razorpay Key ID"
                      value={profile.razorpayKeyId}
                      onChange={(e) => setProfile((p) => ({ ...p, razorpayKeyId: e.target.value }))}
                      placeholder="rzp_test_XXXXXXXXXXXXXX"
                    />

                    <div className="space-y-2">
                      <p className="text-sm font-medium text-black/70">Razorpay Key Secret</p>

                      <div className="relative">
                        <input
                          type={rpSecretShown ? "text" : "password"}
                          value={rpSecretDisplayValue}
                          placeholder="Your Razorpay secret"
                          className="w-full rounded-2xl bg-white/70 border border-black/10 px-4 py-3 pr-24 outline-none focus:ring-2 focus:ring-black/20"
                          onChange={(e) => {
                            if (!rpSecretDirty) setRpSecretDirty(true)
                            setProfile((p) => ({ ...p, razorpayKeySecret: e.target.value }))
                          }}
                        />

                        <button
                          type="button"
                          onClick={() => setRpSecretShown((v) => !v)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-xs rounded-full px-3 py-1 bg-black text-white"
                        >
                          {rpSecretShown ? "Hide" : "Show"}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-5">
                  <Input
                    label="Name (required)"
                    value={profile.name}
                    onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
                    placeholder="Your name"
                  />

                  <FilePicker
                    label="Profile picture"
                    hint="PNG / JPG / WEBP / GIF · Uploaded from your device"
                    loading={uploading.profile}
                    onChange={handleProfilePicPick}
                    gifSrc="/add.gif"
                  />

                  <TextArea
                    label="About you (required, min 10 words)"
                    value={profile.about}
                    onChange={(e) => setProfile((p) => ({ ...p, about: e.target.value }))}
                    placeholder="Who are you? What do you make?"
                    hint={aboutLeft > 0 ? `${aboutLeft} more words to unlock` : "Looks good ✅"}
                  />

                  <TextArea
                    label="Why you need funding (required, min 10 words)"
                    value={profile.fundingReason}
                    onChange={(e) => setProfile((p) => ({ ...p, fundingReason: e.target.value }))}
                    placeholder="What are supporters enabling for you?"
                    hint={reasonLeft > 0 ? `${reasonLeft} more words to unlock` : "Looks good ✅"}
                  />

                  <button
                    onClick={saveProfile}
                    disabled={uploading.profile}
                    className={[
                      "w-full px-6 py-3 rounded-full bg-black text-white transition",
                      "hover:shadow-lg hover:-translate-y-[1px] active:translate-y-0 active:scale-[0.99]",
                      uploading.profile ? "opacity-60 cursor-not-allowed" : "hover:scale-[1.01]",
                    ].join(" ")}
                    type="button"
                  >
                    Save profile
                  </button>
                </div>
              </div>
            )}

            {tab === "posts" && (
              <div className="grid lg:grid-cols-2 gap-10">
                <div className="rounded-3xl border border-black/10 bg-white/65 backdrop-blur-md shadow-xl p-6">
                  <p className="text-xl font-semibold flex items-center gap-3">
                    Add a portfolio post
                    <img src="/blog-post.gif" alt="blog" className="h-10 w-10 md:h-12 md:w-12 object-contain" />
                  </p>

                  <div className="mt-6 space-y-4">
                    <PostImagePicker
                      label="Post image (required)"
                      hint="PNG / JPG / WEBP / GIF · Choose from your device"
                      loading={uploadingPostImage}
                      onChange={handlePostImagePick}
                      gifSrc="/picture.gif"
                      value={newPost.image}
                    />

                    <Input
                      label="Title"
                      value={newPost.title}
                      onChange={(e) => setNewPost((p) => ({ ...p, title: e.target.value }))}
                      placeholder="Project title"
                    />

                    <TextArea
                      label="Caption"
                      value={newPost.caption}
                      onChange={(e) => setNewPost((p) => ({ ...p, caption: e.target.value }))}
                      placeholder="What is this project about?"
                    />

                    <Input
                      label="Link (optional)"
                      value={newPost.link}
                      onChange={(e) => setNewPost((p) => ({ ...p, link: e.target.value }))}
                      placeholder="https://github.com/..."
                    />

                    <button
                      onClick={createPost}
                      disabled={uploadingPostImage}
                      className={[
                        "w-full px-6 py-3 rounded-full bg-black text-white transition",
                        "hover:shadow-lg hover:-translate-y-[1px] active:scale-[0.99]",
                        uploadingPostImage ? "opacity-60 cursor-not-allowed" : "",
                      ].join(" ")}
                      type="button"
                    >
                      Publish post
                    </button>
                  </div>
                </div>

                <div>
                  <p className="text-xl font-semibold">Your posts</p>
                  <p className="text-sm text-black/60 mt-1">Scroll view (confined), edit text only.</p>

                  <div className="mt-6 grid sm:grid-cols-2 gap-5 max-h-[520px] overflow-y-auto pr-2">
                    {posts.map((p) => {
                      const isEditing = editingId === p._id
                      return (
                        <div
                          key={p._id}
                          className="group rounded-3xl overflow-hidden border border-black/10 bg-white/65 backdrop-blur-md shadow-xl"
                        >
                          <div className="relative w-full aspect-[4/3] overflow-hidden">
                            <img
                              src={p.image}
                              alt={p.title || "post"}
                              className="w-full h-full object-cover"
                            />
                          </div>

                          <div className="p-4 space-y-3">
                            {!isEditing ? (
                              <>
                                <p className="font-semibold">{p.title || "Untitled"}</p>
                                {p.caption ? <p className="text-sm text-black/70 line-clamp-3">{p.caption}</p> : null}
                                {p.link ? (
                                  <a
                                    href={p.link}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-sm inline-block underline text-black/70 hover:text-black"
                                  >
                                    Open link →
                                  </a>
                                ) : null}

                                <div className="flex gap-2 pt-2">
                                  <button
                                    type="button"
                                    className="px-4 py-2 rounded-full bg-black text-white text-sm"
                                    onClick={() => startEdit(p)}
                                  >
                                    Edit
                                  </button>
                                  <button
                                    type="button"
                                    className="px-4 py-2 rounded-full bg-white/70 border border-black/10 text-sm"
                                    onClick={() => deletePost(p._id)}
                                  >
                                    Delete
                                  </button>
                                </div>
                              </>
                            ) : (
                              <>
                                <Input
                                  label="Title"
                                  value={editDraft.title}
                                  onChange={(e) => setEditDraft((x) => ({ ...x, title: e.target.value }))}
                                />
                                <TextArea
                                  label="Caption"
                                  value={editDraft.caption}
                                  onChange={(e) => setEditDraft((x) => ({ ...x, caption: e.target.value }))}
                                />
                                <Input
                                  label="Link"
                                  value={editDraft.link}
                                  onChange={(e) => setEditDraft((x) => ({ ...x, link: e.target.value }))}
                                />

                                <div className="flex gap-2">
                                  <button
                                    type="button"
                                    className="px-4 py-2 rounded-full bg-black text-white text-sm"
                                    onClick={saveEdit}
                                  >
                                    Save
                                  </button>
                                  <button
                                    type="button"
                                    className="px-4 py-2 rounded-full bg-white/70 border border-black/10 text-sm"
                                    onClick={cancelEdit}
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </>
                            )}
                          </div>
                        </div>
                      )
                    })}

                    {posts.length === 0 && (
                      <div className="rounded-3xl border border-black/10 bg-white/50 p-6 text-black/70">
                        No posts yet. Add your first one ✨
                      </div>
                    )}
                  </div>
                </div>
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
