"use client"
import React, { useEffect, useRef, useState } from "react"

async function safeJson(res) {
  const text = await res.text().catch(() => "")
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

export default function LiveFeedCard({
  title = "Creator feed",
  subtitle = "Updates, posts",
  type = "creator", // creator | supporter | blog
}) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const timerRef = useRef(null)

  async function load() {
    setLoading(true)
    const res = await fetch(`/api/activity/feed?type=${type}&limit=8`, { cache: "no-store" }).catch(
      () => null
    )
    const data = res ? await safeJson(res) : null
    setItems(data?.ok ? data.items || [] : [])
    setLoading(false)
  }

  useEffect(() => {
    load()
    timerRef.current = setInterval(load, 5000) // refresh every 5s
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type])

  return (
    <div className="rounded-[26px] border border-black/10 bg-white/55 backdrop-blur-md shadow-xl overflow-hidden">
      <div className="p-5 flex items-start justify-between">
        <div>
          <p className="text-sm font-semibold text-black">{title}</p>
          <p className="text-xs text-black/55 mt-0.5">{subtitle}</p>
        </div>

        <div className="flex gap-1.5 mt-1">
          <span className="w-2 h-2 rounded-full bg-black/15" />
          <span className="w-2 h-2 rounded-full bg-black/15" />
          <span className="w-2 h-2 rounded-full bg-black/15" />
        </div>
      </div>

      {/* Fixed-height list so it NEVER changes page width/height */}
      <div className="px-5 pb-5">
        <div className="rounded-2xl border border-black/10 bg-white/60">
          <div className="max-h-[240px] overflow-y-auto p-3 space-y-2">
            {loading ? (
              <div className="text-sm text-black/60 px-2 py-3">Loading…</div>
            ) : items.length === 0 ? (
              <div className="text-sm text-black/60 px-2 py-3">No activity yet.</div>
            ) : (
              items.map((it, idx) => (
                <div
                  key={`${it.kind}-${it.createdAt}-${idx}`}
                  className="rounded-xl border border-black/10 bg-white/70 px-3 py-2"
                >
                  <p className="text-sm text-black/80 truncate">{it.text}</p>
                </div>
              ))
            )}
          </div>
        </div>

        <p className="mt-3 text-[11px] text-black/40">No ads. No gatekeepers.</p>
      </div>
    </div>
  )
}
