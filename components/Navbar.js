"use client"
import React, { useEffect, useMemo, useRef, useState } from "react"
import { useSession, signOut } from "next-auth/react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Search, User } from "lucide-react"

async function safeJson(res) {
  const text = await res.text().catch(() => "")
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

const Navbar = () => {
  const { data: session } = useSession()
  const router = useRouter()

  const [showDropdown, setShowDropdown] = useState(false)

  // SEARCH STATE
  const [q, setQ] = useState("")
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState([])
  const [openResults, setOpenResults] = useState(false)

  const desktopWrapRef = useRef(null)
  const mobileWrapRef = useRef(null)
  const debounceRef = useRef(null)

  // ✅ Avatar (creator/supporter image)
  const [avatar, setAvatar] = useState("")

  // ✅ Dropdown wrapper ref (for click-outside)
  const dropdownRef = useRef(null)

  const roleLabel = useMemo(() => {
    const role = session?.user?.role
    if (role === "creator") return "Creator"
    if (role === "supporter") return "Supporter"
    return "Account"
  }, [session])

  // ✅ Fetch avatar after login
  useEffect(() => {
    const run = async () => {
      if (!session?.user?.role) {
        setAvatar("")
        return
      }

      try {
        // 1) If NextAuth already has an image
        if (session?.user?.image) {
          setAvatar(session.user.image)
          return
        }

        // 2) Otherwise fetch from your DB APIs
        if (session.user.role === "creator") {
          const username = session?.user?.username
          if (!username) return
          const res = await fetch(`/api/creator/profile?username=${encodeURIComponent(username)}`, {
            cache: "no-store",
          })
          const data = await safeJson(res)
          setAvatar(data?.profilepic || "")
          return
        }

        if (session.user.role === "supporter") {
          const res = await fetch("/api/supporter/profile", { cache: "no-store" })
          const data = await safeJson(res)
          setAvatar(data?.profilepic || data?.image || "")
          return
        }

        setAvatar("")
      } catch {
        setAvatar("")
      }
    }

    run()
  }, [session])

  // ✅ Close account dropdown when clicking outside (bulletproof)
  useEffect(() => {
    function onDocDown(e) {
      if (!dropdownRef.current) return
      if (dropdownRef.current.contains(e.target)) return
      setShowDropdown(false)
    }
    document.addEventListener("mousedown", onDocDown)
    return () => document.removeEventListener("mousedown", onDocDown)
  }, [])

  // Close search dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(e) {
      const d = desktopWrapRef.current
      const m = mobileWrapRef.current
      if ((d && d.contains(e.target)) || (m && m.contains(e.target))) return
      setOpenResults(false)
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  // Debounced search call
  useEffect(() => {
    const query = q.trim()
    if (debounceRef.current) clearTimeout(debounceRef.current)

    if (!query) {
      setResults([])
      setLoading(false)
      setOpenResults(false) // ✅ important
      return
    }

    debounceRef.current = setTimeout(async () => {
      setLoading(true)
      const res = await fetch(`/api/creators/search?q=${encodeURIComponent(query)}`, {
        cache: "no-store",
      }).catch(() => null)

      const data = res ? await safeJson(res) : null
      setResults(data?.ok ? data.creators || [] : [])
      setLoading(false)
      setOpenResults(true)
    }, 250)

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [q])

  function goToCreator(username) {
    if (!username) return
    setOpenResults(false)
    setQ("")
    router.push(`/${username}`)
  }

  function ResultsDropdown() {
    if (!openResults || (!q.trim() && !loading)) return null

    return (
      <div className="absolute right-0 mt-3 w-96 max-w-[85vw] rounded-2xl bg-[#111] border border-white/10 shadow-2xl overflow-hidden z-[9999]">
        <div className="px-4 py-3 border-b border-white/10">
          <p className="text-xs text-white/50">
            Search: <span className="text-white/80">{q.trim() || "..."}</span>
          </p>
        </div>

        {loading ? (
          <div className="px-4 py-4 text-sm text-white/70">Searching…</div>
        ) : results.length === 0 ? (
          <div className="px-4 py-4 text-sm text-white/70">No creators found.</div>
        ) : (
          <div className="max-h-[340px] overflow-y-auto">
            {results.map((c) => (
              <button
                key={c.username}
                onClick={() => goToCreator(c.username)}
                className="w-full text-left px-4 py-3 hover:bg-white/10 transition flex items-center gap-3"
                type="button"
              >
                <div className="h-10 w-10 rounded-full overflow-hidden bg-white/10 shrink-0">
                  {c.profilepic ? (
                    <img src={c.profilepic} alt={c.name || c.username} className="h-full w-full object-cover" />
                  ) : (
                    <div className="h-full w-full grid place-items-center text-white/60 text-xs">@</div>
                  )}
                </div>

                <div className="min-w-0">
                  <p className="text-sm font-medium text-white truncate">{c.name || c.username}</p>
                  <p className="text-xs text-white/60 truncate">@{c.username}</p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="sticky top-0 z-50">
      {/* Floating pill container */}
      <div className="px-4 sm:px-6 pt-4">
        <nav
          className="
            mx-auto max-w-7xl
            rounded-full
            bg-black/85 backdrop-blur-md
            border border-white/10
            shadow-2xl
          "
        >
          <div className="px-4 sm:px-6 h-16 flex items-center justify-between relative">
            {/* LEFT — Account / Signup + About */}
            <div className="flex items-center gap-3">
              {!session && (
                <>
                  <Link href="/signup">
                    <button
                      className="
                        px-5 py-2 rounded-full text-sm font-medium
                        bg-white text-black
                        hover:bg-gray-200 hover:shadow-lg hover:-translate-y-0.5
                        transition-all duration-200
                      "
                      type="button"
                    >
                      Get Started
                    </button>
                  </Link>

                  {/* ✅ About beside Get Started */}
                  <Link href="/about">
                    <button
                      className="
                        px-4 py-2 rounded-full text-sm font-medium
                        bg-white/10 text-white
                        border border-white/15
                        hover:bg-white/15 hover:shadow-lg
                        transition
                      "
                      type="button"
                    >
                      About Us
                    </button>
                  </Link>
                </>
              )}

              {session && (
                <>
                  {/* ✅ Dropdown wrapper ref is here */}
                  <div ref={dropdownRef} className="relative">
                    <button
                      onClick={() => setShowDropdown((v) => !v)}
                      className="
                        flex items-center gap-2
                        px-4 py-2 rounded-full
                        bg-white text-black
                        hover:bg-gray-200 hover:shadow-lg hover:-translate-y-0.5
                        transition-all duration-200
                      "
                      type="button"
                    >
                      {/* ✅ Avatar replaces icon */}
                      {avatar ? (
                        <img
                          src={avatar}
                          alt="avatar"
                          className="h-7 w-7 rounded-full object-cover border border-black/10"
                        />
                      ) : (
                        <User size={18} />
                      )}

                      <span className="hidden md:block text-sm">{roleLabel}</span>
                    </button>

                    {showDropdown && (
                      <div className="absolute left-0 top-12 w-56 rounded-xl bg-[#111] border border-white/10 shadow-xl overflow-hidden z-[9999]">
                        {/* Role badge */}
                        <div className="px-4 py-3 border-b border-white/10">
                          <p className="text-xs text-white/50">Signed in as</p>
                          <p className="text-sm text-white font-medium truncate">
                            {session?.user?.email || session?.user?.username || "User"}
                          </p>
                          <span className="inline-flex mt-2 text-xs px-2 py-1 rounded-full bg-white/10 text-white/80">
                            {roleLabel}
                          </span>
                        </div>

                        {/* Creator links */}
                        {session.user.role === "creator" && (
                          <>
                            <Link
                              href="/dashboard"
                              className="block px-4 py-2 text-sm text-white/80 hover:bg-white/10 transition"
                            >
                              Dashboard
                            </Link>

                            <Link
                              href={`/${session.user.username}`}
                              className="block px-4 py-2 text-sm text-white/80 hover:bg-white/10 transition"
                            >
                              My Page
                            </Link>
                          </>
                        )}

                        {/* Supporter links */}
                        {session.user.role === "supporter" && (
                          <Link
                            href="/supporter/profile"
                            className="block px-4 py-2 text-sm text-white/80 hover:bg-white/10 transition"
                          >
                            My Profile
                          </Link>
                        )}

                        <button
                          onClick={() => signOut({ callbackUrl: "/" })}
                          className="w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-red-500/10 transition"
                          type="button"
                        >
                          Sign out
                        </button>
                      </div>
                    )}
                  </div>

                  {/* ✅ About beside dropdown */}
                  <Link href="/about">
                    <button
                      className="
                        px-4 py-2 rounded-full text-sm font-medium
                        bg-white/10 text-white
                        border border-white/15
                        hover:bg-white/15 hover:shadow-lg
                        transition
                      "
                      type="button"
                    >
                      About Us
                    </button>
                  </Link>
                </>
              )}
            </div>

            {/* CENTER — Logo */}
            <Link
              href="/"
              className="absolute left-1/2 -translate-x-1/2 flex items-center gap-2 font-semibold text-lg text-white hover:opacity-90 transition"
            >
              <img src="/tea.gif" alt="chai" width={34} />
              Get Me a Chai
            </Link>

            {/* RIGHT — Search (DESKTOP) */}
            <div className="hidden md:flex items-center gap-3">
              <div ref={desktopWrapRef} className="relative">
                <div
                  className="
                    group flex items-center gap-2
                    px-3 py-2 rounded-full
                    w-40 hover:w-80
                    bg-white
                    hover:bg-gray-200 hover:shadow-lg
                    transition-all duration-300 ease-out
                  "
                >
                  <Search size={18} className="text-black/70" />
                  <input
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    onFocus={() => q.trim() && setOpenResults(true)}
                    onKeyDown={(e) => {
                      if (e.key === "Escape") setOpenResults(false)
                      if (e.key === "Enter") {
                        const exact = results.find(
                          (r) => (r.username || "").toLowerCase() === q.trim().toLowerCase()
                        )
                        if (exact) goToCreator(exact.username)
                      }
                    }}
                    type="text"
                    placeholder="Find a creator…"
                    className="
                      bg-transparent outline-none text-sm w-full
                      text-black placeholder-black/50
                      opacity-0 group-hover:opacity-100 group-focus-within:opacity-100
                      transition-opacity duration-200
                    "
                  />
                  {loading && <span className="text-xs text-black/60">…</span>}
                </div>

                <ResultsDropdown />
              </div>
            </div>
          </div>

          {/* MOBILE SEARCH (About already on left now) */}
          <div className="md:hidden px-4 sm:px-6 pb-3 pt-3">
            <div ref={mobileWrapRef} className="relative">
              <div className="flex items-center gap-2 px-3 py-2 rounded-full bg-white shadow-sm">
                <Search size={18} className="text-black/70" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  onFocus={() => q.trim() && setOpenResults(true)}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") setOpenResults(false)
                  }}
                  type="text"
                  placeholder="Find a creator…"
                  className="bg-transparent outline-none text-sm w-full text-black placeholder-black/50"
                />
                {loading && <span className="text-xs text-black/60">…</span>}
              </div>

              {/* mobile dropdown */}
              {openResults && (q.trim() || loading) && (
                <div className="absolute left-0 right-0 mt-3 rounded-2xl bg-[#111] border border-white/10 shadow-2xl overflow-hidden z-[9999]">
                  {loading ? (
                    <div className="px-4 py-4 text-sm text-white/70">Searching…</div>
                  ) : results.length === 0 ? (
                    <div className="px-4 py-4 text-sm text-white/70">No creators found.</div>
                  ) : (
                    <div className="max-h-[300px] overflow-y-auto">
                      {results.map((c) => (
                        <button
                          key={c.username}
                          onClick={() => goToCreator(c.username)}
                          className="w-full text-left px-4 py-3 hover:bg-white/10 transition flex items-center gap-3"
                          type="button"
                        >
                          <div className="h-10 w-10 rounded-full overflow-hidden bg-white/10 shrink-0">
                            {c.profilepic ? (
                              <img src={c.profilepic} alt={c.name || c.username} className="h-full w-full object-cover" />
                            ) : (
                              <div className="h-full w-full grid place-items-center text-white/60 text-xs">@</div>
                            )}
                          </div>

                          <div className="min-w-0">
                            <p className="text-sm font-medium text-white truncate">{c.name || c.username}</p>
                            <p className="text-xs text-white/60 truncate">@{c.username}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </nav>
      </div>
    </div>
  )
}

export default Navbar