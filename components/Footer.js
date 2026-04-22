"use client"

import React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"

const Footer = () => {
  const router = useRouter()
  const year = new Date().getFullYear()

  const goCreatorLogin = () => {
    document.cookie = `signup_role=creator; path=/; max-age=${10 * 60}`
    router.push("/login")
  }

  const goSupporterLogin = () => {
    document.cookie = `signup_role=supporter; path=/; max-age=${10 * 60}`
    router.push("/login")
  }

  return (
    <footer className="bg-[#050505] text-white border-t border-white/10">
      <div className="container mx-auto px-6 py-12">
        {/* Top grid */}
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <p className="text-lg font-semibold tracking-tight">Get Me A Chai</p>
            <p className="mt-3 text-sm text-white/70 leading-relaxed">
              Fund your projects with chai-sized support.
              <br />
              Simple, human, instant.
            </p>
          </div>

          {/* Creators */}
          <div>
            <p className="text-sm font-semibold text-white/90">Creators</p>
            <div className="mt-4 flex flex-col gap-2">
              <button
                onClick={goCreatorLogin}
                className="text-left text-sm text-white/70 hover:text-white transition"
                type="button"
              >
                Login as creator
              </button>

              <Link
                href="/creators"
                className="text-sm text-white/70 hover:text-white transition"
              >
                Explore creators
              </Link>
            </div>
          </div>

          {/* Supporters */}
          <div>
            <p className="text-sm font-semibold text-white/90">Supporters</p>
            <div className="mt-4 flex flex-col gap-2">
              <button
                onClick={goSupporterLogin}
                className="text-left text-sm text-white/70 hover:text-white transition"
                type="button"
              >
                Login as supporter
              </button>

              <Link
                href="/creators"
                className="text-sm text-white/70 hover:text-white transition"
              >
                Find a creator
              </Link>
            </div>
          </div>

          {/* Resources */}
          <div>
            <p className="text-sm font-semibold text-white/90">Resources</p>
            <div className="mt-4 flex flex-col gap-2">
              <Link href="/blog" className="text-sm text-white/70 hover:text-white transition">
                Blog
              </Link>
              <Link href="/about" className="text-sm text-white/70 hover:text-white transition">
                About us
              </Link>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="mt-10 h-px bg-white/10" />

        {/* Bottom row */}
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-white/60">
            © {year} Get Me A Chai · All rights reserved.
          </p>

          <p className="text-xs text-white/60">
            Fund your projects with chai.
          </p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
