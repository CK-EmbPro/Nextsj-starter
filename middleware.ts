import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { i18nConfig } from "@/i18n/config"

/**
 * Middleware for locale routing and security headers
 */

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Check if the pathname is exactly "/" (root)
  if (pathname === "/") {
    // Redirect to default locale
    const defaultLocale = i18nConfig.defaultLanguage
    const url = request.nextUrl.clone()
    url.pathname = `/${defaultLocale}`
    return NextResponse.redirect(url)
  }

  // Check if pathname doesn't start with a locale
  const pathnameHasLocale = i18nConfig.supportedLanguages.some(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  )

  if (!pathnameHasLocale && !pathname.startsWith("/_next") && !pathname.startsWith("/api")) {
    // Redirect to default locale with the current path
    const defaultLocale = i18nConfig.defaultLanguage
    const url = request.nextUrl.clone()
    url.pathname = `/${defaultLocale}${pathname}`
    return NextResponse.redirect(url)
  }

  // Add security headers
  const response = NextResponse.next()
  response.headers.set("X-Content-Type-Options", "nosniff")
  response.headers.set("X-Frame-Options", "DENY")
  response.headers.set("X-XSS-Protection", "1; mode=block")
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin")

  return response
}

// Configure which routes the middleware runs on
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder files
     */
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
}
