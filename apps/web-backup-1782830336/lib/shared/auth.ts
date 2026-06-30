/**
 * lib/shared/auth.ts
 *
 * Shared auth contract consumed by all independent application projections.
 * Each app calls these functions independently — there is no cross-app session sharing
 * at the UI layer. The backend enforces org-scoped access.
 *
 * Implements provider-agnostic auth: Supabase (default), Clerk (enterprise).
 * Provider is resolved from NEXT_PUBLIC_AUTH_PROVIDER env var.
 */

import type { AuthSession, AuthState, IWUser } from "./types"

// ─── Provider resolution ──────────────────────────────────────────────────────

type AuthProvider = "supabase" | "clerk" | "mock"

function resolveAuthProvider(): AuthProvider {
  const env = process.env.NEXT_PUBLIC_AUTH_PROVIDER
  if (env === "clerk") return "clerk"
  if (env === "mock") return "mock"
  return "supabase"
}

// ─── Token store (in-memory, SSR-safe) ───────────────────────────────────────

let _session: AuthSession | null = null

export function getStoredSession(): AuthSession | null {
  return _session
}

export function setStoredSession(session: AuthSession | null): void {
  _session = session
}

// ─── Auth contract ────────────────────────────────────────────────────────────

export interface AuthContract {
  getUser(): Promise<IWUser | null>
  getSession(): Promise<AuthSession | null>
  signIn(email: string, password: string): Promise<{ user: IWUser; session: AuthSession }>
  signOut(): Promise<void>
  refreshSession(): Promise<AuthSession | null>
  provider: AuthProvider
}

/**
 * Returns the auth contract for the current provider.
 * Each independent app calls this to get its own auth instance —
 * they share the same provider but never share session state across apps.
 */
export function getAuthContract(): AuthContract {
  const provider = resolveAuthProvider()

  return {
    provider,

    async getUser(): Promise<IWUser | null> {
      const session = getStoredSession()
      if (!session) return null

      try {
        const res = await fetch("/api/auth/me", {
          headers: { Authorization: `Bearer ${session.accessToken}` },
        })
        if (!res.ok) return null
        return res.json() as Promise<IWUser>
      } catch {
        return null
      }
    },

    async getSession(): Promise<AuthSession | null> {
      return getStoredSession()
    },

    async signIn(email: string, password: string) {
      const res = await fetch("/api/auth/sign-in", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, provider }),
      })

      if (!res.ok) {
        const err = await res.json().catch(() => ({ message: "Sign in failed" }))
        throw new Error(err.message ?? "Sign in failed")
      }

      const { user, session } = await res.json() as { user: IWUser; session: AuthSession }
      setStoredSession(session)
      return { user, session }
    },

    async signOut(): Promise<void> {
      const session = getStoredSession()
      if (session) {
        await fetch("/api/auth/sign-out", {
          method: "POST",
          headers: { Authorization: `Bearer ${session.accessToken}` },
        }).catch(() => {/* best-effort */})
      }
      setStoredSession(null)
    },

    async refreshSession(): Promise<AuthSession | null> {
      const session = getStoredSession()
      if (!session) return null

      try {
        const res = await fetch("/api/auth/refresh", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refreshToken: session.refreshToken }),
        })
        if (!res.ok) {
          setStoredSession(null)
          return null
        }
        const next = await res.json() as AuthSession
        setStoredSession(next)
        return next
      } catch {
        setStoredSession(null)
        return null
      }
    },
  }
}

// ─── Convenience: build initial AuthState from current session ────────────────

export async function resolveInitialAuthState(): Promise<AuthState> {
  const contract = getAuthContract()
  try {
    const [user, session] = await Promise.all([contract.getUser(), contract.getSession()])
    return { user, session, loading: false, error: null }
  } catch (err) {
    return { user: null, session: null, loading: false, error: String(err) }
  }
}
