"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"

function setRoleCookie(role) {
  document.cookie = `signup_role=${role}; path=/; max-age=${60 * 60 * 24 * 7}; samesite=lax`
}

export default function GoSupporterProfile() {
  const router = useRouter()
  const { data: session, status } = useSession()

  useEffect(() => {
    // Signed out -> ensure supporter role then login
    if (status === "unauthenticated") {
      setRoleCookie("supporter")
      router.replace("/login?callbackUrl=/supporter/profile")
      return
    }

    if (status === "authenticated") {
      const role = session?.user?.role

      if (role === "supporter") router.replace("/supporter/profile")
      else router.replace("/dashboard") // creator -> go creator area
    }
  }, [status, session, router])

  return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-sm text-black/60">Redirecting…</p>
    </div>
  )
}
