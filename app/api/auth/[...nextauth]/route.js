// app/api/auth/[...nextauth]/route.js

import NextAuth from "next-auth"
import GitHubProvider from "next-auth/providers/github"
import GoogleProvider from "next-auth/providers/google"
import CredentialsProvider from "next-auth/providers/credentials"
import { cookies } from "next/headers"
import bcrypt from "bcryptjs"

import connectDb from "@/db/connectDb"
import User from "@/models/User"
import Supporter from "@/models/Supporter"
import Otp from "@/models/Otp"

/**
 * Generate a unique username from email prefix.
 * Example: john -> john, john1234 if taken
 */
async function generateUniqueUsername(email) {
  const base = (email?.split("@")?.[0] || "user")
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, "")

  let username = base || "user"

  for (let i = 0; i < 10; i++) {
    const exists = await User.findOne({ username }).lean()
    if (!exists) return username
    username = `${base}${Math.floor(1000 + Math.random() * 9000)}`
  }

  return `${base}${Date.now().toString().slice(-6)}`
}

export const authOptions = {
  providers: [
    // ✅ Email OTP Login
    CredentialsProvider({
      name: "Email OTP",
      credentials: {
        email: { label: "Email", type: "text" },
        otp: { label: "OTP", type: "text" },
      },
      async authorize(credentials) {
        try {
          const email = (credentials?.email || "").toLowerCase().trim()
          const otp = (credentials?.otp || "").trim()

          if (!email || !otp) return null

          await connectDb()

          // Find latest unused OTP for this email
          const record = await Otp.findOne({ email, used: false }).sort({ createdAt: -1 })
          if (!record) return null

          // Expiry check
          const expMin = parseInt(process.env.OTP_EXP_MINUTES || "5", 10)
          const ageMs = Date.now() - record.createdAt.getTime()
          if (ageMs > expMin * 60 * 1000) return null

          // Attempt limit (optional)
          if ((record.attempts || 0) >= 5) return null

          // Compare OTP hash
          const ok = await bcrypt.compare(otp, record.otpHash)
          if (!ok) {
            record.attempts = (record.attempts || 0) + 1
            await record.save()
            return null
          }

          // Mark used
          record.used = true
          await record.save()

          // ✅ Read signup_role cookie (same logic as OAuth signIn)
          const cookieStore = cookies()
          const signupRole = cookieStore.get("signup_role")?.value
          const roleToSave = signupRole === "creator" ? "creator" : "supporter"

          // Ensure user exists
          let existingUser = await User.findOne({ email })
          if (!existingUser) {
            const username = await generateUniqueUsername(email)
            existingUser = await User.create({
              email,
              name: "",
              username,
              role: roleToSave,
              profilepic: "",
            })
          } else {
            // If they chose creator at signup, upgrade
            if (signupRole === "creator" && existingUser.role !== "creator") {
              existingUser.role = "creator"
            }

            // If role missing, set it
            if (!existingUser.role) existingUser.role = roleToSave

            await existingUser.save()
          }

          // ✅ Clear cookie after use
          cookieStore.set("signup_role", "", { path: "/", maxAge: 0 })

          // ✅ Return NextAuth user object (MUST include username + role)
          return {
            id: existingUser._id.toString(),
            email: existingUser.email,
            name: existingUser.name || "",
            image: existingUser.profilepic || "",
            username: existingUser.username, // ✅ ADD
            role: existingUser.role,         // ✅ ADD
          }
        } catch (err) {
          console.error("OTP authorize error:", err)
          return null
        }
      },
    }),

    // OAuth providers
    GitHubProvider({
      clientId: process.env.GITHUB_ID,
      clientSecret: process.env.GITHUB_SECRET,
    }),
    GoogleProvider({
      clientId: process.env.GOOGLE_ID,
      clientSecret: process.env.GOOGLE_SECRET,
    }),
  ],

  pages: {
    signIn: "/login",
    error: "/login",
  },

  session: {
    strategy: "jwt",
    maxAge: 24 * 60 * 60,
  },

  secret: process.env.NEXTAUTH_SECRET,

  callbacks: {
    async signIn({ user, profile, account }) {
      try {
        // ✅ If it's credentials (OTP), authorize() already created/upgraded user and cleared cookie.
        if (account?.provider === "credentials") return true

        await connectDb()

        const email = user?.email
        if (!email) return false

        // ✅ Read signup_role cookie set in /signup
        const cookieStore = cookies()
        const signupRole = cookieStore.get("signup_role")?.value
        const roleToSave = signupRole === "creator" ? "creator" : "supporter"

        let existingUser = await User.findOne({ email })

        if (!existingUser) {
          const username = await generateUniqueUsername(email)

          await User.create({
            email,
            name: user?.name || profile?.name || "",
            username,
            role: roleToSave,
            profilepic: user?.image || profile?.picture || "",
          })
        } else {
          // Keep fields fresh
          const name = user?.name || profile?.name
          const image = user?.image || profile?.picture
          if (name) existingUser.name = name
          if (image) existingUser.profilepic = image

          // ✅ If they chose creator at signup, upgrade
          if (signupRole === "creator" && existingUser.role !== "creator") {
            existingUser.role = "creator"
          }

          // If role missing, set it
          if (!existingUser.role) existingUser.role = roleToSave

          await existingUser.save()
        }

        // ✅ Clear cookie after use
        cookieStore.set("signup_role", "", { path: "/", maxAge: 0 })

        return true
      } catch (err) {
        console.error("NextAuth signIn error:", err)
        return false
      }
    },

    async jwt({ token, user }) {
      try {
        // ✅ take from returned "user" immediately (helps instant session hydration)
        if (user?.email) token.email = user.email
        if (user?.username) token.username = user.username
        if (user?.role) token.role = user.role
        if (user?.name) token.name = user.name
        if (user?.image) token.image = user.image

        await connectDb()

        if (token?.email) {
          const dbUser = await User.findOne({ email: token.email }).lean()
          if (dbUser) {
            token.username = dbUser.username
            token.role = dbUser.role
            token.name = dbUser.name || ""
            token.image = dbUser.profilepic || ""

            // ✅ supporter completion flag
            if (dbUser.role === "supporter") {
              const s = await Supporter.findOne({ userId: dbUser._id }).lean()
              token.supporterComplete = Boolean(s?.isComplete)
            } else {
              token.supporterComplete = true
            }
          }
        }
      } catch (e) {
        console.error("JWT callback error:", e)
      }

      return token
    },

    async session({ session, token }) {
      if (session?.user) {
        session.user.email = token.email
        session.user.username = token.username
        session.user.role = token.role
        session.user.name = token.name
        session.user.image = token.image
        session.user.supporterComplete = token.supporterComplete
      }
      return session
    },

    // ✅ IMPORTANT: default to "/" (NOT "/dashboard")
    async redirect({ url, baseUrl }) {
      if (url.startsWith("/")) return `${baseUrl}${url}`
      if (new URL(url).origin === baseUrl) return url
      return `${baseUrl}/`
    },
  },
}

const handler = NextAuth(authOptions)
export { handler as GET, handler as POST }
