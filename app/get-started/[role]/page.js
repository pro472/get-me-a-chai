"use client"

import { useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { useSession } from "next-auth/react"

function setRoleCookie(role) {
  document.cookie = `signup_role=${role}; path=/; max-age=${60 * 60 * 24 * 7}; samesite=lax`
}

export default function GetStartedRole() {
  const { role } = useParams()
  const router = useRouter()
  const { data: session, status } = useSession()

  useEffect(() => {
    const picked = role === "creator" ? "creator" : "supporter"
    setRoleCookie(picked)

    // ✅ Signed out -> go login in the selected mode
    if (status === "unauthenticated") {
      router.replace("/login")
      return
    }

    // ✅ Signed in -> NEVER sign out automatically
    if (status === "authenticated") {
      const userRole = session?.user?.role

      // If user is already the picked role, send to correct home
      if (picked === "creator" && userRole === "creator") {
        router.replace("/dashboard")
        return
      }
      if (picked === "supporter" && userRole === "supporter") {
        router.replace("/supporter/profile")
        return
      }

      // If user is signed in as the OTHER role:
      // don't log them out, just send them to their own area.
      if (userRole === "creator") router.replace("/dashboard")
      else router.replace("/supporter/profile")
    }
  }, [role, status, session, router])

  return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-sm text-black/60">Redirecting…</p>
    </div>
  )
}
