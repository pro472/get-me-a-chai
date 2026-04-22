"use client"
import React, { useEffect, useRef, useState, useCallback } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import Cropper from "react-easy-crop"
import confetti from "canvas-confetti"

/* =========================
   Helpers: crop image to blob
========================= */
function createImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.addEventListener("load", () => resolve(img))
    img.addEventListener("error", (e) => reject(e))
    img.crossOrigin = "anonymous"
    img.src = url
  })
}

async function getCroppedBlob(imageSrc, pixelCrop, mime = "image/jpeg", quality = 0.92) {
  const image = await createImage(imageSrc)
  const canvas = document.createElement("canvas")
  const ctx = canvas.getContext("2d")

  canvas.width = pixelCrop.width
  canvas.height = pixelCrop.height

  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    pixelCrop.width,
    pixelCrop.height
  )

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) return reject(new Error("Canvas is empty"))
        resolve(blob)
      },
      mime,
      quality
    )
  })
}

/* =========================
   Crop Modal
========================= */
function CropModal({ open, imageUrl, onClose, onConfirm, title = "Crop your photo" }) {
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null)

  useEffect(() => {
    if (!open) return
    setCrop({ x: 0, y: 0 })
    setZoom(1)
    setCroppedAreaPixels(null)
  }, [open, imageUrl])

  const onCropComplete = useCallback((_, croppedPixels) => {
    setCroppedAreaPixels(croppedPixels)
  }, [])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative w-full max-w-xl rounded-3xl bg-white shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-black/10">
          <p className="text-lg font-semibold">{title}</p>
          <p className="text-sm text-black/60 mt-1">Drag to position. Zoom to adjust.</p>
        </div>

        <div className="relative w-full h-[380px] bg-black">
          <Cropper
            image={imageUrl}
            crop={crop}
            zoom={zoom}
            aspect={1}
            cropShape="round"
            showGrid={false}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={onCropComplete}
          />
        </div>

        <div className="px-6 py-5 space-y-4">
          <div>
            <p className="text-sm font-medium text-black/70">Zoom</p>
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
              onClick={onClose}
              className="px-5 py-2 rounded-full border border-black/15 bg-white hover:bg-black/5 transition"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => onConfirm(croppedAreaPixels)}
              disabled={!croppedAreaPixels}
              className="px-6 py-2 rounded-full bg-black text-white hover:shadow-lg transition disabled:opacity-60"
            >
              Use photo
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

/* =========================
   Tiny Toast (Top Right)
========================= */
function Toast({ toast, onClose }) {
  if (!toast) return null

  return (
    <div className="fixed top-6 right-6 z-[99999]">
      <div className="w-[340px] max-w-[92vw] rounded-2xl border border-black/10 bg-white/80 backdrop-blur-md shadow-2xl overflow-hidden">
        <div className="flex items-start gap-3 p-4">
          <div className="h-10 w-10 rounded-xl bg-white/70 border border-black/10 grid place-items-center overflow-hidden shrink-0">
            {toast.icon ? (
              <img src={toast.icon} alt="" className="h-7 w-7 object-contain" draggable={false} />
            ) : null}
          </div>

          <div className="min-w-0">
            <p className="text-sm font-semibold text-black">{toast.title || "Notice"}</p>
            <p className="text-xs text-black/60 mt-0.5">{toast.message}</p>
          </div>

          <button
            onClick={onClose}
            className="ml-auto -mt-1 text-black/50 hover:text-black/80 transition"
            type="button"
            aria-label="Close"
          >
            ✕
          </button>
        </div>
      </div>
    </div>
  )
}

/* =========================
   Confetti burst (dual side)
========================= */
function fireBigConfetti() {
  const base = {
    particleCount: 80,
    spread: 70,
    startVelocity: 55,
    ticks: 220,
    gravity: 1.05,
    scalar: 1.15,
    zIndex: 99999,
  }

  confetti({ ...base, origin: { x: 0.12, y: 0.65 }, angle: 25 })
  confetti({ ...base, origin: { x: 0.88, y: 0.65 }, angle: 155 })

  // little extra pop
  setTimeout(() => {
    confetti({ ...base, particleCount: 55, origin: { x: 0.2, y: 0.25 }, angle: 45 })
    confetti({ ...base, particleCount: 55, origin: { x: 0.8, y: 0.25 }, angle: 135 })
  }, 140)
}

export default function SupporterProfilePage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const fileRef = useRef(null)

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [form, setForm] = useState({ name: "", image: "", bio: "" })
  const [uploading, setUploading] = useState(false)

  // toast
  const [toast, setToast] = useState(null)
  const toastTimerRef = useRef(null)

  const showToast = (t, ms = 2600) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    setToast(t)
    toastTimerRef.current = setTimeout(() => setToast(null), ms)
  }

  // crop state
  const [cropOpen, setCropOpen] = useState(false)
  const [localPreviewUrl, setLocalPreviewUrl] = useState("")
  const [pickedFileType, setPickedFileType] = useState("image/jpeg")

  useEffect(() => {
    if (status === "loading") return
    if (!session) router.push("/login")
    if (session?.user?.role && session.user.role !== "supporter") router.push("/")
  }, [session, status, router])

  useEffect(() => {
    const run = async () => {
      try {
        setLoading(true)
        setError("")

        const res = await fetch("/api/supporter/profile")
        const text = await res.text()
        const data = text ? JSON.parse(text) : null

        if (!res.ok || !data?.ok) {
          throw new Error(data?.error || "Failed to load supporter profile")
        }

        const doc = data?.profile

        if (doc?.name || doc?.bio || doc?.image) {
          setForm({
            name: doc?.name || "",
            image: doc?.image || "",
            bio: doc?.bio || "",
          })
        } else {
          setForm((f) => ({
            ...f,
            name: session?.user?.name || f.name,
            image: "",
            bio: f.bio || "",
          }))
        }
      } catch (e) {
        setError(e?.message || "Failed to load supporter profile")
      } finally {
        setLoading(false)
      }
    }

    if (session?.user?.role === "supporter") run()
  }, [session])

  const onPickImage = () => fileRef.current?.click()

  const onFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    const allowedTypes = ["image/png", "image/jpeg", "image/webp", "image/gif"]
    if (!allowedTypes.includes(file.type)) {
      setError("Only PNG, JPG, WEBP, GIF allowed")
      showToast({
        icon: "/error.gif",
        title: "Invalid file",
        message: "Only PNG, JPG, WEBP, GIF allowed.",
      })
      e.target.value = ""
      return
    }

    setError("")
    const objUrl = URL.createObjectURL(file)
    setLocalPreviewUrl(objUrl)

    const exportMime =
      file.type === "image/png" || file.type === "image/webp" ? file.type : "image/jpeg"
    setPickedFileType(exportMime)

    setCropOpen(true)
    e.target.value = ""
  }

  const uploadCropped = async (croppedAreaPixels) => {
    setUploading(true)
    setError("")
    try {
      const blob = await getCroppedBlob(localPreviewUrl, croppedAreaPixels, pickedFileType)

      const ext = pickedFileType.includes("png")
        ? "png"
        : pickedFileType.includes("webp")
          ? "webp"
          : "jpg"

      const croppedFile = new File([blob], `supporter-${Date.now()}.${ext}`, {
        type: pickedFileType,
      })

      const fd = new FormData()
      fd.append("file", croppedFile)

      const res = await fetch("/api/upload", { method: "POST", body: fd })
      const text = await res.text()
      const data = text ? JSON.parse(text) : null

      if (!res.ok || !data?.ok) throw new Error(data?.error || "Upload failed")

      setForm((f) => ({ ...f, image: data.url }))
      setCropOpen(false)

      showToast({
        icon: "/portrait.gif",
        title: "Photo added",
        message: "Profile picture uploaded successfully.",
      })

      if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl)
      setLocalPreviewUrl("")
    } catch (e2) {
      setError(e2?.message || "Upload failed")
      showToast({
        icon: "/error.gif",
        title: "Upload failed",
        message: e2?.message || "Could not upload image.",
      })
    } finally {
      setUploading(false)
    }
  }

  const closeCrop = () => {
    setCropOpen(false)
    if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl)
    setLocalPreviewUrl("")
  }

  const validate = () => {
    const nameOk = (form.name || "").trim().length >= 2
    const imageOk = !!form.image

    if (!imageOk && !nameOk) {
      showToast({
        icon: "/error.gif",
        title: "Missing details",
        message: "Please add your name and profile photo.",
      })
      return false
    }

    if (!imageOk) {
      showToast({
        icon: "/profile.gif",
        title: "Add a photo",
        message: "Please upload a profile picture.",
      })
      return false
    }

    if (!nameOk) {
      showToast({
        icon: "/error.gif",
        title: "Name required",
        message: "Please enter your name to continue.",
      })
      return false
    }

    return true
  }

  const onSave = async () => {
    setError("")
    if (!validate()) return

    setSaving(true)
    try {
      const res = await fetch("/api/supporter/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })

      const text = await res.text()
      const data = text ? JSON.parse(text) : null

      if (!res.ok || !data?.ok) throw new Error(data?.error || "Save failed")

      // ✅ success toast + confetti
      showToast({
        icon: "/heartbeat.gif", // change if you want another gif
        title: "Profile saved",
        message: "You’re ready to support creators ☕",
      })

      fireBigConfetti()

      // small delay so user can see it
      setTimeout(() => {
        router.replace("/")
      }, 650)
    } catch (e) {
      setError(e?.message || "Something went wrong")
      showToast({
        icon: "/error.gif",
        title: "Save failed",
        message: e?.message || "Could not save profile.",
      })
      setSaving(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#eaf2ff] text-black">
      <Toast toast={toast} onClose={() => setToast(null)} />

      <div className="container mx-auto px-6 py-12 flex justify-center">
        <div className="w-full max-w-2xl rounded-[34px] border border-black/10 bg-white/35 backdrop-blur-md shadow-2xl overflow-hidden p-8 md:p-10">
          <h1 className="text-3xl md:text-4xl font-semibold tracking-tight">Supporter Profile</h1>
          <p className="text-black/60 mt-2">Your tiny identity card for the creator universe ✨</p>

          {loading ? (
            <p className="mt-8 text-black/70">Loading…</p>
          ) : (
            <>
              {error ? (
                <div className="mt-6 rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-red-700">
                  {error}
                </div>
              ) : null}

              <div className="mt-8 space-y-5">
                <div className="flex items-center gap-4">
                  <div className="h-20 w-20 rounded-2xl border border-black/10 bg-white/70 overflow-hidden flex items-center justify-center">
                    {form.image ? (
                      <img src={form.image} alt="profile" className="h-full w-full object-cover" />
                    ) : (
                      <img src="/add.gif" alt="add" className="h-10 w-10 opacity-80" />
                    )}
                  </div>

                  <div className="space-y-1">
                    <p className="text-sm font-medium text-black/70">Profile photo</p>
                    <button
                      type="button"
                      onClick={onPickImage}
                      disabled={uploading}
                      className="px-4 py-2 rounded-full bg-black text-white text-sm hover:shadow-lg transition disabled:opacity-60"
                    >
                      {uploading ? "Uploading…" : "Choose from gallery"}
                    </button>

                    <input
                      ref={fileRef}
                      type="file"
                      accept="image/*"
                      onChange={onFileChange}
                      className="hidden"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-sm font-medium text-black/70">Name</p>
                  <input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full rounded-2xl bg-white/70 border border-black/10 px-4 py-3 outline-none focus:ring-2 focus:ring-black/20"
                    placeholder="Your name"
                  />
                </div>

                <div className="space-y-2">
                  <p className="text-sm font-medium text-black/70">Bio (optional)</p>
                  <textarea
                    value={form.bio}
                    onChange={(e) => setForm({ ...form, bio: e.target.value })}
                    className="w-full min-h-[120px] rounded-2xl bg-white/70 border border-black/10 px-4 py-3 outline-none focus:ring-2 focus:ring-black/20"
                    placeholder="A line about you…"
                  />
                </div>

                <button
                  type="button"
                  onClick={onSave}
                  disabled={saving || uploading}
                  className={[
                    "mt-2 w-full px-6 py-3 rounded-full bg-black text-white transition",
                    saving || uploading ? "opacity-60 cursor-not-allowed" : "hover:shadow-lg",
                  ].join(" ")}
                >
                  {saving ? "Saving…" : "Save profile"}
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      <CropModal
        open={cropOpen}
        imageUrl={localPreviewUrl}
        onClose={closeCrop}
        onConfirm={uploadCropped}
        title="Crop your profile photo"
      />
    </main>
  )
}