import "server-only"
import { stackServerApp } from "@/stack/server"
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
 * Read the app role off a Stack user.
 * Roles are stored in Stack metadata (server metadata takes precedence over
 * client-read-only metadata), defaulting to "sales_rep".
 */
function resolveRole(user: {
  serverMetadata?: Record<string, unknown> | null
  clientReadOnlyMetadata?: Record<string, unknown> | null
}): UserRole {
  const role =
    (user.serverMetadata?.role as UserRole | undefined) ||
    (user.clientReadOnlyMetadata?.role as UserRole | undefined)
  return role || "sales_rep"
}

/**
 * Get the current Stack Auth session.
 * Returns null if not authenticated.
 */
export async function getSession(): Promise<Session | null> {
  try {
    const user = await stackServerApp.getUser()

    if (!user) {
      return null
    }

    return {
      user: {
        id: user.id,
        email: user.primaryEmail || "",
        name: user.displayName || undefined,
        avatar: user.profileImageUrl || undefined,
        role: resolveRole(user),
      },
    }
  } catch (error) {
    console.error("[stack-auth] Error getting session:", error)
    return null
  }
}

/**
 * Get current user ID or throw if not authenticated.
 */
export async function requireAuth(): Promise<string> {
  const user = await stackServerApp.getUser()

  if (!user) {
    throw new Error("Unauthorized")
  }

  return user.id
}

/**
 * Get current user with all details or throw if not authenticated.
 */
export async function requireUser(): Promise<Session["user"]> {
  const session = await getSession()

  if (!session?.user) {
    throw new Error("Unauthorized")
  }

  return session.user
}

/**
 * Get user's role (for the L1 projection system).
 * Returns the role from Stack metadata, or default "sales_rep".
 */
export async function getUserRole(): Promise<UserRole> {
  const session = await getSession()
  return session?.user?.role || "sales_rep"
}
