"use client"
import { SessionProvider } from "next-auth/react"

export default function SessionWrapper({ children }) {
  return (
    <SessionProvider refetchOnWindowFocus refetchInterval={0}>
      {children}
    </SessionProvider>
  )
}
