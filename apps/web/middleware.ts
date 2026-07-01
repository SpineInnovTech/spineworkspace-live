import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server"
import { type NextRequest } from "next/server"

const hasClerkKey = !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY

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
  "/api/gateway/user",  // Add this to public routes for now
])

export default clerkMiddleware(async (auth, request: NextRequest) => {
  if (!hasClerkKey) {
    return
  }

  if (!isPublicRoute(request)) {
    await auth.protect()
  }
})

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
}
