"use client"

import React, { useEffect, useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"

/* =========================
   Scroll reveal (LIVE)
========================= */
function useRevealOnScroll() {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) e.target.classList.add("is-visible")
          else e.target.classList.remove("is-visible")
        })
      },
      { threshold: 0.18 }
    )

    io.observe(el)
    return () => io.disconnect()
  }, [])

  return ref
}

function RoleCard({
  title,
  subtitle,
  bullets,
  gifSrc,
  active,
  onClick,
  delay = 0,
}) {
  const revealRef = useRevealOnScroll()

  return (
    <button
      ref={revealRef}
      type="button"
      onClick={onClick}
      className={[
        "group relative text-left w-full rounded-3xl overflow-hidden",
        "border border-black/10 bg-white/55 backdrop-blur-md shadow-xl",
        // ✅ remove hover translate + heavy transition; keep only scale
        "will-change-transform",
        "hover:scale-[1.03]",
        "reveal",
        active ? "ring-2 ring-black/15" : "",
      ].join(" ")}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {/* subtle gradient pop (no extra hover transition layer) */}
      <div className="absolute inset-0 opacity-20 bg-gradient-to-tr from-white/55 via-white/10 to-transparent" />

      {/* sheen stays, but no opacity transition classes */}
      <div className="pointer-events-none absolute -inset-10 opacity-0 group-hover:opacity-100">
        <div className="absolute left-[-45%] top-[-30%] w-[70%] h-[170%] rotate-12 bg-white/35 blur-2xl animate-sheen" />
      </div>

      <div className="relative p-6 md:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              {/* ✅ GIF icon */}
              <span className="inline-flex items-center justify-center w-11 h-11 rounded-2xl border border-black/10 bg-white/60 overflow-hidden">
                <img
                  src={gifSrc}
                  alt=""
                  className="w-7 h-7 object-contain"
                  draggable={false}
                />
              </span>

              <h3 className="text-lg md:text-xl font-semibold tracking-tight text-black">
                {title}
              </h3>

              {active ? (
                <span className="ml-2 inline-flex items-center rounded-full px-3 py-1 text-xs font-medium border border-black/10 bg-white/70 text-black/70">
                  Selected ✓
                </span>
              ) : null}
            </div>

            <p className="mt-2 text-sm text-black/70 leading-relaxed">{subtitle}</p>
          </div>
        </div>

        <ul className="mt-5 space-y-2">
          {bullets.map((b, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-black/70">
              <span className="mt-[7px] inline-block w-1.5 h-1.5 rounded-full bg-black/35" />
              <span>{b}</span>
            </li>
          ))}
        </ul>

        <div className="mt-6 flex items-center justify-between">
          <span className="text-xs text-black/55">Click to choose</span>

          {/* ✅ remove translate-x animation */}
          <span className="inline-flex items-center gap-2 text-sm font-medium text-black/75">
            Continue <span className="text-black/50">→</span>
          </span>
        </div>
      </div>
    </button>
  )
}

export default function SignupPage() {
  const router = useRouter()
  const [picked, setPicked] = useState(null)

  const setRoleCookie = (role) => {
    // ✅ must be available to /api/auth for NextAuth signIn callback
    document.cookie = `signup_role=${role}; path=/; max-age=600; samesite=lax`
  }

  const choose = (role) => {
    setPicked(role)
    setRoleCookie(role)
    setTimeout(() => router.push("/login"), 450)
  }

  const cardData = useMemo(
    () => [
      {
        key: "creator",
        title: "Become a Creator",
        subtitle: "Create a page, add posts, receive funding, and track analytics.",
        bullets: ["Build your public profile", "Post your portfolio content", "See earnings + analytics"],
        gifSrc: "/location.gif", // ✅ public/location.gif
      },
      {
        key: "supporter",
        title: "Join as Supporter",
        subtitle: "Discover creators and support them. No dashboard needed.",
        bullets: ["Find creators easily", "Support with messages", "Be part of their journey"],
        gifSrc: "/hands.gif", // ✅ public/hands.gif
      },
    ],
    []
  )

  return (
    <main className="min-h-screen bg-[#eaf2ff] text-black">
      {/* ✅ Reduced outer gradient intensity */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-b from-[#eef5ff] via-[#d9e8ff] to-[#b8d0ff]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.55),rgba(255,255,255,0)_48%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgba(255,255,255,0.35),rgba(255,255,255,0)_52%)]" />
      </div>

      <section className="container mx-auto px-6 pt-20 pb-24">
        <div className="max-w-4xl mx-auto">
          <div className="text-center">
            <p className="text-black/60 text-sm font-medium tracking-wide">GET ME A CHAI</p>
            <h1 className="mt-3 text-4xl md:text-5xl font-semibold tracking-tight flex items-center justify-center gap-2">
              Join Get Me A Chai
              <img
                src="/tea.gif"
                alt="tea"
                className="h-12 w-12 md:h-16 md:w-16 object-contain"
                draggable={false}
              />
            </h1>

          </div>

          <div className="mt-10 relative rounded-[34px] border border-black/10 bg-white/35 backdrop-blur-md shadow-2xl overflow-hidden">
            <div className="p-7 md:p-9 border-b border-black/10">
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div>
                  <p className="text-black font-semibold">Choose your role</p>
                  <p className="text-black/60 text-sm mt-1">
                    Pick one now, you can add switching later.
                  </p>
                </div>

                <div className="rounded-full px-4 py-2 text-sm border border-black/10 bg-white/60 text-black/70">
                  {picked ? (
                    <>
                      Selected: <span className="font-semibold text-black">{picked}</span>
                    </>
                  ) : (
                    "No role selected"
                  )}
                </div>
              </div>
            </div>

            <div className="p-7 md:p-9 grid md:grid-cols-2 gap-5">
              {cardData.map((c, idx) => (
                <RoleCard
                  key={c.key}
                  title={c.title}
                  subtitle={c.subtitle}
                  bullets={c.bullets}
                  gifSrc={c.gifSrc}
                  active={picked === c.key}
                  onClick={() => choose(c.key)}
                  delay={idx * 80}
                />
              ))}
            </div>

            <div className="px-7 md:px-9 pb-8">
              <div className="rounded-2xl border border-black/10 bg-white/45 p-4 text-sm text-black/65">
                Tip: If you’re testing multiple accounts, always choose your role here before logging in.
              </div>
            </div>

            {/* ambient blobs (slightly reduced) */}
            <div className="pointer-events-none absolute -top-20 -right-20 w-72 h-72 rounded-full bg-blue-500/18 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-indigo-500/18 blur-3xl" />
          </div>

          <p className="text-center text-xs text-black/55 mt-6">
            No noise, just connection. One chai at a time ☕
          </p>
        </div>
      </section>

      <style jsx global>{`
        .reveal {
          opacity: 0;
          transform: translateY(18px);
          transition: opacity 650ms ease, transform 650ms ease;
        }
        .reveal.is-visible {
          opacity: 1;
          transform: translateY(0);
        }

        /* ✅ Only enlarge on hover (no translate). Keep it snappy but simple */
        button.reveal {
          transition: transform 180ms ease, box-shadow 220ms ease;
        }

        @keyframes sheen {
          0% { transform: translateX(-30%) rotate(12deg); opacity: 0; }
          20% { opacity: 1; }
          100% { transform: translateX(180%) rotate(12deg); opacity: 0; }
        }
        .animate-sheen { animation: sheen 1.15s ease-out; }
        .group:hover .animate-sheen { animation: sheen 1.15s ease-out; }
      `}</style>
    </main>
  )
}