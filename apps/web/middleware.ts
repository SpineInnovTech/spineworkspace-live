import { NextResponse, type NextRequest } from "next/server"

/**
 * Auth is handled by Stack Auth.
 *
 * Unlike Clerk, Stack Auth does not enforce protection in middleware — routes
 * and server components guard themselves via `stackServerApp.getUser()` /
 * `getSession()` (see `lib/stack-auth.ts`). This middleware is a passthrough
 * kept so future edge concerns (headers, redirects) have a single home.
 */
export function middleware(_request: NextRequest) {
  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
}
