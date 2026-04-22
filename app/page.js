"use client"
import React, { useEffect, useMemo, useRef, useState, useTransition, memo } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"

/* =========================
   Scroll reveal (LIVE)
   - replays on enter/leave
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

/* =========================
   LIVE FEED CARD (Creator / Supporter / Blog)
========================= */
const LiveFeedCard = memo(function LiveFeedCard({ type = "creator" }) {
  const [items, setItems] = useState([])
  const [firstLoading, setFirstLoading] = useState(true)
  const [isPending, startTransition] = useTransition()

  const lastSigRef = useRef("")
  const startedRef = useRef(false)
  const aliveRef = useRef(true)

  async function safeJson(res) {
    const text = await res.text().catch(() => "")
    if (!text) return null
    try {
      return JSON.parse(text)
    } catch {
      return null
    }
  }

  const signature = (arr) => (arr || []).map((x) => `${x.kind}|${x.createdAt}|${x.text}`).join("~~")

  useEffect(() => {
    aliveRef.current = true
    if (startedRef.current) return
    startedRef.current = true

    let timer = null
    let abort = null

    async function load({ initial = false } = {}) {
      if (initial) setFirstLoading(true)

      try {
        abort?.abort?.()
        abort = new AbortController()

        const res = await fetch(`/api/activity/feed?type=${encodeURIComponent(type)}&limit=10`, {
          cache: "no-store",
          signal: abort.signal,
        }).catch(() => null)

        const data = res ? await safeJson(res) : null
        if (!aliveRef.current) return

        const next = data?.ok ? data.items || [] : []
        const nextSig = signature(next)

        if (nextSig === lastSigRef.current) {
          if (initial) setFirstLoading(false)
          return
        }

        lastSigRef.current = nextSig

        startTransition(() => {
          setItems(next)
          if (initial) setFirstLoading(false)
        })
      } catch {
        if (initial) setFirstLoading(false)
      }
    }

    load({ initial: true })
    timer = setInterval(() => load({ initial: false }), 9000)

    return () => {
      aliveRef.current = false
      abort?.abort?.()
      if (timer) clearInterval(timer)
      startedRef.current = false
    }
  }, [type])

  const header = type === "supporter" ? "Supporter feed" : type === "blog" ? "Blog feed" : "Creator feed"
  const sub =
    type === "supporter"
      ? "Recent support activity"
      : type === "blog"
        ? "New blogs posted"
        : "Joins and new posts"

  const keyOf = (it, idx) => `${it.kind}-${it.createdAt}-${(it.text || "").slice(0, 24)}-${idx}`

  return (
    <div
      className="relative rounded-3xl border border-black/10 bg-white/55 backdrop-blur-md shadow-2xl overflow-hidden"
      style={{ contain: "layout paint" }}
    >
      <div className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-black font-semibold">{header}</p>
            <p className="text-black/60 text-sm">{sub}</p>
          </div>
          <div className="flex gap-2 mt-1">
            <span className="w-2.5 h-2.5 rounded-full bg-black/20" />
            <span className="w-2.5 h-2.5 rounded-full bg-black/20" />
            <span className="w-2.5 h-2.5 rounded-full bg-black/20" />
          </div>
        </div>

        <div className="mt-6 rounded-2xl border border-black/10 bg-white/60">
          <div
            className="h-[260px] overflow-y-auto p-3 space-y-2"
            style={{ scrollbarGutter: "stable", WebkitOverflowScrolling: "touch" }}
          >
            {firstLoading ? (
              <>
                <div className="rounded-xl border border-black/10 bg-white/70 px-3 py-3">
                  <p className="text-sm text-black/70">Loading updates…</p>
                </div>
                <div className="rounded-xl border border-black/10 bg-white/70 px-3 py-3 opacity-70" />
                <div className="rounded-xl border border-black/10 bg-white/70 px-3 py-3 opacity-50" />
              </>
            ) : items.length === 0 ? (
              <div className="rounded-xl border border-black/10 bg-white/70 px-3 py-3">
                <p className="text-sm text-black/70">No activity yet.</p>
              </div>
            ) : (
              <div className="space-y-2 transition-opacity duration-200">
                {items.map((it, idx) => (
                  <div
                    key={keyOf(it, idx)}
                    className="rounded-xl border border-black/10 bg-white/70 px-3 py-2"
                    title={it.text}
                  >
                    <p className="text-sm text-black/80 truncate">{it.text}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <p className="mt-4 text-xs text-black/60">
          No ads. No gatekeepers.
          {isPending && <span className="ml-2 text-black/40">(updating)</span>}
        </p>
      </div>

      <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-blue-400/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-indigo-400/30 blur-3xl" />
    </div>
  )
})

/* =========================
   Image card (Hero)
========================= */
function FloatingCard({ title, subtitle, img, delay = 0, floatClass = "" }) {
  const revealRef = useRevealOnScroll()

  return (
    <div ref={revealRef} className={["reveal", floatClass].join(" ")} style={{ transitionDelay: `${delay}ms` }}>
      <div
        className={[
          "group rounded-2xl overflow-hidden",
          "bg-white/70 backdrop-blur-md border border-black/10 shadow-xl",
          "transform-gpu transition-transform duration-300 ease-out will-change-transform",
          "hover:scale-[1.04] hover:-translate-y-2 hover:rotate-[0.7deg] hover:shadow-2xl",
        ].join(" ")}
      >
        <div className="relative w-full aspect-[16/10] overflow-hidden">
          <img
            src={img}
            alt={title}
            className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.06]"
          />

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-black/0 to-black/0" />

          <div className="pointer-events-none absolute bottom-3 left-3 right-3">
            <p className="text-white font-semibold text-sm drop-shadow">{title}</p>
            <p className="text-white/80 text-xs drop-shadow">{subtitle}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

/* =========================
   Feature cards
========================= */
function FeatureCard({ title, desc, img, className = "" }) {
  const revealRef = useRevealOnScroll()

  return (
    <div ref={revealRef} className={["reveal", className].join(" ")}>
      <div
        className={[
          "group relative rounded-3xl overflow-hidden",
          "border border-black/10 bg-white/65 backdrop-blur-md shadow-xl",
          "transform-gpu transition-transform duration-300 ease-out will-change-transform",
          "hover:-translate-y-2 hover:shadow-2xl hover:scale-[1.02]",
        ].join(" ")}
      >
        <div className="relative w-full aspect-[16/10] md:aspect-[16/9] overflow-hidden">
          <img
            src={img}
            alt={title}
            className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/45 to-transparent" />
        </div>

        <div className="p-5">
          <p className="font-semibold text-black">{title}</p>
          <p className="text-sm text-black/70 mt-1">{desc}</p>
        </div>
      </div>
    </div>
  )
}

/* =========================
   Content section
========================= */
function Section({
  eyebrow,
  title,
  desc,
  right,
  primaryLabel = "Get started",
  primaryHref = "/login",
  primaryOnClick,
  secondaryLabel = "Learn more",
  secondaryHref = "#",
  secondaryOnClick,
}) {
  const ref = useRevealOnScroll()
  const feedType = eyebrow === "Supporters" ? "supporter" : eyebrow === "Blog" ? "blog" : "creator"

  return (
    <section
      ref={ref}
      className="reveal container mx-auto px-6 py-28 md:py-36 grid md:grid-cols-2 gap-12 md:gap-16 items-center"
    >
      <div className={right ? "md:order-2" : ""}>
        <p className="text-sm font-medium text-black/60">{eyebrow}</p>
        <h2 className="mt-3 text-4xl md:text-6xl font-semibold tracking-tight text-black">{title}</h2>
        <p className="mt-5 text-lg text-black/70 leading-relaxed max-w-xl">{desc}</p>

        <div className="mt-8 flex gap-3 flex-wrap">
          {primaryHref ? (
            <Link href={primaryHref}>
              <button className="px-6 py-3 rounded-full bg-black text-white hover:scale-[1.02] transition">
                {primaryLabel}
              </button>
            </Link>
          ) : (
            <button
              type="button"
              onClick={primaryOnClick}
              className="px-6 py-3 rounded-full bg-black text-white hover:scale-[1.02] transition"
            >
              {primaryLabel}
            </button>
          )}

          {secondaryLabel ? (
            secondaryHref ? (
              <Link href={secondaryHref}>
                <button className="px-6 py-3 rounded-full border border-black/15 bg-white/60 hover:bg-white/80 transition">
                  {secondaryLabel}
                </button>
              </Link>
            ) : (
              <button
                type="button"
                onClick={secondaryOnClick}
                className="px-6 py-3 rounded-full border border-black/15 bg-white/60 hover:bg-white/80 transition"
              >
                {secondaryLabel}
              </button>
            )
          ) : null}
        </div>
      </div>

      <div className={right ? "md:order-1" : ""}>
        <LiveFeedCard type={feedType} />
      </div>
    </section>
  )
}

export default function Home() {
  const router = useRouter()
  const { data: session, status } = useSession()

  const setRoleCookie = (role) => {
    document.cookie = `signup_role=${role}; path=/; max-age=600; samesite=lax`
  }

  // ✅ Global smart routing:
  // logged-in → go to correct place
  // logged-out → go to /signup (role choice)
  const smartGetStarted = () => {
    if (status === "loading") return

    if (status === "authenticated") {
      const role = session?.user?.role
      if (role === "creator") return router.push("/dashboard")
      return router.push("/supporter/profile")
    }

    router.push("/signup")
  }

  // ✅ Creator CTA: if logged-in, respect role; else set cookie + login
  const goCreatorSignup = () => {
    if (status === "loading") return

    if (status === "authenticated") {
      const role = session?.user?.role
      if (role === "creator") return router.push("/dashboard")
      return router.push("/supporter/profile")
    }

    setRoleCookie("creator")
    router.push("/login")
  }

  // ✅ Supporter CTA: if logged-in, respect role; else set cookie + login
  const goSupporterSignup = () => {
    if (status === "loading") return

    if (status === "authenticated") {
      const role = session?.user?.role
      if (role === "creator") return router.push("/dashboard")
      return router.push("/supporter/profile")
    }

    setRoleCookie("supporter")
    router.push("/login")
  }

  const cards = useMemo(
    () => [
      { title: "Bhuvan Bam", subtitle: "Creator · Comedy", img: "/bhuvanbam.jpg" },
      { title: "CarryMinati", subtitle: "Creator · Gaming", img: "/carry.jpg" },
      { title: "Prajakta Koli", subtitle: "Creator · Lifestyle", img: "/prajakta.jpg" },
      { title: "Tech Burner", subtitle: "Creator · Tech", img: "/techburner.jpg" },
    ],
    []
  )

  const features = useMemo(
    () => [
      { title: "Creator posts", desc: "Share image updates, previews, and behind-the-scenes posts.", img: "/cwh.jpg.jpg" },
      { title: "Supporter moments", desc: "A clean feed of support activity, no amounts shown.", img: "/gs.jpg" },
      { title: "Creator page", desc: "A shareable profile with your story and image posts.", img: "/rw.jpg" },
    ],
    []
  )

  const creativeControlRef = useRevealOnScroll()
  const teamTeaserRef = useRevealOnScroll()

  return (
    <main className="min-h-screen bg-[#eaf2ff] text-black">
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-b from-[#eaf2ff] via-[#cfe0ff] to-[#9fbfff]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.8),rgba(255,255,255,0)_45%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgba(255,255,255,0.55),rgba(255,255,255,0)_50%)]" />
      </div>

      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="container mx-auto px-6 pt-16 md:pt-20 pb-24 md:pb-32">
          <div className="relative min-h-[72vh] md:min-h-[78vh] grid lg:grid-cols-2 gap-10 items-center">
            <div className="relative z-10">
              <h1 className="text-[64px] sm:text-[84px] md:text-[120px] leading-[0.92] font-semibold tracking-tight">
                <span className="block">Creativity</span>
                <span className="block mt-3 sm:mt-4 md:mt-5">powered</span>
              </h1>

              <p className="mt-8 max-w-xl text-black/70 text-base sm:text-lg">
                Build your page. Share your work. Let supporters fuel you one chai at a time. No noise, just connection.
              </p>

              <div className="mt-10 flex items-center gap-3 flex-wrap">
                <button
                  type="button"
                  onClick={smartGetStarted}
                  className="px-6 py-3 rounded-full bg-black text-white hover:scale-[1.02] transition"
                >
                  Get Started
                </button>

                <Link href="/creators">
                  <button className="px-6 py-3 rounded-full border border-black/15 bg-white/60 hover:bg-white/80 transition">
                    Find a Creator
                  </button>
                </Link>
              </div>

              <p className="mt-6 text-xs text-black/55">Tip: keep scrolling, the page tells a story.</p>
            </div>

            <div className="relative">
              <div className="grid sm:grid-cols-2 gap-6 lg:gap-7">
                {cards.map((c, idx) => (
                  <FloatingCard
                    key={c.title}
                    title={c.title}
                    subtitle={c.subtitle}
                    img={c.img}
                    delay={idx * 80}
                    floatClass={idx % 2 === 0 ? "float-a" : "float-b"}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* COMPLETE CREATIVE CONTROL */}
      <section className="container mx-auto px-6 py-24 md:py-32">
        <div className="relative rounded-[34px] border border-black/10 bg-white/35 backdrop-blur-md shadow-2xl overflow-hidden">
          <div className="p-10 md:p-14 grid lg:grid-cols-2 gap-12 items-center">
            <div className="reveal" ref={creativeControlRef}>
              <h2 className="text-[56px] sm:text-[74px] md:text-[96px] leading-[0.95] font-semibold tracking-tight">
                Complete
                <br />
                creative
                <br />
                control
              </h2>

              <p className="mt-8 max-w-xl text-black/70 text-base sm:text-lg">
                Your page, your branding, your supporters. Make it look like a portfolio with a support flow baked in.
              </p>

              <div className="mt-10 flex gap-3 flex-wrap">
                <button
                  type="button"
                  onClick={goCreatorSignup}
                  className="px-6 py-3 rounded-full bg-black text-white hover:scale-[1.02] transition"
                >
                  Get Started
                </button>

                <Link href="/creators">
                  <button className="px-6 py-3 rounded-full border border-black/15 bg-white/60 hover:bg-white/80 transition">
                    Explore creators
                  </button>
                </Link>
              </div>
            </div>

            <div className="relative">
              <div className="grid sm:grid-cols-2 gap-6">
                <FeatureCard
                  title={features[0].title}
                  desc={features[0].desc}
                  img={features[0].img}
                  className="sm:col-span-2 float-a"
                />
                <FeatureCard title={features[1].title} desc={features[1].desc} img={features[1].img} className="float-b" />
                <FeatureCard title={features[2].title} desc={features[2].desc} img={features[2].img} className="float-a" />
              </div>
            </div>
          </div>

          <div className="pointer-events-none absolute -top-20 -left-20 w-72 h-72 rounded-full bg-blue-500/25 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -right-24 w-72 h-72 rounded-full bg-indigo-500/25 blur-3xl" />
        </div>
      </section>

      <Section
        eyebrow="Creators"
        title="Creators. Fans. Nothing in between."
        desc="Your creator page becomes a mini-website: portfolio, links, posts, and a support flow. Fans can discover you and support you instantly."
        right
        primaryLabel="Explore creators"
        primaryHref="/creators"
        secondaryLabel="Get started"
        secondaryHref={null}
        secondaryOnClick={goCreatorSignup}
      />

      <Section
        eyebrow="Supporters"
        title="The quiet power behind every creator."
        desc="Explore creators you love and fuel their work with chai-sized support. No subscriptions, no noise. Just genuine support that adds up."
        primaryLabel="Get started"
        primaryHref={null}
        primaryOnClick={goSupporterSignup}
        secondaryLabel={null}
        secondaryHref={null}
      />

      <Section
        eyebrow="Blog"
        title="Stories, updates, and creator playbooks."
        desc="Read creator journeys, behind-the-scenes, and platform updates. New posts drop regularly."
        right
        primaryLabel="Read the blog"
        primaryHref="/blog"
        secondaryLabel={null}
        secondaryHref={null}
      />

      {/* MEET THE TEAM (teaser) */}
      <section className="container mx-auto px-6 py-20 md:py-28">
        <div className="relative overflow-hidden rounded-[34px] border border-black/10 bg-white/35 backdrop-blur-md shadow-2xl">
          <div className="p-10 md:p-14 grid lg:grid-cols-2 gap-12 items-center">
            <div ref={teamTeaserRef} className="reveal">
              <p className="text-sm font-medium text-black/60">About Us</p>

              <h2 className="mt-3 font-semibold tracking-tight text-black">
                <span className="block text-4xl md:text-6xl">People behind</span>
                <span className="block mt-2 text-5xl md:text-7xl leading-[0.95]">Get Me A Chai</span>
              </h2>

              <p className="mt-5 text-lg text-black/70 leading-relaxed max-w-xl">
                1 mentor + 6 students building a creator-support platform with love, logic, and late-night commits.
              </p>

              <div className="mt-8 flex gap-3 flex-wrap">
                <Link href="/about">
                  <button className="px-6 py-3 rounded-full bg-black text-white hover:scale-[1.02] transition">
                    Meet the team
                  </button>
                </Link>
              </div>

              <p className="mt-6 text-xs text-black/55">
                Mentored by Mr. Anushrav Mudgal. Built by Aryan Jain, Aayush Kumar, Anshu Kumari, Anushka Srivastava,
                Shrishti Soumya, and Anushka Nautiyal.
              </p>
            </div>

            <div className="relative">
              <div className="grid grid-cols-3 gap-4">
                {[
                  { name: "Aryan Jain", img: "/aryan.jpg" },
                  { name: "Aayush Kumar", img: "/aayush.jpeg" },
                  { name: "Anshu Kumari", img: "/anshu.jpeg" },
                  { name: "Anushka Srivastava", img: "/anushka2.jpeg" },
                  { name: "Shrishti Soumya", img: "/shrishti.jpeg" },
                  { name: "Anushka Nautiyal", img: "/anushka1.jpg" },
                ].map((p) => (
                  <div
                    key={p.name}
                    className="rounded-2xl overflow-hidden border border-black/10 bg-white/65 backdrop-blur-md shadow-xl"
                  >
                    <div className="group transform-gpu transition-transform duration-300 ease-out will-change-transform hover:scale-[1.04] hover:-translate-y-1">
                      <div className="relative aspect-square overflow-hidden">
                        <img
                          src={p.img}
                          alt={p.name}
                          className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.05]"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-black/0 to-black/0" />
                        <div className="pointer-events-none absolute bottom-2 left-2 right-2">
                          <p className="text-white text-xs font-semibold drop-shadow truncate">{p.name}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="pointer-events-none absolute -top-20 -left-20 w-72 h-72 rounded-full bg-blue-500/25 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -right-24 w-72 h-72 rounded-full bg-indigo-500/25 blur-3xl" />
        </div>
      </section>

      <section className="container mx-auto px-6 pb-28">
        <div className="rounded-[34px] border border-black/10 bg-black text-white shadow-2xl overflow-hidden">
          <div className="p-10 md:p-14 flex flex-col md:flex-row items-start md:items-center justify-between gap-10">
            <div>
              <h3 className="text-3xl md:text-4xl font-semibold">Ready to build your creator page?</h3>
              <p className="mt-3 text-white/70">Set up your profile, add your work, and start getting supported.</p>
            </div>
            <div className="flex gap-3 flex-wrap">
              <button
                type="button"
                onClick={goCreatorSignup}
                className="px-6 py-3 rounded-full bg-white text-black hover:scale-[1.02] transition"
              >
                Create your page
              </button>

              <Link href="/creators">
                <button className="px-6 py-3 rounded-full border border-white/20 hover:bg-white/10 transition">
                  Explore creators
                </button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <style jsx global>{`
        .reveal {
          opacity: 0;
          transform: translateY(18px);
          transition: opacity 650ms ease, transform 650ms ease;
          will-change: transform, opacity;
        }
        .reveal.is-visible {
          opacity: 1;
          transform: translateY(0);
        }

        /* Float animations on WRAPPERS (safe) */
        @keyframes floatA {
          0% { transform: translate3d(0,0,0); }
          50% { transform: translate3d(0,-8px,0); }
          100% { transform: translate3d(0,0,0); }
        }
        @keyframes floatB {
          0% { transform: translate3d(0,0,0); }
          50% { transform: translate3d(0,10px,0); }
          100% { transform: translate3d(0,0,0); }
        }
        .float-a { animation: floatA 4.8s ease-in-out infinite; }
        .float-b { animation: floatB 5.6s ease-in-out infinite; }
      `}</style>
    </main>
  )
}
