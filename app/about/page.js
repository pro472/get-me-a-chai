"use client"

import React, { useMemo } from "react"
import Link from "next/link"

function LinkedInIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.15 1.45-2.15 2.95v5.66H7.4V9h3.41v1.56h.05c.48-.9 1.66-1.85 3.42-1.85 3.66 0 4.33 2.41 4.33 5.54v6.2ZM3.88 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM5.66 20.45H2.1V9h3.56v11.45Z" />
    </svg>
  )
}

function GitHubIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 .5C5.73.5.75 5.7.75 12.1c0 5.12 3.29 9.46 7.86 10.99.58.12.79-.26.79-.56v-2.1c-3.2.7-3.87-1.41-3.87-1.41-.52-1.36-1.28-1.72-1.28-1.72-1.05-.74.08-.73.08-.73 1.16.08 1.77 1.22 1.77 1.22 1.03 1.82 2.7 1.29 3.36.98.1-.76.4-1.29.72-1.59-2.55-.3-5.23-1.32-5.23-5.86 0-1.29.44-2.34 1.16-3.17-.12-.3-.5-1.51.11-3.14 0 0 .95-.31 3.11 1.21.9-.26 1.86-.39 2.82-.4.96.01 1.93.14 2.83.4 2.16-1.52 3.11-1.21 3.11-1.21.61 1.63.23 2.84.11 3.14.72.83 1.16 1.88 1.16 3.17 0 4.55-2.69 5.56-5.25 5.85.41.37.77 1.1.77 2.22v3.29c0 .31.21.68.79.56 4.57-1.53 7.86-5.87 7.86-10.99C23.25 5.7 18.27.5 12 .5z" />
    </svg>
  )
}

function GlowBlob({ className = "" }) {
  return <div className={["pointer-events-none absolute rounded-full blur-3xl", className].join(" ")} />
}

/**
 * ✅ FIXED CARD ARCHITECTURE
 * - OUTER wrapper: NO hover transforms (safe if parent/reveal/float uses transform)
 * - INNER hover layer: hover translate/scale lives here ONLY
 * - Image zoom stays on group-hover
 */
function PersonCard({ person }) {
  const { name, role, desc, img, linkedin, github } = person

  return (
    <div className="relative">
      {/* Static shell */}
      <div className="rounded-[28px] border border-black/10 bg-white/55 backdrop-blur-md shadow-2xl overflow-hidden">
        {/* Hover layer (transform lives HERE) */}
        <div
          className={[
            "group",
            "transform-gpu will-change-transform",
            "transition-transform duration-300 ease-out",
            "hover:-translate-y-1 hover:scale-[1.01]",
          ].join(" ")}
        >
          <div className="relative aspect-[16/11] overflow-hidden">
            <img
              src={img}
              alt={name}
              className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.06]"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/0 to-black/0" />

            <div className="pointer-events-none absolute bottom-3 left-3 right-3">
              <p className="text-white font-semibold text-lg drop-shadow">{name}</p>
              <p className="text-white/80 text-sm drop-shadow">{role}</p>
            </div>
          </div>

          <div className="p-5 flex flex-col min-h-[220px]">
            <p className="text-sm text-black/70 leading-relaxed line-clamp-4">{desc}</p>

            <div className="mt-auto pt-5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-black/55 whitespace-nowrap">
                <span className="inline-flex h-2.5 w-2.5 rounded-full bg-black/20" />
                <span className="whitespace-nowrap">Get Me A Chai Team</span>
              </div>

              <div className="flex items-center gap-2">
                {linkedin && (
                  <a
                    href={linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/70 px-4 py-2 text-sm font-medium text-black/80 hover:bg-white transition"
                  >
                    <LinkedInIcon className="h-4 w-4" />
                    LinkedIn
                  </a>
                )}

                {github && (
                  <a
                    href={github}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/70 px-4 py-2 text-sm font-medium text-black/80 hover:bg-white transition"
                  >
                    <GitHubIcon className="h-4 w-4" />
                    GitHub
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Glow */}
          <div className="pointer-events-none absolute -top-16 -right-20 h-48 w-48 rounded-full bg-blue-500/25 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        </div>
      </div>
    </div>
  )
}

export default function AboutPage() {
  const mentor = useMemo(
    () => ({
      name: "Mr. Anushrav Mudgal",
      role: "Mentor",
      desc: `He entered our journey in the 5th semester, teaching us Java, but what he really taught us went far beyond any programming language.

From day one, the energy and positivity he brought into the classroom were contagious. He wasn’t just a teacher standing in front of a board, he was someone who genuinely connected with everyone. Calm, approachable, and effortlessly cool, he made learning feel human.

More than Java, he pushed us to sit in front of our computers, to explore, to try, to fail, and to code anyway. He helped us take our first real steps into the world of programming, patiently guiding us when things felt overwhelming and celebrating even our smallest wins.

If it weren’t for him, we might never have reached this far. He believed in us before we fully believed in ourselves.

Everyone deserves a teacher who inspires, a friend who listens, and a mentor who pushes you forward.

We were lucky enough to find all three in Anushrav Sir.`,
      img: "/mentor.jpeg",
      linkedin: "https://www.linkedin.com/in/anushrav-mudgal/",
      github: "https://github.com/anushravmudgal",
    }),
    []
  )

  const students = useMemo(
    () => [
      {
        name: "Aryan Jain",
        role: "Team Lead • Backend",
        desc:
          "Leads the build and stitches the system together: auth flows, creator pages, payments, and the logic that makes the platform behave.",
        img: "/aryan.jpg",
        linkedin: "https://www.linkedin.com/in/aryan-jain-489b5529a/",
        github: "https://github.com/AryanJainGit",
      },
      {
        name: "Aayush Kumar",
        role: "Backend",
        desc:
          "Works on APIs, server logic, and reliability. Focused on clean data flow and keeping the engine smooth under load.",
        img: "/aayush.jpeg",
        linkedin: "https://www.linkedin.com/in/aayush-kumar-3890253a9/",
        github: "https://github.com/pro472",
      },
      {
        name: "Anshu Kumari",
        role: "Frontend",
        desc:
          "Builds UI that feels premium and fast. Turns layouts into experiences with polish, micro-interactions, and clean structure.",
        img: "/anshu.jpeg",
        linkedin: "https://www.linkedin.com/in/anshu-kumari-70655b278/",
        github: "https://github.com/Anshu-3011",
      },
      {
        name: "Anushka Srivastava",
        role: "Frontend",
        desc:
          "Crafts responsive pages and reusable components. Makes sure the interface stays consistent, readable, and delightful.",
        img: "/anushka2.jpeg",
        linkedin: "https://www.linkedin.com/in/anushka-srivastava-531153339/",
        github: "https://github.com/anushka-34",
      },
      {
        name: "Shrishti Soumya",
        role: "Database",
        desc:
          "Handles data modeling and structure. Focuses on correctness, indexing, and making sure the platform scales cleanly.",
        img: "/shrishti.jpeg",
        linkedin: "https://www.linkedin.com/in/shristi-soumya-85b01b2b0/",
        github: "https://github.com/shristisoumya-stack",
      },
      {
        name: "Anushka Nautiyal",
        role: "Database",
        desc:
          "Works on schema design and data integrity. Keeps the foundation strong so features don’t wobble later.",
        img: "/anushka1.jpg",
        linkedin: "https://www.linkedin.com/in/anushka-nautiyal-7242b9380/",
        github: "https://github.com/anushkanautiyal03",
      },
    ],
    []
  )

  return (
    <main className="min-h-screen bg-[#eaf2ff] text-black">
      {/* background */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-b from-[#eaf2ff] via-[#cfe0ff] to-[#9fbfff]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.85),rgba(255,255,255,0)_45%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_28%,rgba(255,255,255,0.55),rgba(255,255,255,0)_50%)]" />
      </div>

      <section className="container mx-auto px-6 pt-14 pb-10">
        <div className="grid gap-6 lg:grid-cols-[1fr_auto] items-start">
          <div>
            <p className="text-sm font-medium text-black/60">About Us</p>
            <h1 className="mt-2 text-4xl md:text-6xl font-semibold tracking-tight leading-tight whitespace-nowrap">
              People behind Get Me A Chai
            </h1>

            <p className="mt-4 max-w-2xl text-black/70 text-base md:text-lg leading-relaxed">
              A mentor + 6 students building a creator-support platform where support feels human, simple, and instant.
            </p>
          </div>

          {/* ✅ UPDATED: only Back to home + aligned nicely */}
          <div className="flex justify-self-end self-start mt-8">
            <Link href="/">
              <button className="px-6 py-3 rounded-full border border-black/15 bg-white/60 hover:bg-white/80 transition">
                Back to home
              </button>
            </Link>
          </div>

        </div>
      </section>

      {/* mentor spotlight */}
      <section className="container mx-auto px-6 py-10">
        <div className="relative overflow-hidden rounded-[34px] border border-black/10 bg-white/35 backdrop-blur-md shadow-2xl">
          <GlowBlob className="-top-20 -left-20 h-72 w-72 bg-blue-500/25" />
          <GlowBlob className="-bottom-24 -right-24 h-80 w-80 bg-indigo-500/25" />

          {/* ✅ Mentor Animation Wrapper */}
          <div className="group transform-gpu transition-transform duration-500 ease-out hover:-translate-y-1 hover:scale-[1.01]">
            <div className="p-8 md:p-12 grid lg:grid-cols-[1.15fr_0.85fr] gap-10 items-center">
              <div>
                <h2 className="mt-3 text-3xl md:text-5xl font-semibold tracking-tight">{mentor.name}</h2>
                <p className="mt-2 text-black/70">{mentor.role}</p>

                <p className="mt-6 text-black/70 leading-relaxed max-w-2xl whitespace-pre-line">
                  {mentor.desc}
                </p>

                <div className="mt-8 flex gap-3 flex-wrap">
                  <a
                    href={mentor.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-black text-white hover:scale-[1.02] transition"
                  >
                    <LinkedInIcon className="h-5 w-5" />
                    LinkedIn
                  </a>

                  <a
                    href={mentor.github}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-black text-white hover:scale-[1.02] transition"
                  >
                    <GitHubIcon className="h-5 w-5" />
                    GitHub
                  </a>
                </div>
              </div>

              <div className="relative">
                <div className="rounded-[28px] overflow-hidden border border-black/10 bg-white/55 shadow-xl">
                  <div className="relative aspect-[4/5] overflow-hidden">
                    <img
                      src={mentor.img}
                      alt={mentor.name}
                      className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.05]"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-black/0 to-black/0" />
                  </div>
                </div>

                {/* ✅ Soft glow on hover */}
                <div className="pointer-events-none absolute -bottom-10 -right-10 h-56 w-56 rounded-full bg-blue-500/25 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* team grid */}
      <section className="container mx-auto px-6 py-12 pb-24">
        <div className="flex items-end justify-between gap-6 flex-wrap">
          <div>
            <p className="text-sm font-medium text-black/60">Team</p>
            <h3 className="mt-2 text-3xl md:text-5xl font-semibold tracking-tight">
              Students building the platform
            </h3>
            <p className="mt-4 max-w-2xl text-black/70 leading-relaxed">
              Each role is focused, but the goal is shared: make supporting creators feel effortless.
            </p>
          </div>
        </div>

        <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {students.map((p) => (
            <PersonCard key={p.name} person={p} />
          ))}
        </div>

        <div className="mt-10 rounded-[28px] border border-black/10 bg-white/55 backdrop-blur-md shadow-xl p-6 md:p-8">
          <p className="text-black font-semibold text-lg">Behind the making of Get Me A Chai</p>
          <ul className="mt-3 text-sm text-black/70 list-disc pl-5 space-y-1">{/* keep empty */}</ul>
        </div>
      </section>
    </main>
  )
}
