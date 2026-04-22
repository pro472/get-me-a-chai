"use client"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import React, { useEffect, useMemo, useRef, useState } from "react"
import Cropper from "react-easy-crop"
import confetti from "canvas-confetti"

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
        className="w-full select-text rounded-2xl bg-white/70 border border-black/10 px-4 py-3 outline-none focus:ring-2 focus:ring-black/20"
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
        className="w-full select-text min-h-[120px] rounded-2xl bg-white/70 border border-black/10 px-4 py-3 outline-none focus:ring-2 focus:ring-black/20 resize-none"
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
    if (value?.trim()) setFileName("Uploaded")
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

/* =========================
   CROPPER HELPERS
========================= */
function createImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.addEventListener("load", () => resolve(img))
    img.addEventListener("error", (err) => reject(err))
    img.crossOrigin = "anonymous"
    img.src = url
  })
}

async function getCroppedBlob(imageSrc, cropPixels) {
  const image = await createImage(imageSrc)
  const canvas = document.createElement("canvas")
  const ctx = canvas.getContext("2d")

  canvas.width = cropPixels.width
  canvas.height = cropPixels.height

  ctx.drawImage(
    image,
    cropPixels.x,
    cropPixels.y,
    cropPixels.width,
    cropPixels.height,
    0,
    0,
    cropPixels.width,
    cropPixels.height
  )

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), "image/jpeg", 0.92)
  })
}

/* =========================
   POST MODAL (NO COMMENTS)
========================= */
function PostModal({ open, post, onClose }) {
  useEffect(() => {
    if (!open) return

    const onKey = (e) => {
      if (e.key === "Escape") onClose?.()
    }
    document.addEventListener("keydown", onKey)

    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"

    return () => {
      document.removeEventListener("keydown", onKey)
      document.body.style.overflow = prev
    }
  }, [open, onClose])

  if (!open || !post) return null

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4" role="dialog" aria-modal="true">
      {/* Backdrop */}
      <button
        type="button"
        className="absolute inset-0 bg-black/60"
        onClick={onClose}
        aria-label="Close post"
      />

      {/* Modal */}
      <div className="relative w-full max-w-5xl overflow-hidden rounded-[32px] border border-white/15 bg-white/85 backdrop-blur-xl shadow-2xl">
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute right-3 top-3 z-10 rounded-full bg-white/85 px-3 py-2 text-sm font-semibold text-black/80 border border-black/10 hover:bg-white"
          type="button"
        >
          ✕
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Left: Image */}
          <div className="bg-black/5">
            <div className="relative w-full aspect-square md:aspect-auto md:h-[560px]">
              <img
                src={post.image}
                alt={post.title || "post"}
                className="w-full h-full object-contain bg-black/5"
              />
            </div>
          </div>

          {/* Right: Title + Caption */}
          <div className="p-6 md:p-7">
            <p className="text-xs font-semibold text-black/50">@{post.creatorUsername || "you"}</p>

            <h2 className="mt-2 text-xl md:text-2xl font-semibold text-black">
              {post.title?.trim() ? post.title : "Untitled"}
            </h2>

            {post.caption?.trim() ? (
              <p className="mt-3 text-sm md:text-base text-black/70 whitespace-pre-wrap leading-relaxed">
                {post.caption}
              </p>
            ) : (
              <p className="mt-3 text-sm text-black/40">No caption.</p>
            )}

            {post.link?.trim() ? (
              <a
                href={post.link}
                target="_blank"
                rel="noreferrer"
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-black text-white px-4 py-2 text-sm font-semibold hover:opacity-90"
              >
                Open link ↗
              </a>
            ) : null}

            <div className="mt-6 pt-5 border-t border-black/10 text-xs text-black/45">
              Press <span className="font-semibold">Esc</span> to close
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()

  const MIN_WORDS = 5

  const [tab, setTab] = useState("profile")
  const [loading, setLoading] = useState(true)

  const [uploading, setUploading] = useState({ profile: false })
  const [uploadingPostImage, setUploadingPostImage] = useState(false)
  const didHydrate = useRef(false)

  const [editOpen, setEditOpen] = useState(false)
  const [editPost, setEditPost] = useState(null)
  const [editSaving, setEditSaving] = useState(false)

  // Beautified delete confirm
  const [confirmDeleteId, setConfirmDeleteId] = useState("")
  const [deleteLoadingId, setDeleteLoadingId] = useState("")

  // Toast
  const [toast, setToast] = useState(null)
  const toastTimers = useRef({ close: null, remove: null })

  // ✅ NEW: Post modal state
  const [selectedPost, setSelectedPost] = useState(null)

  function showToast(message, subtext = "", variant = "success", icon = null) {
    if (toastTimers.current.close) window.clearTimeout(toastTimers.current.close)
    if (toastTimers.current.remove) window.clearTimeout(toastTimers.current.remove)

    const id = Date.now()
    setToast({ message, subtext, variant, id, leaving: false, icon })

    toastTimers.current.close = window.setTimeout(() => {
      setToast((t) => (t?.id === id ? { ...t, leaving: true } : t))

      toastTimers.current.remove = window.setTimeout(() => {
        setToast((t) => (t?.id === id ? null : t))
      }, 260)
    }, 2400)
  }

  // Confetti unlock tracker
  const prevCompleteRef = useRef(false)
  const didInitPrevComplete = useRef(false)

  const [profile, setProfile] = useState({
    name: "",
    username: "",
    profilepic: "",
    about: "",
    fundingReason: "",
    razorpayKeyId: "",
    razorpayKeySecret: "",
  })

  // Razorpay secret UX states
  const [rpSecretShown, setRpSecretShown] = useState(false)
  const [rpSecretDirty, setRpSecretDirty] = useState(false)
  const maskedSecret = "••••••••••••••••"

  const rpSecretDisplayValue = useMemo(() => {
    if (rpSecretDirty) return profile.razorpayKeySecret || ""
    if (profile.razorpayKeySecret?.trim()) {
      return rpSecretShown ? profile.razorpayKeySecret : maskedSecret
    }
    return ""
  }, [profile.razorpayKeySecret, rpSecretDirty, rpSecretShown])

  const [posts, setPosts] = useState([])
  const [newPost, setNewPost] = useState({
    title: "",
    caption: "",
    image: "",
    link: "",
  })

  /* =========================
     CROPPER STATE (PROFILE ONLY)
  ========================= */
  const [cropOpen, setCropOpen] = useState(false)
  const [cropSrc, setCropSrc] = useState("")
  const [cropTarget, setCropTarget] = useState("profile")
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null)

  const closeCropper = () => {
    try {
      if (cropSrc?.startsWith("blob:")) URL.revokeObjectURL(cropSrc)
    } catch {}
    setCropOpen(false)
    setCropSrc("")
    setCroppedAreaPixels(null)
    setZoom(1)
    setCrop({ x: 0, y: 0 })
  }

  // auth gate
  useEffect(() => {
    if (status === "loading") return
    if (!session) return router.replace("/login")

    const role = session?.user?.role
    if (!role) return
    if (role !== "creator") return router.replace("/")
  }, [session, status, router])

  const username = useMemo(() => session?.user?.username, [session])

  const profileComplete = useMemo(() => {
    const nameOk = profile.name.trim().length >= 2
    const aboutOk = wordCount(profile.about) >= MIN_WORDS
    const reasonOk = wordCount(profile.fundingReason) >= MIN_WORDS
    return nameOk && aboutOk && reasonOk
  }, [profile.name, profile.about, profile.fundingReason, MIN_WORDS])

  const aboutLeft = Math.max(0, MIN_WORDS - wordCount(profile.about))
  const reasonLeft = Math.max(0, MIN_WORDS - wordCount(profile.fundingReason))

  // load creator profile + posts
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

  // Initialize prevCompleteRef ONCE after first data load
  useEffect(() => {
    if (loading) return
    if (didInitPrevComplete.current) return
    didInitPrevComplete.current = true
    prevCompleteRef.current = profileComplete
  }, [loading, profileComplete])

  // force onboarding tab
  useEffect(() => {
    if (loading) return
    if (!username) return
    if (!profileComplete) setTab("profile")
  }, [profileComplete, loading, username])

  useEffect(() => {
    if (!profileComplete && tab === "posts") setTab("profile")
  }, [profileComplete, tab])

  // cleanup toast timers
  useEffect(() => {
    return () => {
      if (toastTimers.current.close) window.clearTimeout(toastTimers.current.close)
      if (toastTimers.current.remove) window.clearTimeout(toastTimers.current.remove)
    }
  }, [])

  // autosave (debounced) + skip first hydration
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

        const res = await fetch("/api/creator/profile", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        })

        const data = await safeJson(res)
        if (!res.ok || data?.ok === false) {
          console.error("Auto-save failed:", data?.error || res.statusText)
        }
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

    const url = URL.createObjectURL(file)
    setCropTarget("profile")
    setCropSrc(url)
    setZoom(1)
    setCrop({ x: 0, y: 0 })
    setCroppedAreaPixels(null)
    setCropOpen(true)

    e.target.value = ""
  }

  const handlePostImagePick = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      setUploadingPostImage(true)
      const url = await uploadFile(file)
      setNewPost((p) => ({ ...p, image: url }))
      showToast("Image uploaded", "Ready to publish your post.", "success", "/photo.gif")
    } catch (err) {
      showToast("Upload failed", err?.message || "Upload failed", "error", "/error.gif")
    } finally {
      setUploadingPostImage(false)
      e.target.value = ""
    }
  }

  const applyCropAndUpload = async () => {
    try {
      if (!cropSrc || !croppedAreaPixels) return

      setUploading((p) => ({ ...p, profile: true }))

      const blob = await getCroppedBlob(cropSrc, croppedAreaPixels)
      if (!blob) throw new Error("Crop failed")

      const file = new File([blob], "cropped.jpg", { type: "image/jpeg" })
      const url = await uploadFile(file)

      setProfile((p) => ({ ...p, profilepic: url }))
      showToast("Profile picture updated", "Saved successfully.", "success", "/portrait.gif")

      closeCropper()
    } catch (err) {
      showToast("Crop upload failed", err?.message || "Crop upload failed", "error", "/error.gif")
      closeCropper()
    } finally {
      setUploading((p) => ({ ...p, profile: false }))
    }
  }

  // Confetti (only when unlocking)
  const fireSideConfetti = () => {
    const defaults = {
      particleCount: 70,
      spread: 70,
      startVelocity: 36,
      gravity: 0.95,
      scalar: 0.9,
      ticks: 260,
    }
    confetti({ ...defaults, origin: { x: 0.06, y: 0.78 }, angle: 60 })
    confetti({ ...defaults, origin: { x: 0.94, y: 0.78 }, angle: 120 })
  }

  const saveProfile = async () => {
    if (!profileComplete) {
      return showToast(
        "Complete your profile ✍️",
        `Name + About (${MIN_WORDS} words) + Funding (${MIN_WORDS} words) required.`,
        "error",
        "/error.gif"
      )
    }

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
      if (!res.ok || !data?.ok) {
        return showToast("Save failed", data?.error || "Profile update failed", "error", "/error.gif")
      }

      if (rpSecretDirty && profile.razorpayKeySecret?.trim()) {
        setRpSecretDirty(false)
        setRpSecretShown(false)
      }

      // ✅ CONFETTI ON EVERY SUCCESSFUL SAVE (when profile is complete)
      fireSideConfetti()

      showToast("Profile saved", "Changes updated in database ✅", "success", "/heartbeat.gif")
    } catch (e) {
      showToast("Save failed", e?.message || "Profile update failed", "error", "/error.gif")
    }
  }

  /* =========================
     EDIT / DELETE
  ========================= */
  const openEdit = (p) => {
    setEditPost({
      _id: p._id,
      title: p.title || "",
      caption: p.caption || "",
      link: p.link || "",
      image: p.image,
    })
    setEditOpen(true)
  }

  const closeEdit = () => {
    setEditOpen(false)
    setEditPost(null)
  }

  const saveEdit = async () => {
    if (!editPost?._id) return
    try {
      setEditSaving(true)

      const res = await fetch(`/api/creator/posts/${editPost._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editPost.title,
          caption: editPost.caption,
          link: editPost.link,
        }),
      })

      const data = await safeJson(res)
      if (!res.ok || !data?.ok) return showToast("Update failed", data?.error || "Update failed", "error", "/error.gif")

      setPosts((prev) => prev.map((x) => (x._id === editPost._id ? data.post : x)))
      closeEdit()
      showToast("Post updated ✅", "Changes saved.", "success")
    } catch (e) {
      showToast("Update failed", e?.message || "Update failed", "error", "/error.gif")
    } finally {
      setEditSaving(false)
    }
  }

  const deletePost = async (id) => {
    try {
      setDeleteLoadingId(id)
      const res = await fetch(`/api/creator/posts/${id}`, { method: "DELETE" })
      const data = await safeJson(res)
      if (!res.ok || !data?.ok) return showToast("Delete failed", data?.error || "Delete failed", "error", "/error.gif")

      setPosts((prev) => prev.filter((p) => p._id !== id))
      showToast("Deleted", "Post removed.", "success", "/trash.gif")
    } catch (e) {
      showToast("Delete failed", e?.message || "Delete failed", "error", "/error.gif")
    } finally {
      setDeleteLoadingId("")
      setConfirmDeleteId("")
    }
  }

  const createPost = async () => {
    if (!profileComplete) {
      setTab("profile")
      return showToast(
        "Profile incomplete ✍️",
        `Finish About + Funding (${MIN_WORDS}+ words).`,
        "error",
        "/error.gif"
      )
    }

    if (!newPost.image.trim()) {
      return showToast("Image required 📷", "Upload an image for this post.", "error", "/error.gif")
    }

    if (!newPost.title.trim()) {
      return showToast("Title required ✍️", "Add a title to publish.", "error", "/error.gif")
    }

    const res = await fetch("/api/creator/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ creatorUsername: username, ...newPost }),
    })

    const data = await safeJson(res)
    if (!data?.ok) return showToast("Post creation failed", data?.error || "Post creation failed", "error", "/error.gif")

    setPosts((prev) => [data.post, ...prev])
    setNewPost({ title: "", caption: "", image: "", link: "" })
    showToast("Published", "Your post is live on your public page.", "success", "/portrait.gif")
  }

  if (status === "loading" || loading) {
    return (
      <main className="min-h-screen bg-[#eaf2ff] text-black">
        <div className="fixed inset-0 -z-10">
          <div className="absolute inset-0 bg-gradient-to-b from-[#eaf2ff] via-[#cfe0ff] to-[#9fbfff]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.8),rgba(255,255,255,0)_45%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgba(255,255,255,0.55),rgba(255,255,255,0)_50%)]" />
        </div>

        <div className="min-h-screen flex flex-col items-center justify-center gap-3">
          <p className="text-lg font-medium">Loading dashboard…</p>
          <p className="text-sm text-black/60">Please wait</p>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[#eaf2ff] text-black">
      {/* ✅ POST MODAL */}
      <PostModal open={!!selectedPost} post={selectedPost} onClose={() => setSelectedPost(null)} />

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
                <p className="font-semibold">Finish your profile to unlock posts ✨</p>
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

              <button
                type="button"
                disabled={!profileComplete}
                onClick={() => {
                  if (!profileComplete) {
                    setTab("profile")
                    return showToast(
                      "Profile incomplete ✍️",
                      "Complete your profile first to start writing blogs.",
                      "error",
                      "/error.gif"
                    )
                  }
                  router.push("/blog/new")
                }}
                className={[
                  "px-5 py-2 rounded-full text-sm font-medium transition",
                  profileComplete
                    ? "bg-white/60 border border-black/10 hover:bg-white/80"
                    : "bg-white/40 border border-black/10 text-black/30 cursor-not-allowed",
                ].join(" ")}
                title={!profileComplete ? "Complete your profile first" : "Write a new blog ✍️"}
              >
                Write Blog ✍️
              </button>

              <a
                href={profileComplete ? `/${username}` : undefined}
                onClick={(e) => {
                  if (!profileComplete) {
                    e.preventDefault()
                    setTab("profile")
                    showToast(
                      "Profile incomplete ✍️",
                      "Complete your profile first to view your public page.",
                      "error",
                      "/error.gif"
                    )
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
                              <img
                                src="/profile.gif"
                                alt="profile placeholder"
                                className="w-16 h-16 object-contain opacity-80"
                              />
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
                    <p className="text-lg font-semibold">Razorpay Setup</p>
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
                          className="w-full select-text rounded-2xl bg-white/70 border border-black/10 px-4 py-3 pr-24 outline-none focus:ring-2 focus:ring-black/20"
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

                      <p className="text-xs text-black/50">
                        {profile.razorpayKeySecret?.trim() && !rpSecretDirty
                          ? "Saved in DB. Hidden by default."
                          : rpSecretDirty
                            ? "Not saved yet. Click Save profile."
                            : "Add your secret once, it will stay hidden."}
                      </p>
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
                    hint="PNG / JPG / WEBP / GIF"
                    loading={uploading.profile}
                    onChange={handleProfilePicPick}
                    gifSrc="/add.gif"
                  />

                  <TextArea
                    label={`About you (required, min ${MIN_WORDS} words)`}
                    value={profile.about}
                    onChange={(e) => setProfile((p) => ({ ...p, about: e.target.value }))}
                    placeholder="Who are you? What do you make?"
                    hint={aboutLeft > 0 ? `${aboutLeft} more words to unlock` : "Looks good ✅"}
                  />

                  <TextArea
                    label={`Why you need funding (required, min ${MIN_WORDS} words)`}
                    value={profile.fundingReason}
                    onChange={(e) => setProfile((p) => ({ ...p, fundingReason: e.target.value }))}
                    placeholder="What are supporters enabling for you?"
                    hint={reasonLeft > 0 ? `${reasonLeft} more words to unlock` : "Looks good ✅"}
                  />

                  <button
                    onClick={saveProfile}
                    disabled={uploading.profile || !profileComplete}
                    className={[
                      "w-full px-6 py-3 rounded-full transition",
                      profileComplete
                        ? "bg-black text-white hover:shadow-lg hover:-translate-y-[1px] active:scale-[0.99]"
                        : "bg-white/50 border border-black/10 text-black/40 cursor-not-allowed",
                      uploading.profile ? "opacity-60 cursor-not-allowed" : "",
                    ].join(" ")}
                    type="button"
                    title={!profileComplete ? "Complete required fields to enable saving" : "Save profile"}
                  >
                    Save profile 💾
                  </button>

                  {!profileComplete && (
                    <p className="text-sm text-black/60">
                      Tip: Fill Name + About + Funding ({MIN_WORDS}+ words) to unlock posts ✨
                    </p>
                  )}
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
                      hint="Pick image, it will upload instantly ✅"
                      loading={uploadingPostImage}
                      onChange={handlePostImagePick}
                      gifSrc="/picture.gif"
                      value={newPost.image}
                    />

                    <Input
                      label="Title (required)"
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
                      Publish post 🚀
                    </button>
                  </div>
                </div>

                <div>
                  <p className="text-xl font-semibold">Your posts ✨</p>
                  <p className="text-sm text-black/60 mt-1">This will show on your public page too.</p>

                  <div className="mt-6 grid sm:grid-cols-2 gap-5">
                    {posts.map((p) => (
                      <button
                        key={p._id}
                        type="button"
                        onClick={() => setSelectedPost(p)}
                        className="group text-left rounded-3xl overflow-hidden border border-black/10 bg-white/65 backdrop-blur-md shadow-xl hover:-translate-y-1 transition"
                        title="Open post"
                      >
                        <div className="relative w-full aspect-[4/3] overflow-hidden">
                          <img
                            src={p.image}
                            alt={p.title || "post"}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
                          />
                          <div className="absolute inset-0 opacity-0 group-hover:opacity-70 transition-opacity duration-300 bg-gradient-to-tr from-white/70 via-white/25 to-transparent" />

                          <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation()
                                openEdit(p)
                              }}
                              className="text-xs rounded-full px-3 py-1 bg-white/80 border border-black/10 hover:bg-white"
                              title="Edit"
                            >
                              Edit ✏️
                            </button>

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation()
                                setConfirmDeleteId(p._id)
                              }}
                              disabled={deleteLoadingId === p._id}
                              className={[
                                "text-xs rounded-full px-3 py-1 border border-black/10",
                                deleteLoadingId === p._id
                                  ? "bg-white/50 text-black/40 cursor-not-allowed"
                                  : "bg-black text-white hover:shadow-md",
                              ].join(" ")}
                              title="Delete"
                            >
                              {deleteLoadingId === p._id ? "Deleting…" : "Delete 🗑️"}
                            </button>
                          </div>
                        </div>

                        <div className="p-4">
                          <p className="font-semibold">{p.title || "Untitled"}</p>
                          {p.caption ? <p className="text-sm text-black/70 mt-1 line-clamp-3">{p.caption}</p> : null}
                          {p.link ? (
                            <a
                              href={p.link}
                              target="_blank"
                              rel="noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="text-sm mt-3 inline-block underline text-black/70 hover:text-black"
                            >
                              Open link →
                            </a>
                          ) : null}
                        </div>
                      </button>
                    ))}

                    {posts.length === 0 && (
                      <div className="rounded-3xl border border-black/10 bg-white/50 p-6 text-black/70">
                        No posts yet. Add your first one on the left ✨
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

      {/* TOAST */}
      {toast && (
        <div
          key={toast.id}
          className={[
            "fixed top-5 right-5 z-[9999]",
            "transition-all duration-300 ease-out",
            toast.leaving ? "opacity-0 translate-y-2 scale-[0.98]" : "opacity-100 translate-y-0 scale-100",
          ].join(" ")}
        >
          <div className="rounded-3xl border border-black/10 bg-white/70 backdrop-blur-xl shadow-2xl px-5 py-4 min-w-[280px]">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 h-10 w-10 rounded-2xl bg-white/80 border border-black/10 flex items-center justify-center overflow-hidden">
                {toast.icon ? (
                  <img src={toast.icon} alt="toast icon" className="h-8 w-8 object-contain" />
                ) : (
                  <div
                    className={[
                      "h-9 w-9 rounded-2xl grid place-items-center text-sm font-semibold",
                      toast.variant === "success"
                        ? "bg-emerald-500/15 text-emerald-700"
                        : toast.variant === "error"
                          ? "bg-rose-500/15 text-rose-700"
                          : "bg-black/10 text-black/70",
                    ].join(" ")}
                  >
                    {toast.variant === "success" ? "✅" : toast.variant === "error" ? "⚠️" : "ℹ️"}
                  </div>
                )}
              </div>

              <div className="flex-1">
                <div className="font-semibold text-black">{toast.message}</div>
                {toast.subtext ? <div className="text-xs text-black/60 mt-1">{toast.subtext}</div> : null}
              </div>

              <button
                type="button"
                onClick={() => {
                  const id = toast.id
                  setToast((t) => (t?.id === id ? { ...t, leaving: true } : t))
                  window.setTimeout(() => {
                    setToast((t) => (t?.id === id ? null : t))
                  }, 260)
                }}
                className="ml-1 text-black/40 hover:text-black/70 transition"
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <div className="mt-3 h-[3px] w-full overflow-hidden rounded-full bg-black/10">
              <div className="h-full w-full origin-left animate-[toastBar_2.4s_linear] bg-black/40" />
            </div>
          </div>

          <style jsx>{`
            @keyframes toastBar {
              from {
                transform: scaleX(1);
              }
              to {
                transform: scaleX(0);
              }
            }
          `}</style>
        </div>
      )}

      {/* BEAUTIFIED DELETE CONFIRM MODAL */}
      {confirmDeleteId && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setConfirmDeleteId("")} />
          <div className="relative w-full max-w-md rounded-3xl border border-black/10 bg-white/85 backdrop-blur-md shadow-2xl overflow-hidden">
            <div className="p-5 border-b border-black/10 flex items-center gap-3">
              <div className="h-12 w-12 rounded-2xl bg-white/80 border border-black/10 grid place-items-center overflow-hidden">
                <img src="/error.gif" alt="warn" className="h-9 w-9 object-contain" />
              </div>
              <div>
                <p className="font-semibold text-black">Delete this post?</p>
                <p className="text-sm text-black/60">This action can’t be undone.</p>
              </div>
            </div>

            <div className="p-5 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDeleteId("")}
                className="px-5 py-2 rounded-full bg-white/70 border border-black/10 hover:bg-white"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() => deletePost(confirmDeleteId)}
                disabled={deleteLoadingId === confirmDeleteId}
                className={[
                  "px-6 py-2 rounded-full text-white",
                  deleteLoadingId === confirmDeleteId ? "bg-black/60 cursor-not-allowed" : "bg-black hover:shadow-lg active:scale-[0.99]",
                ].join(" ")}
              >
                {deleteLoadingId === confirmDeleteId ? "Deleting…" : "Yes, delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT MODAL */}
      {editOpen && (
        <div className="fixed inset-0 z-[70] flex items-start justify-center p-4 overflow-y-auto">
          <div className="fixed inset-0 bg-black/50" onClick={closeEdit} />

          <div
            tabIndex={-1}
            className="relative w-full max-w-xl my-10 border border-black/10 bg-white/90 backdrop-blur-md shadow-2xl overflow-hidden max-h-[85vh] overflow-y-auto select-text"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 flex items-center justify-between border-b border-black/10">
              <div>
                <p className="font-semibold text-black">Edit post</p>
                <p className="text-sm text-black/60">Update title, caption, and link.</p>
              </div>

              <button
                type="button"
                onClick={closeEdit}
                className="px-4 py-2 rounded-full bg-white/70 border border-black/10 hover:bg-white"
              >
                Close
              </button>
            </div>

            <div className="p-6 space-y-4">
              {editPost?.image ? (
                <div className="overflow-hidden border border-black/10 bg-white/70">
                  <img
                    src={editPost.image}
                    alt="edit preview"
                    className="w-full max-h-[300px] object-contain bg-black/5"
                  />
                </div>
              ) : null}

              <Input
                label="Title"
                autoFocus
                value={editPost?.title || ""}
                onChange={(e) => setEditPost((p) => ({ ...p, title: e.target.value }))}
                placeholder="Project title"
              />

              <TextArea
                label="Caption"
                value={editPost?.caption || ""}
                onChange={(e) => setEditPost((p) => ({ ...p, caption: e.target.value }))}
                placeholder="Describe your project…"
              />

              <Input
                label="Link (optional)"
                value={editPost?.link || ""}
                onChange={(e) => setEditPost((p) => ({ ...p, link: e.target.value }))}
                placeholder="https://github.com/..."
              />

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeEdit}
                  className="px-5 py-2 rounded-full bg-white/70 border border-black/10 hover:bg-white"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={saveEdit}
                  disabled={editSaving}
                  className={[
                    "px-6 py-2 rounded-full bg-black text-white hover:shadow-lg active:scale-[0.99]",
                    editSaving ? "opacity-70 cursor-not-allowed" : "",
                  ].join(" ")}
                >
                  {editSaving ? "Saving…" : "Save changes ✅"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CROPPER MODAL */}
      {cropOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={closeCropper} />

          <div className="relative w-full max-w-2xl rounded-3xl border border-black/10 bg-white/85 backdrop-blur-md shadow-2xl overflow-hidden">
            <div className="p-5 flex items-center justify-between border-b border-black/10">
              <div>
                <p className="font-semibold text-black">Adjust your image ✨</p>
                <p className="text-sm text-black/60">Drag to move, zoom to fit.</p>
              </div>

              <button
                type="button"
                onClick={closeCropper}
                className="px-4 py-2 rounded-full bg-white/70 border border-black/10 hover:bg-white"
              >
                Close
              </button>
            </div>

            <div className="relative w-full h-[420px] bg-black">
              <Cropper
                image={cropSrc}
                crop={crop}
                zoom={zoom}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={(area, areaPixels) => setCroppedAreaPixels(areaPixels)}
                aspect={cropTarget === "profile" ? 1 : 4 / 3}
                cropShape={cropTarget === "profile" ? "round" : "rect"}
                showGrid={cropTarget !== "profile"}
              />
            </div>

            <div className="p-5 flex flex-col gap-4">
              <div className="flex items-center gap-4">
                <p className="text-sm font-medium text-black/70 w-14">Zoom</p>
                <input
                  type="range"
                  min={1}
                  max={3}
                  step={0.01}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="w-full"
                />
              </div>

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={closeCropper}
                  className="px-5 py-2 rounded-full bg-white/70 border border-black/10 hover:bg-white"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={applyCropAndUpload}
                  className="px-6 py-2 rounded-full bg-black text-white hover:shadow-lg active:scale-[0.99]"
                >
                  Done ✅
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
