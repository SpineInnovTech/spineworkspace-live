import "server-only"
import { session } from "@descope/nextjs-sdk/server"
import type { UserRole } from "@/lib/workbench-projections"

export interface Session {
  user: {
    id: string
    email: string
    name?: string
    avatar?: string
    role?: UserRole
  }
}

/**
 * Get the current Descope session.
 * Returns null if not authenticated. Requires `authMiddleware` (middleware.ts)
 * to have run for the request.
 */
export async function getSession(): Promise<Session | null> {
  try {
    const authInfo = await session()

    if (!authInfo) {
      return null
    }

    const token = authInfo.token
    const roles = token.roles as string[] | undefined

    return {
      user: {
        id: token.sub || "",
        email: (token.email as string | undefined) || "",
        name: (token.name as string | undefined) || undefined,
        avatar: (token.picture as string | undefined) || undefined,
        role: (roles?.[0] as UserRole) || "sales_rep",
      },
    }
  } catch (error) {
    console.error("[descope-auth] Error getting session:", error)
    return null
  }
}

/**
 * Get current user ID or throw if not authenticated.
 */
export async function requireAuth(): Promise<string> {
  const authInfo = await session()

  if (!authInfo?.token.sub) {
    throw new Error("Unauthorized")
  }

  return authInfo.token.sub
}

/**
 * Get current user with all details or throw if not authenticated.
 */
export async function requireUser(): Promise<Session["user"]> {
  const s = await getSession()

  if (!s?.user) {
    throw new Error("Unauthorized")
  }

  return s.user
}

/**
 * Get user's role (for the L1 projection system).
 * Returns the role from the session's roles claim, or default "sales_rep".
 */
export async function getUserRole(): Promise<UserRole> {
  const s = await getSession()
  return s?.user?.role || "sales_rep"
}
