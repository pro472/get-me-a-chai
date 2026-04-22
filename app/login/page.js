"use client"
import React, { useEffect, useMemo, useState } from "react"
import { useSession, signIn } from "next-auth/react"
import { useRouter } from "next/navigation"

function getCookie(name) {
  if (typeof document === "undefined") return ""
  const match = document.cookie.split("; ").find((row) => row.startsWith(name + "="))
  return match ? decodeURIComponent(match.split("=")[1] || "") : ""
}

function setCookie(name, value, maxAgeSeconds = 10 * 60) {
  if (typeof document === "undefined") return
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAgeSeconds}; samesite=lax`
}

function clearCookie(name) {
  if (typeof document === "undefined") return
  document.cookie = `${name}=; path=/; max-age=0; samesite=lax`
}

function safeEmail(s = "") {
  return (s || "").trim().toLowerCase()
}

const Login = () => {
  const { data: session, status } = useSession()
  const router = useRouter()

  // ✅ intended role from cookie (only used BEFORE auth)
  const intendedRole = useMemo(() => {
    const role = (getCookie("signup_role") || "").toLowerCase()
    if (role === "creator" || role === "supporter") return role
    return "supporter"
  }, [])

  // ✅ UI label role:
  // - while loading: show neutral
  // - when authenticated: show REAL session role
  // - otherwise: show intendedRole (cookie)
  const roleForBadge =
    status === "loading"
      ? null
      : status === "authenticated"
        ? session?.user?.role || null
        : intendedRole

  // -------------------------
  // ✅ Email OTP local state
  // -------------------------
  const [email, setEmail] = useState("")
  const [otp, setOtp] = useState("")
  const [step, setStep] = useState("email") // email | otp
  const [loadingOtp, setLoadingOtp] = useState(false)
  const [loadingVerify, setLoadingVerify] = useState(false)
  const [msg, setMsg] = useState("")

  useEffect(() => {
    if (status !== "authenticated") return

    // ✅ kill the cookie so it doesn't cause "supporter flash" next time
    clearCookie("signup_role")

    // 👤 SUPPORTER
    if (session.user.role === "supporter") {
      if (session.user.supporterComplete === false) {
        router.replace("/supporter/profile")
      } else {
        router.replace("/") // landing page
      }
      return
    }

    // 🎨 CREATOR
    if (session.user.role === "creator") {
      router.replace("/dashboard")
      return
    }

    router.replace("/")
  }, [session, status, router])

  // ✅ Always ensure cookie exists BEFORE calling signIn (OAuth)
  const handleProviderLogin = (provider) => {
    setCookie("signup_role", intendedRole, 10 * 60)
    signIn(provider, { callbackUrl: "/login" })
  }

  // ✅ Send OTP (Resend route)
  const handleSendOtp = async () => {
    const clean = safeEmail(email)
    if (!clean) return

    // lock in role for this login attempt (same behavior as OAuth)
    setCookie("signup_role", intendedRole, 10 * 60)

    setLoadingOtp(true)
    setMsg("")
    try {
      const res = await fetch("/api/auth/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: clean }),
      })
      const data = await res.json().catch(() => null)

      if (!res.ok || !data?.ok) {
        setMsg(data?.error || "Could not send OTP. Try again.")
      } else {
        setStep("otp")
        setMsg("OTP sent! Check your email 📩")
      }
    } catch (e) {
      setMsg("Network error. Please try again.")
    } finally {
      setLoadingOtp(false)
    }
  }

  // ✅ Verify OTP and login through NextAuth Credentials provider
  const handleVerifyOtp = async () => {
    const clean = safeEmail(email)
    if (!clean || otp.length < 6) return

    // ensure role cookie exists for this attempt too
    setCookie("signup_role", intendedRole, 10 * 60)

    setLoadingVerify(true)
    setMsg("")
    try {
      const res = await signIn("credentials", {
        email: clean,
        otp,
        redirect: false,
        callbackUrl: "/login",
      })

      if (res?.error) {
        setMsg("Invalid or expired OTP.")
        return
      }

      // session effect will redirect based on role
      setMsg("Logged in successfully ☕")
    } catch (e) {
      setMsg("Something went wrong. Try again.")
    } finally {
      setLoadingVerify(false)
    }
  }

  const otpDisabled = otp.replace(/\D/g, "").length < 6

  // ✅ Optional: reduce flicker by hiding the whole card while redirecting
  // If you prefer to still show UI, delete this block.
  const redirecting = status === "authenticated"

  return (
    <main className="min-h-screen bg-[#eaf2ff] text-black">
      {/* Background (landing vibe) */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-b from-[#eaf2ff] via-[#cfe0ff] to-[#9fbfff]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.8),rgba(255,255,255,0)_45%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgba(255,255,255,0.55),rgba(255,255,255,0)_50%)]" />
      </div>

      <div className="min-h-[calc(100vh-120px)] flex items-center justify-center px-4 py-14">
        <div className="relative w-full max-w-md">
          {/* soft glow blobs */}
          <div className="pointer-events-none absolute -top-16 -right-20 w-64 h-64 rounded-full bg-blue-400/30 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-16 -left-20 w-64 h-64 rounded-full bg-indigo-400/30 blur-3xl" />

          {/* Card */}
          <div className="relative rounded-[34px] border border-black/10 bg-white/60 backdrop-blur-md shadow-2xl p-8 sm:p-10">
            <h1 className="text-center font-semibold tracking-tight leading-none whitespace-nowrap text-[22px] sm:text-3xl">
              <span className="inline-flex items-center justify-center gap-2">
                Login to Get Me a Chai
                <img
                  src="/tea.gif"
                  alt="tea"
                  className="h-10 w-10 sm:h-12 sm:w-12 object-contain"
                  draggable={false}
                />
              </span>
            </h1>

            {/* ✅ role badge (NO wrong flash) */}
            <div className="mt-5 flex items-center justify-center">
              <span className="text-xs px-3 py-1.5 rounded-full bg-black/5 border border-black/10 text-black/70">
                {status === "loading" ? (
                  <>Signing you in…</>
                ) : roleForBadge ? (
                  <>
                    Signing in as:{" "}
                    <span className="font-semibold text-black">
                      {roleForBadge === "creator" ? "Creator" : "Supporter"}
                    </span>
                  </>
                ) : (
                  <>Signing you in…</>
                )}
              </span>
            </div>

            {redirecting ? (
              <div className="mt-8 rounded-2xl border border-black/10 bg-white/70 px-4 py-4 text-sm text-black/70 text-center">
                Redirecting… ☕
              </div>
            ) : (
              <>
                {/* OAuth providers */}
                <div className="mt-8 flex flex-col gap-3">
                  {/* GOOGLE */}
                  <button
                    onClick={() => handleProviderLogin("google")}
                    className="w-full rounded-2xl bg-white/75 border border-black/10 p-4 hover:bg-white/90 transition flex items-center gap-3 shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                    type="button"
                  >
                    <div className="w-10 h-10 rounded-xl bg-white border border-black/10 grid place-items-center shrink-0">
                      <svg
                        className="h-6 w-6"
                        xmlns="http://www.w3.org/2000/svg"
                        xmlnsXlink="http://www.w3.org/1999/xlink"
                        viewBox="-0.5 0 48 48"
                        version="1.1"
                      >
                        <g stroke="none" strokeWidth="1" fill="none" fillRule="evenodd">
                          <g transform="translate(-401.000000, -860.000000)">
                            <g transform="translate(401.000000, 860.000000)">
                              <path
                                d="M9.82727273,24 C9.82727273,22.4757333 10.0804318,21.0144 10.5322727,19.6437333 L2.62345455,13.6042667 C1.08206818,16.7338667 0.213636364,20.2602667 0.213636364,24 C0.213636364,27.7365333 1.081,31.2608 2.62025,34.3882667 L10.5247955,28.3370667 C10.0772273,26.9728 9.82727273,25.5168 9.82727273,24"
                                fill="#FBBC05"
                              />
                              <path
                                d="M23.7136364,10.1333333 C27.025,10.1333333 30.0159091,11.3066667 32.3659091,13.2266667 L39.2022727,6.4 C35.0363636,2.77333333 29.6954545,0.533333333 23.7136364,0.533333333 C14.4268636,0.533333333 6.44540909,5.84426667 2.62345455,13.6042667 L10.5322727,19.6437333 C12.3545909,14.112 17.5491591,10.1333333 23.7136364,10.1333333"
                                fill="#EB4335"
                              />
                              <path
                                d="M23.7136364,37.8666667 C17.5491591,37.8666667 12.3545909,33.888 10.5322727,28.3562667 L2.62345455,34.3946667 C6.44540909,42.1557333 14.4268636,47.4666667 23.7136364,47.4666667 C29.4455,47.4666667 34.9177955,45.4314667 39.0249545,41.6181333 L31.5177727,35.8144 C29.3995682,37.1488 26.7323182,37.8666667 23.7136364,37.8666667"
                                fill="#34A853"
                              />
                              <path
                                d="M46.1454545,24 C46.1454545,22.6133333 45.9318182,21.12 45.6113636,19.7333333 L23.7136364,19.7333333 L23.7136364,28.8 L36.3181818,28.8 C35.6879545,31.8912 33.9724545,34.2677333 31.5177727,35.8144 L39.0249545,41.6181333 C43.3393409,37.6138667 46.1454545,31.6490667 46.1454545,24"
                                fill="#4285F4"
                              />
                            </g>
                          </g>
                        </g>
                      </svg>
                    </div>

                    <div className="text-left min-w-0">
                      <p className="text-sm font-semibold text-black">Continue with Google</p>
                      <p className="text-xs text-black/60 truncate">Fast sign-in with your Google account</p>
                    </div>

                    <span className="ml-auto text-xs px-3 py-1.5 rounded-full bg-black/5 border border-black/10 text-black/70">
                      Recommended
                    </span>
                  </button>

                  {/* GITHUB */}
                  <button
                    onClick={() => handleProviderLogin("github")}
                    className="w-full rounded-2xl bg-white/75 border border-black/10 p-4 hover:bg-white/90 transition flex items-center gap-3 shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                    type="button"
                  >
                    <div className="w-10 h-10 rounded-xl bg-white border border-black/10 grid place-items-center shrink-0">
                      <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
                        <path
                          fill="currentColor"
                          d="M12 .5C5.73.5.75 5.7.75 12.1c0 5.12 3.29 9.46 7.86 10.99.58.12.79-.26.79-.56v-2.1c-3.2.7-3.87-1.41-3.87-1.41-.52-1.36-1.28-1.72-1.28-1.72-1.05-.74.08-.73.08-.73 1.16.08 1.77 1.22 1.77 1.22 1.03 1.82 2.7 1.29 3.36.98.1-.76.4-1.29.72-1.59-2.55-.3-5.23-1.32-5.23-5.86 0-1.29.44-2.34 1.16-3.17-.12-.3-.5-1.51.11-3.14 0 0 .95-.31 3.11 1.21.9-.26 1.86-.39 2.82-.4.96.01 1.93.14 2.83.4 2.16-1.52 3.11-1.21 3.11-1.21.61 1.63.23 2.84.11 3.14.72.83 1.16 1.88 1.16 3.17 0 4.55-2.69 5.56-5.25 5.85.41.37.77 1.1.77 2.22v3.29c0 .31.21.68.79.56 4.57-1.53 7.86-5.87 7.86-10.99C23.25 5.7 18.27.5 12 .5z"
                        />
                      </svg>
                    </div>

                    <div className="text-left min-w-0">
                      <p className="text-sm font-semibold text-black">Continue with GitHub</p>
                      <p className="text-xs text-black/60 truncate">For dev accounts and quick access</p>
                    </div>
                  </button>
                </div>

                {/* Divider */}
                <div className="mt-6 flex items-center gap-3">
                  <div className="h-px flex-1 bg-black/10" />
                  <span className="text-xs text-black/50">or use email OTP</span>
                  <div className="h-px flex-1 bg-black/10" />
                </div>

                {/* Email OTP block */}
                <div className="mt-5">
                  {step === "email" ? (
                    <div className="space-y-3">
                      <div className="space-y-2">
                        <p className="text-xs font-medium text-black/70">Email address</p>
                        <input
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@example.com"
                          type="email"
                          className="w-full rounded-2xl border border-black/10 bg-white/70 px-4 py-3 outline-none focus:ring-2 focus:ring-black/20"
                        />
                      </div>

                      <button
                        onClick={handleSendOtp}
                        disabled={loadingOtp || !safeEmail(email)}
                        className="w-full rounded-2xl bg-black text-white py-3 font-medium disabled:opacity-50"
                        type="button"
                      >
                        {loadingOtp ? "Sending OTP..." : "Send OTP"}
                      </button>

                      <p className="text-xs text-black/50">No password needed. We’ll email you a 6-digit code.</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="text-xs text-black/60">
                        OTP sent to <span className="font-semibold text-black/80">{safeEmail(email)}</span>
                      </div>

                      <div className="space-y-2">
                        <p className="text-xs font-medium text-black/70">Enter OTP</p>
                        <input
                          value={otp}
                          onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                          placeholder="••••••"
                          inputMode="numeric"
                          className="w-full rounded-2xl border border-black/10 bg-white/70 px-4 py-3 outline-none focus:ring-2 focus:ring-black/20 text-center tracking-[0.35em]"
                        />
                      </div>

                      <button
                        onClick={handleVerifyOtp}
                        disabled={loadingVerify || otpDisabled}
                        className="w-full rounded-2xl bg-black text-white py-3 font-medium disabled:opacity-50"
                        type="button"
                      >
                        {loadingVerify ? "Verifying..." : "Verify & Login"}
                      </button>

                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => {
                            setStep("email")
                            setOtp("")
                            setMsg("")
                          }}
                          className="flex-1 rounded-2xl border border-black/10 bg-white/60 py-3 text-sm font-medium hover:bg-white/75 transition"
                          type="button"
                        >
                          Change email
                        </button>

                        <button
                          onClick={handleSendOtp}
                          disabled={loadingOtp}
                          className="flex-1 rounded-2xl border border-black/10 bg-white/60 py-3 text-sm font-medium hover:bg-white/75 transition disabled:opacity-50"
                          type="button"
                          title="Send a new OTP"
                        >
                          {loadingOtp ? "Resending..." : "Resend OTP"}
                        </button>
                      </div>

                      <p className="text-xs text-black/50">OTP expires in a few minutes.</p>
                    </div>
                  )}

                  {msg ? (
                    <div className="mt-4 rounded-2xl border border-black/10 bg-white/70 px-4 py-3 text-sm text-black/70">
                      {msg}
                    </div>
                  ) : null}
                </div>

                <div className="mt-6 flex items-center justify-between">
                  <p className="text-xs text-black/60">Secure login (OAuth + OTP).</p>
                  <span className="text-xs px-3 py-1.5 rounded-full bg-black text-white">Protected</span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}

export default Login