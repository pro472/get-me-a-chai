"use client"
import React, { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useSession, signIn } from "next-auth/react"
import confetti from "canvas-confetti"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts"

/* =========================
   Post Modal (no comments)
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
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <button type="button" className="absolute inset-0 bg-black/60" onClick={onClose} aria-label="Close post" />

      <div className="relative w-full max-w-5xl overflow-hidden rounded-[32px] border border-white/15 bg-white/80 backdrop-blur-xl shadow-2xl">
        <button
          onClick={onClose}
          className="absolute right-3 top-3 z-10 rounded-full bg-white/85 px-3 py-2 text-sm font-semibold text-black/80 border border-black/10 hover:bg-white"
          type="button"
        >
          ✕
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          <div className="bg-black/5">
            <div className="relative w-full aspect-square md:aspect-auto md:h-[560px]">
              <img src={post.image} alt={post.title || "post"} className="w-full h-full object-contain bg-black/5" />
            </div>
          </div>

          <div className="p-6 md:p-7">
            <p className="text-xs font-semibold text-black/50">@{post.creatorUsername || "creator"}</p>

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

function Pill({ active, children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "px-5 py-2 rounded-full text-sm font-medium transition",
        active ? "bg-black text-white shadow-lg" : "bg-white/60 border border-black/10 hover:bg-white/80",
      ].join(" ")}
    >
      {children}
    </button>
  )
}

function toCSV(rows) {
  const header = Object.keys(rows?.[0] || {}).join(",")
  const lines = (rows || []).map((r) =>
    Object.values(r)
      .map((v) => `"${String(v ?? "").replaceAll('"', '""')}"`)
      .join(",")
  )
  return [header, ...lines].join("\n")
}

function downloadCSV(filename, rows) {
  const csv = toCSV(rows)
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

function formatDate(d) {
  const dt = new Date(d)
  if (Number.isNaN(dt.getTime())) return ""
  return dt.toISOString().slice(0, 10)
}

function groupPayments(payments, mode, fromDate, toDate) {
  const start = fromDate ? new Date(`${fromDate}T00:00:00`) : null
  const end = toDate ? new Date(`${toDate}T23:59:59.999`) : null

  const items = (payments || []).filter((p) => {
    const dt = new Date(p.createdAt)
    if (Number.isNaN(dt.getTime())) return false

    if (start && dt < start) return false
    if (end && dt > end) return false

    return true
  })

  const map = new Map()
  const add = (key, amount) => {
    map.set(key, (map.get(key) || 0) + (Number(amount) || 0))
  }

  for (const p of items) {
    const dt = new Date(p.createdAt)

    if (mode === "monthly") {
      const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}`
      add(key, p.amount)
    } else if (mode === "weekly") {
      const oneJan = new Date(dt.getFullYear(), 0, 1)
      const days = Math.floor((dt - oneJan) / (24 * 60 * 60 * 1000))
      const week = Math.ceil((days + oneJan.getDay() + 1) / 7)
      const key = `${dt.getFullYear()}-W${String(week).padStart(2, "0")}`
      add(key, p.amount)
    } else {
      const key = dt.toISOString().slice(0, 10)
      add(key, p.amount)
    }
  }

  return Array.from(map.entries())
    .sort((a, b) => (a[0] > b[0] ? 1 : -1))
    .map(([label, amount]) => ({ label, amount }))
}

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (typeof window === "undefined") return resolve(false)
    if (window.Razorpay) return resolve(true)

    const existing = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]')
    if (existing) {
      existing.addEventListener("load", () => resolve(true))
      existing.addEventListener("error", () => resolve(false))
      return
    }

    const script = document.createElement("script")
    script.src = "https://checkout.razorpay.com/v1/checkout.js"
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })
}

export default function CreatorPublicPage({ username }) {
  const { data: session, status } = useSession()

  const viewerRole = session?.user?.role || "guest"
  const isOwner = session?.user?.username === username && viewerRole === "creator"
  const isSupporter = viewerRole === "supporter"
  const isLoggedIn = status === "authenticated"

  const [tab, setTab] = useState("posts")
  const [profile, setProfile] = useState(null)
  const [posts, setPosts] = useState([])
  const [selectedPost, setSelectedPost] = useState(null)

  // owner-only
  const [payments, setPayments] = useState([])

  // public supporters (top 10)
  const [topSupporters, setTopSupporters] = useState([])
  const [supportStats, setSupportStats] = useState({ total: 0, count: 0 })

  // supporter pay form
  const [supporterProfile, setSupporterProfile] = useState(null)
  const [payAmount, setPayAmount] = useState("")
  const [payMessage, setPayMessage] = useState("")
  const [payLoading, setPayLoading] = useState(false)

  // Payment Success modal state
  const [showPaySuccess, setShowPaySuccess] = useState(false)
  const [paySuccessData, setPaySuccessData] = useState({ amount: 0, message: "" })

  // analytics (owner only)
  const [chartMode, setChartMode] = useState("monthly")
  const [fromDate, setFromDate] = useState("")
  const [toDate, setToDate] = useState("")

  const tabs = useMemo(() => {
    if (isOwner) return ["posts", "earnings", "analytics"]
    return ["posts", "support"]
  }, [isOwner])

  useEffect(() => {
    if (!tabs.includes(tab)) setTab("posts")
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tabs.join("|")])

  const fetchTopSupporters = async () => {
    const res = await fetch(`/api/creator/top-supporters?username=${encodeURIComponent(username)}`)
    const data = await res.json()
    setTopSupporters(data?.top || [])
    setSupportStats({ total: data?.total || 0, count: data?.count || 0 })
  }

  const fetchOwnerPayments = async () => {
    const payRes = await fetch(`/api/creator/payments?username=${encodeURIComponent(username)}`)
    const payData = await payRes.json()
    setPayments(payData?.payments || [])
  }

  useEffect(() => {
    const run = async () => {
      const pRes = await fetch(`/api/creator/profile?username=${encodeURIComponent(username)}`)
      const pData = await pRes.json()
      setProfile(pData)

      const postRes = await fetch(`/api/creator/posts?username=${encodeURIComponent(username)}`)
      const postData = await postRes.json()
      setPosts(postData?.posts || [])

      if (isOwner) {
        await fetchOwnerPayments()
      } else {
        await fetchTopSupporters()
      }

      if (isSupporter) {
        const sRes = await fetch("/api/supporter/profile")
        const sData = await sRes.json()
        setSupporterProfile(sData)
      }
    }

    run()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [username, isOwner, isSupporter])

  const totalRaisedOwner = useMemo(() => {
    return (payments || []).reduce((a, b) => a + (Number(b.amount) || 0), 0)
  }, [payments])

  const chartData = useMemo(() => {
    return groupPayments(payments, chartMode, fromDate, toDate)
  }, [payments, chartMode, fromDate, toDate])

  const fireDualConfetti = () => {
    const base = {
      particleCount: 90,
      spread: 70,
      startVelocity: 40,
      scalar: 1.05,
      ticks: 220,
      zIndex: 9999,
    }

    confetti({ ...base, origin: { x: 0.08, y: 0.62 }, angle: 60 })
    confetti({ ...base, origin: { x: 0.92, y: 0.62 }, angle: 120 })

    setTimeout(() => {
      confetti({
        particleCount: 40,
        spread: 55,
        startVelocity: 28,
        scalar: 0.95,
        ticks: 160,
        origin: { x: 0.5, y: 0.15 },
        zIndex: 9999,
      })
    }, 180)
  }

  const onPay = async () => {
    if (!isSupporter) return

    const amt = Number(payAmount)
    if (!amt || amt <= 0) {
      alert("Enter a valid amount")
      return
    }

    setPayLoading(true)
    try {
      const ok = await loadRazorpayScript()
      if (!ok) throw new Error("Failed to load Razorpay")

      const orderRes = await fetch("/api/razorpay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: amt,
          to_username: username,
          message: payMessage,
        }),
      })
      const orderData = await orderRes.json()
      if (!orderRes.ok || !orderData?.success) {
        throw new Error(orderData?.message || "Failed to create order")
      }

      const options = {
        key: orderData.key,
        amount: orderData.amount,
        currency: orderData.currency,
        name: profile?.name || username,
        description: "Support this creator",
        order_id: orderData.orderId,
        prefill: {
          name: supporterProfile?.name || session?.user?.name || "",
          email: session?.user?.email || "",
        },
        notes: { to_user: username },

        handler: async function (response) {
          const vRes = await fetch("/api/razorpay/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(response),
          })
          const vData = await vRes.json()
          if (!vRes.ok || !vData?.success) {
            alert(vData?.message || "Payment verification failed")
            return
          }

          setPaySuccessData({ amount: amt, message: payMessage })
          setShowPaySuccess(true)
          fireDualConfetti()

          setPayAmount("")
          setPayMessage("")
          await fetchTopSupporters()
        },
      }

      const rzp = new window.Razorpay(options)
      rzp.on("payment.failed", function (resp) {
        alert(resp?.error?.description || "Payment failed")
      })
      rzp.open()
    } catch (e) {
      alert(e?.message || "Something went wrong")
    } finally {
      setPayLoading(false)
    }
  }

  // export rows for csv
  const csvRows = useMemo(() => {
    return (payments || []).map((p) => ({
      date: formatDate(p.createdAt),
      amount: Number(p.amount) || 0,
      supporterName: p.name || "",
      message: p.message || "",
      paymentId: p.razorpay_payment_id || p.paymentId || "",
    }))
  }, [payments])

  return (
    <main className="min-h-screen bg-[#eaf2ff] text-black">
      {/* Post modal */}
      <PostModal open={!!selectedPost} post={selectedPost} onClose={() => setSelectedPost(null)} />

      {/* Payment success modal */}
      {showPaySuccess && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center px-4">
          <button
            type="button"
            className="absolute inset-0 bg-black/30 backdrop-blur-[2px]"
            onClick={() => setShowPaySuccess(false)}
            aria-label="Close payment success"
          />

          <div className="pointer-events-none absolute inset-0">
            <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-blue-500/25 blur-3xl" />
            <div className="absolute -bottom-28 -left-28 w-80 h-80 rounded-full bg-indigo-500/25 blur-3xl" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.55),rgba(255,255,255,0)_45%)]" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgba(255,255,255,0.35),rgba(255,255,255,0)_50%)]" />
          </div>

          <div className="relative w-full max-w-2xl overflow-hidden rounded-[34px] border border-black/10 bg-white/35 backdrop-blur-md shadow-2xl animate-[pop_220ms_ease-out]">
            <div className="p-8 md:p-10">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold tracking-wider text-black/60">PAYMENT STATUS</p>

                  <div className="mt-1 flex items-center gap-3">
                    <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-black leading-tight flex items-center gap-2">
                      Payment Successful
                      <img src="/confetti.gif" alt="Success" className="h-12 w-12 object-contain" />
                    </h2>
                  </div>
                </div>

                <button
                  onClick={() => setShowPaySuccess(false)}
                  className="rounded-full px-4 py-2 text-sm bg-white/60 border border-black/10 text-black/80 hover:bg-white/80 active:scale-[0.97] transition"
                  type="button"
                >
                  Close
                </button>
              </div>

              <p className="mt-4 text-black/70 text-base md:text-lg leading-relaxed">
                Thank you for supporting <span className="font-semibold">@{username}</span>. You just made someone’s day a
                little warmer ☕
              </p>

              <div className="mt-6 rounded-3xl border border-black/10 bg-white/55 backdrop-blur-md p-6 shadow-xl">
                <div className="flex items-center justify-between">
                  <span className="text-black/60 text-sm md:text-base">Amount</span>
                  <span className="font-semibold text-black text-lg md:text-2xl">₹{paySuccessData?.amount || ""}</span>
                </div>

                {paySuccessData?.message ? (
                  <div className="mt-4">
                    <p className="text-black/60 text-sm md:text-base">Message</p>
                    <p className="mt-1 italic text-black/80 text-sm md:text-base leading-relaxed">
                      “{paySuccessData.message}”
                    </p>
                  </div>
                ) : null}
              </div>

              <div className="mt-7 flex gap-3">
                <button
                  onClick={() => setShowPaySuccess(false)}
                  className="flex-1 rounded-full px-6 py-3.5 bg-black text-white font-medium hover:scale-[1.01] active:scale-[0.97] transition"
                  type="button"
                >
                  Back to page
                </button>

                <button
                  onClick={fireDualConfetti}
                  className="rounded-full px-6 py-3.5 bg-white/60 border border-black/10 text-black font-medium hover:bg-white/80 active:scale-[0.97] transition"
                  type="button"
                >
                  Celebrate
                </button>
              </div>

              <p className="mt-5 text-xs text-black/55">Tip: You can close this card by clicking outside too.</p>
            </div>

            <div className="h-px w-full bg-black/10" />
          </div>

          <style jsx global>{`
            @keyframes pop {
              from {
                transform: scale(0.96);
                opacity: 0;
              }
              to {
                transform: scale(1);
                opacity: 1;
              }
            }
          `}</style>
        </div>
      )}

      {/* background */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-b from-[#eaf2ff] via-[#cfe0ff] to-[#9fbfff]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.8),rgba(255,255,255,0)_45%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgba(255,255,255,0.55),rgba(255,255,255,0)_50%)]" />
      </div>

      <div className="container mx-auto px-6 py-12">
        <div className="rounded-[34px] border border-black/10 bg-white/35 backdrop-blur-md shadow-2xl overflow-hidden">
          {/* TOP */}
          <div className="p-8 md:p-10 grid lg:grid-cols-2 gap-10 items-start border-b border-black/10">
            {/* LEFT */}
            <div className="space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <p className="text-black/60 text-sm">@{username}</p>

                <div className="flex gap-2 flex-wrap">
                  <Link href="/creators">
                    <button className="px-4 py-2 rounded-full border border-black/15 bg-white/60 hover:bg-white/80 transition text-sm">
                      Explore creators
                    </button>
                  </Link>

                  {!isLoggedIn && (
                    <Link href="/login">
                      <button className="px-4 py-2 rounded-full bg-black text-white hover:shadow-lg transition text-sm">
                        Sign in
                      </button>
                    </Link>
                  )}
                </div>
              </div>

              <h1 className="text-4xl md:text-5xl font-semibold tracking-tight">{profile?.name || "Creator"}</h1>

              <div className="rounded-2xl border border-black/10 bg-white/70 p-4">
                <p className="text-sm font-semibold">About</p>
                <p className="text-sm text-black/70 mt-2 whitespace-pre-line">{profile?.about || "No bio yet."}</p>
              </div>

              <div className="rounded-2xl border border-black/10 bg-white/70 p-4">
                <p className="text-sm font-semibold">Why I need funding</p>
                <p className="text-sm text-black/70 mt-2 whitespace-pre-line">
                  {profile?.fundingReason || "No funding reason yet."}
                </p>
              </div>

              {isOwner ? (
                <div className="rounded-2xl border border-black/10 bg-white/70 p-4">
                  <p className="text-sm font-semibold">Owner stats</p>
                  <p className="text-sm text-black/70 mt-1">
                    Total raised: <span className="font-semibold">₹{totalRaisedOwner}</span>
                  </p>
                </div>
              ) : (
                <div className="rounded-2xl border border-black/10 bg-white/70 p-4">
                  <p className="text-sm font-semibold">Community support</p>
                  <p className="text-sm text-black/70 mt-1">
                    Total supported: <span className="font-semibold">₹{supportStats.total}</span>{" "}
                    <span className="text-black/50">({supportStats.count} payments)</span>
                  </p>
                </div>
              )}
            </div>

            {/* RIGHT IMAGE */}
            <div className="flex justify-center lg:justify-end">
              <div className="w-full max-w-sm rounded-[32px] overflow-hidden border border-black/10 bg-white/70 shadow-xl">
                {profile?.profilepic ? (
                  <img src={profile.profilepic} alt="profile" className="w-full h-[380px] object-cover" />
                ) : (
                  <div className="w-full h-[380px] flex items-center justify-center text-black/50">No image</div>
                )}
              </div>
            </div>
          </div>

          {/* TABS */}
          <div className="px-8 md:px-10 pt-6">
            <div className="flex gap-3 flex-wrap">
              {tabs.includes("posts") && (
                <Pill active={tab === "posts"} onClick={() => setTab("posts")}>
                  Posts
                </Pill>
              )}

              {isOwner && tabs.includes("earnings") && (
                <Pill active={tab === "earnings"} onClick={() => setTab("earnings")}>
                  Earnings
                </Pill>
              )}

              {isOwner && tabs.includes("analytics") && (
                <Pill active={tab === "analytics"} onClick={() => setTab("analytics")}>
                  Analytics
                </Pill>
              )}

              {!isOwner && tabs.includes("support") && (
                <Pill active={tab === "support"} onClick={() => setTab("support")}>
                  Support
                </Pill>
              )}
            </div>
          </div>

          {/* CONTENT */}
          <div className="p-8 md:p-10">
            {/* POSTS */}
            {tab === "posts" && (
              <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-5">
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
                    </div>
                    <div className="p-4">
                      <p className="font-semibold">{p.title || "Untitled"}</p>
                      {p.caption ? <p className="text-sm text-black/70 mt-1 line-clamp-3">{p.caption}</p> : null}
                      {p.link ? (
                        <span className="text-sm mt-3 inline-block underline text-black/70 hover:text-black">
                          Open link →
                        </span>
                      ) : null}
                    </div>
                  </button>
                ))}

                {posts.length === 0 && (
                  <div className="rounded-3xl border border-black/10 bg-white/50 p-6 text-black/70">No posts yet.</div>
                )}
              </div>
            )}

            {/* SUPPORT */}
            {tab === "support" && !isOwner && (
              <div className="grid lg:grid-cols-2 gap-6">
                {/* Left: Top supporters */}
                <div className="rounded-3xl border border-black/10 bg-white/65 backdrop-blur-md shadow-xl p-6">
                  <div className="flex items-baseline justify-between">
                    <p className="text-xl font-semibold">Top supporters</p>
                    <button
                      type="button"
                      onClick={fetchTopSupporters}
                      className="text-sm underline text-black/60 hover:text-black"
                    >
                      Refresh
                    </button>
                  </div>

                  <div className="mt-4 max-h-[420px] overflow-y-auto pr-2 space-y-3">
                    {topSupporters.map((p, idx) => (
                      <div key={`${p._id || idx}`} className="rounded-2xl border border-black/10 bg-white/70 p-4">
                        <p className="text-sm font-semibold">
                          #{idx + 1} · ₹{p.amount} <span className="text-black/50 font-normal">by</span> {p.name}
                        </p>
                        <p className="text-xs text-black/50 mt-1">{formatDate(p.createdAt)}</p>
                        {p.message ? <p className="text-sm text-black/70 mt-2">“{p.message}”</p> : null}
                      </div>
                    ))}

                    {topSupporters.length === 0 && <p className="text-black/60">No supporters yet. Be the first ✨</p>}
                  </div>
                </div>

                {/* Right: Pay */}
                <div className="rounded-3xl border border-black/10 bg-white/65 backdrop-blur-md shadow-xl p-6">
                  <p className="text-xl font-semibold">Support this creator</p>
                  <p className="text-sm text-black/60 mt-1">Payments are processed via Razorpay.</p>

                  {viewerRole === "guest" && (
                    <div className="mt-6 rounded-2xl border border-black/10 bg-white/70 p-5">
                      <p className="text-black/70">Sign in to support this creator.</p>
                      <button
                        type="button"
                        onClick={() => signIn()}
                        className="mt-4 px-5 py-3 rounded-full bg-black text-white hover:shadow-lg transition"
                      >
                        Sign in
                      </button>
                    </div>
                  )}

                  {viewerRole === "creator" && (
                    <div className="mt-6 rounded-2xl border border-black/10 bg-white/70 p-5">
                      <p className="text-black/70">
                        Only <span className="font-semibold">supporters</span> can make payments.
                      </p>
                      <p className="text-sm text-black/60 mt-2">
                        If you want to support creators, sign in with a supporter account.
                      </p>
                      <Link href="/login">
                        <button
                          type="button"
                          className="mt-4 px-5 py-3 rounded-full bg-black text-white hover:shadow-lg transition"
                        >
                          Go to login
                        </button>
                      </Link>
                    </div>
                  )}

                  {isSupporter && (
                    <div className="mt-6 space-y-4">
                      <div className="rounded-2xl border border-black/10 bg-white/70 p-4">
                        <p className="text-sm font-medium text-black/70">Name</p>
                        <p className="mt-1 font-semibold">
                          {supporterProfile?.name || session?.user?.name || "Supporter"}
                        </p>
                        <p className="text-xs text-black/50 mt-1">This name comes from your supporter profile.</p>
                      </div>

                      <div className="space-y-2">
                        <p className="text-sm font-medium text-black/70">Amount (₹)</p>
                        <input
                          value={payAmount}
                          onChange={(e) => setPayAmount(e.target.value)}
                          className="w-full rounded-2xl bg-white/70 border border-black/10 px-4 py-3 outline-none"
                          placeholder="e.g. 99"
                          inputMode="numeric"
                        />
                      </div>

                      <div className="space-y-2">
                        <p className="text-sm font-medium text-black/70">Message (optional)</p>
                        <textarea
                          value={payMessage}
                          onChange={(e) => setPayMessage(e.target.value)}
                          className="w-full min-h-[110px] rounded-2xl bg-white/70 border border-black/10 px-4 py-3 outline-none"
                          placeholder="Write something nice..."
                        />
                      </div>

                      <button
                        type="button"
                        onClick={onPay}
                        disabled={payLoading}
                        className={[
                          "w-full px-6 py-3 rounded-full bg-black text-white transition",
                          payLoading ? "opacity-60 cursor-not-allowed" : "hover:shadow-lg",
                        ].join(" ")}
                      >
                        {payLoading ? "Opening Razorpay..." : "Pay with Razorpay"}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* EARNINGS (OWNER) */}
            {tab === "earnings" && isOwner && (
              <div className="grid lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1 rounded-3xl border border-black/10 bg-white/65 backdrop-blur-md shadow-xl p-6">
                  <p className="text-xl font-semibold">Earnings</p>
                  <p className="text-sm text-black/60 mt-1">Your payments overview.</p>

                  <div className="mt-5 rounded-2xl border border-black/10 bg-white/70 p-4">
                    <p className="text-sm text-black/60">Total raised</p>
                    <p className="text-3xl font-semibold mt-1">₹{totalRaisedOwner}</p>
                  </div>

                  <div className="mt-4 flex gap-2">
                    <button
                      type="button"
                      onClick={fetchOwnerPayments}
                      className="flex-1 px-4 py-2 rounded-full bg-white/70 border border-black/10 hover:bg-white"
                    >
                      Refresh
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadCSV(`${username}-payments.csv`, csvRows)}
                      className="flex-1 px-4 py-2 rounded-full bg-black text-white hover:shadow-lg"
                    >
                      Download CSV
                    </button>
                  </div>

                  <p className="mt-4 text-xs text-black/50">
                    If total is 0, either no payments yet or your payments API is not returning data.
                  </p>
                </div>

                <div className="lg:col-span-2 rounded-3xl border border-black/10 bg-white/65 backdrop-blur-md shadow-xl p-6">
                  <div className="flex items-baseline justify-between gap-3 flex-wrap">
                    <p className="text-xl font-semibold">Recent payments</p>
                    <p className="text-sm text-black/50">{payments.length} payments</p>
                  </div>

                  <div className="mt-4 max-h-[520px] overflow-y-auto pr-2 space-y-3">
                    {payments.map((p, idx) => (
                      <div key={p._id || idx} className="rounded-2xl border border-black/10 bg-white/70 p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold">
                              ₹{p.amount}{" "}
                              <span className="text-black/50 font-normal">
                                by {p.name || "Supporter"}
                              </span>
                            </p>
                            <p className="text-xs text-black/50 mt-1">{formatDate(p.createdAt)}</p>
                          </div>
                          <div className="text-xs text-black/40">
                            {p.razorpay_payment_id || p.paymentId ? "Paid ✅" : ""}
                          </div>
                        </div>

                        {p.message ? <p className="text-sm text-black/70 mt-2">“{p.message}”</p> : null}
                      </div>
                    ))}

                    {payments.length === 0 && (
                      <div className="rounded-2xl border border-black/10 bg-white/70 p-6 text-black/60">
                        No payments yet. Share your page link and the first chai will arrive ☕
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ANALYTICS (OWNER) */}
            {tab === "analytics" && isOwner && (
              <div className="grid lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1 rounded-3xl border border-black/10 bg-white/65 backdrop-blur-md shadow-xl p-6">
                  <p className="text-xl font-semibold">Analytics</p>
                  <p className="text-sm text-black/60 mt-1">Visualize your earnings trend.</p>

                  <div className="mt-5 space-y-3">
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-black/70">Group by</p>
                      <select
                        value={chartMode}
                        onChange={(e) => setChartMode(e.target.value)}
                        className="w-full rounded-2xl bg-white/70 border border-black/10 px-4 py-3 outline-none"
                      >
                        <option value="daily">Daily</option>
                        <option value="weekly">Weekly</option>
                        <option value="monthly">Monthly</option>
                      </select>
                    </div>

                    <div className="space-y-2">
                      <p className="text-sm font-medium text-black/70">From</p>
                      <input
                        type="date"
                        value={fromDate}
                        onChange={(e) => setFromDate(e.target.value)}
                        className="w-full rounded-2xl bg-white/70 border border-black/10 px-4 py-3 outline-none"
                      />
                    </div>

                    <div className="space-y-2">
                      <p className="text-sm font-medium text-black/70">To</p>
                      <input
                        type="date"
                        value={toDate}
                        onChange={(e) => setToDate(e.target.value)}
                        className="w-full rounded-2xl bg-white/70 border border-black/10 px-4 py-3 outline-none"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setFromDate("")
                        setToDate("")
                      }}
                      className="w-full px-4 py-2 rounded-full bg-white/70 border border-black/10 hover:bg-white"
                    >
                      Clear filters
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-2 rounded-3xl border border-black/10 bg-white/65 backdrop-blur-md shadow-xl p-6">
                  <div className="flex items-baseline justify-between gap-3 flex-wrap">
                    <p className="text-xl font-semibold">Earnings chart</p>
                    <p className="text-sm text-black/50">
                      Showing {chartData.length} points
                    </p>
                  </div>

                  <div className="mt-4 h-[340px]">
                    {chartData.length ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="label" />
                          <YAxis />
                          <Tooltip />
                          <Bar dataKey="amount" />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-full rounded-2xl border border-black/10 bg-white/70 grid place-items-center text-black/60">
                        No chart data yet.
                      </div>
                    )}
                  </div>

                  <div className="mt-5 rounded-2xl border border-black/10 bg-white/70 p-4">
                    <p className="text-sm font-semibold">Breakdown</p>
                    <div className="mt-3 max-h-[220px] overflow-y-auto pr-2 space-y-2">
                      {chartData.map((x, idx) => (
                        <div key={idx} className="flex items-center justify-between text-sm">
                          <span className="text-black/70">{x.label}</span>
                          <span className="font-semibold">₹{x.amount}</span>
                        </div>
                      ))}
                      {!chartData.length ? <p className="text-sm text-black/60">No data.</p> : null}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* fallback */}
            {!tabs.includes(tab) && (
              <div className="rounded-3xl border border-black/10 bg-white/50 p-6 text-black/70">Not available.</div>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}
