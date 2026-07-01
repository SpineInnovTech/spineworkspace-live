import { authMiddleware } from "@descope/nextjs-sdk/server"

export default authMiddleware({
  projectId: process.env.NEXT_PUBLIC_DESCOPE_PROJECT_ID,
  redirectUrl: "/login",
  publicRoutes: [
    "/",
    "/workspace/*",
    "/demo/*",
    "/login",
    "/login/*",
    "/signup",
    "/signup/*",
    "/signup-success/*",
    "/auth/*",
    "/api/public/*",
    "/api/webhooks/*",
    "/public-demo/*",
    "/architecture-explorer/*",
    "/api/gateway/user",
  ],
})

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
}
