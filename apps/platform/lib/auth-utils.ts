/**
 * Shared auth utilities for the IntegrateWise microfrontend architecture.
 *
 * These helpers are used by the platform and can be copied into zone repos
 * (iw-spine-network-mcp, iw-one-auth-ecosystem) to ensure consistent behavior.
 */

/**
 * Origins that are allowed as `returnTo` targets after authentication.
 * Prevents open-redirect attacks.
 */
const ALLOWED_ORIGINS = [
  'https://integratewise.ai',
  'https://www.integratewise.ai',
  'https://spineworkspace.com',
  'https://www.spineworkspace.com',
] as const

/**
 * Validate a `returnTo` URL to prevent open redirects.
 *
 * Allows:
 *   - Same-origin paths starting with `/` (but not `//`)
 *   - Full URLs on the ALLOWED_ORIGINS list
 *
 * Returns `/` for anything else.
 */
export function getSafeReturnTo(value: string | null | undefined): string {
  if (!value) return '/'

  // Same-origin path — must start with / but not //
  if (value.startsWith('/') && !value.startsWith('//')) {
    return value
  }

  // Full URL — must be on the allowlist
  try {
    const url = new URL(value)
    if (ALLOWED_ORIGINS.some((origin) => url.origin === origin)) {
      return value
    }
  } catch {
    // Not a valid URL
  }

  return '/'
}

/**
 * Build the platform API URL for a given path.
 *
 * When the browser is on `integratewise.ai`, relative paths work because
 * the platform serves `/api/*` directly. When on a Vercel preview or
 * direct zone URL, we need the absolute platform origin.
 */
export function getPlatformApiUrl(path: string): string {
  if (
    typeof window !== 'undefined' &&
    (window.location.hostname === 'integratewise.ai' ||
      window.location.hostname.endsWith('.integratewise.ai'))
  ) {
    return path
  }

  const origin = process.env.NEXT_PUBLIC_PLATFORM_ORIGIN
  if (!origin) {
    // Fallback for local development
    if (process.env.NODE_ENV !== 'production') {
      return `http://localhost:3000${path}`
    }
    throw new Error('NEXT_PUBLIC_PLATFORM_ORIGIN is not configured')
  }

  return new URL(path, origin).toString()
}

/**
 * Fetch the current session from the platform.
 * Returns null when unauthenticated.
 */
export async function fetchSession(): Promise<{
  authenticated: boolean
  userId?: string
  tenantId?: string
  profile?: string
  via?: string
} | null> {
  try {
    const res = await fetch(getPlatformApiUrl('/api/v1/auth/session'), {
      credentials: 'include',
      cache: 'no-store',
    })
    if (!res.ok) return { authenticated: false }
    return await res.json()
  } catch {
    return null
  }
}

/**
 * Exchange a provider credential for a shared session cookie.
 */
export async function exchangeCredential(
  credential: string,
  returnTo?: string,
): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch(getPlatformApiUrl('/api/v1/auth/session'), {
      method: 'POST',
      credentials: 'include',
      cache: 'no-store',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ credential, returnTo }),
    })
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      return { ok: false, error: data.error ?? `Session issuance failed (${res.status})` }
    }
    return { ok: true }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Network error' }
  }
}

/**
 * Sign out — clears the shared session cookie.
 */
export async function signOut(): Promise<void> {
  try {
    await fetch(getPlatformApiUrl('/api/v1/auth/session'), {
      method: 'DELETE',
      credentials: 'include',
      cache: 'no-store',
    })
  } catch {
    // Best-effort — the cookie will expire naturally
  }
}
