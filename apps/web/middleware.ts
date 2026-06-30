import { type NextRequest, NextResponse, type NextFetchEvent } from "next/server"

const hasClerkKey = !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY

// Dynamically import clerk middleware only when the key is present
async function buildMiddleware() {
  if (!hasClerkKey) {
    return (_req: NextRequest) => NextResponse.next()
  }
  const { clerkMiddleware, createRouteMatcher } = await import("@clerk/nextjs/server")

  const isPublicRoute = createRouteMatcher([
    "/",
    "/workspace(.*)",
    "/handler(.*)",
    "/demo(.*)",
    "/login(.*)",
    "/signup(.*)",
    "/signup-success(.*)",
    "/auth(.*)",
    "/api/public(.*)",
    "/api/webhooks(.*)",
    "/public-demo(.*)",
    "/architecture-explorer(.*)",
  ])

  return clerkMiddleware(async (auth, request) => {
    if (!isPublicRoute(request)) {
      await auth.protect()
    }
  })
}

const middlewarePromise = buildMiddleware()

export default async function middleware(request: NextRequest, event: NextFetchEvent) {
  const handler = await middlewarePromise
  return handler(request, event)
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
}
