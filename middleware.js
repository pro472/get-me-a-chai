import { NextResponse } from "next/server"
import { getToken } from "next-auth/jwt"

export async function middleware(req) {
  const { pathname } = req.nextUrl

  // ✅ Allow Next.js internals + ALL api routes + static assets + public files
  if (
    pathname.startsWith("/api") ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api/auth") ||
    pathname === "/favicon.ico" ||
    pathname === "/robots.txt" ||
    pathname === "/sitemap.xml" ||
    /\.(?:png|jpg|jpeg|gif|webp|svg|ico|css|js|map|txt|woff|woff2|ttf)$/.test(pathname)
  ) {
    return NextResponse.next()
  }

  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET })

  // Not logged in: protect supporter/creator areas
  if (!token) {
    if (pathname.startsWith("/supporter") || pathname.startsWith("/dashboard")) {
      const url = req.nextUrl.clone()
      url.pathname = "/login"
      return NextResponse.redirect(url)
    }
    return NextResponse.next()
  }

  const role = token.role
  const supporterComplete = token.supporterComplete

  // ✅ Creator dashboard: only creators
  if (pathname.startsWith("/dashboard")) {
    if (role !== "creator") {
      const url = req.nextUrl.clone()
      url.pathname = "/"
      return NextResponse.redirect(url)
    }
  }

  // ✅ Supporter area: only supporters
  if (pathname.startsWith("/supporter")) {
    if (role !== "supporter") {
      const url = req.nextUrl.clone()
      url.pathname = "/"
      return NextResponse.redirect(url)
    }
  }

  // ✅ If supporter profile incomplete, force page navigation to profile setup
  if (role === "supporter" && supporterComplete === false) {
    if (pathname !== "/supporter/profile") {
      const url = req.nextUrl.clone()
      url.pathname = "/supporter/profile"
      return NextResponse.redirect(url)
    }
  }

  return NextResponse.next()
}

export const config = {
  // ✅ Middleware runs only on page routes, never on /api or next static/image
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
}
