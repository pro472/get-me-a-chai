"use client"

import React, { useEffect } from "react"

export default function PostModal({ open, post, onClose }) {
  useEffect(() => {
    if (!open) return

    const onKey = (e) => {
      if (e.key === "Escape") onClose?.()
    }
    document.addEventListener("keydown", onKey)

    // lock background scroll
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"

    return () => {
      document.removeEventListener("keydown", onKey)
      document.body.style.overflow = prev
    }
  }, [open, onClose])

  if (!open || !post) return null

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      aria-modal="true"
      role="dialog"
    >
      {/* Backdrop */}
      <button
        className="absolute inset-0 bg-black/60"
        onClick={onClose}
        aria-label="Close post"
        type="button"
      />

      {/* Modal */}
      <div className="relative w-full max-w-5xl overflow-hidden rounded-3xl border border-white/15 bg-white/80 backdrop-blur-xl shadow-2xl">
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute right-3 top-3 z-10 rounded-full bg-white/80 px-3 py-2 text-sm font-semibold text-black/80 border border-black/10 hover:bg-white"
          type="button"
        >
          ✕
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Left: Image */}
          <div className="bg-black/5">
            <div className="relative w-full aspect-square md:aspect-auto md:h-[520px]">
              <img
                src={post.image}
                alt={post.title || "post"}
                className="w-full h-full object-contain bg-black/5"
              />
            </div>
          </div>

          {/* Right: Title + Caption (no comments) */}
          <div className="p-6 md:p-7">
            <p className="text-xs font-semibold text-black/50">
              @{post.creatorUsername || "creator"}
            </p>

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

            {/* Optional: tiny meta row */}
            <div className="mt-6 pt-5 border-t border-black/10 text-xs text-black/45">
              Tip: press <span className="font-semibold">Esc</span> to close
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
