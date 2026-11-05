/**
 * Platform session seam (server-side) for the activation app.
 *
 * `iw_session` is the canonical platform session cookie carrying the Neon Auth
 * session JWT. The browser never authors tenant, user, role, or workspace: the
 * Gateway resolves the principal from this credential. `DS` remains a legacy
 * cookie name accepted by readers.
 *
 * Mirrors apps/web/lib/session.ts so both surfaces promote the same credential.
 */

export const PLATFORM_SESSION_COOKIE = "iw_session";
const SESSION_COOKIE_CANDIDATES = [PLATFORM_SESSION_COOKIE, "DS"] as const;

export function readCookieValue(
  cookieHeader: string | null | undefined,
  name: string
): string | null {
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(";")) {
    const eq = part.indexOf("=");
    if (eq === -1) continue;
    if (part.slice(0, eq).trim() === name) {
      const value = part.slice(eq + 1).trim();
      return value ? decodeURIComponent(value) : null;
    }
  }
  return null;
}

/**
 * Resolve the bearer credential for a Gateway call. An explicit `Authorization`
 * header always wins; otherwise the session cookie is promoted to a Bearer
 * token. Returns null when no credential is present — callers must fail closed.
 */
export function bearerFromRequestHeaders(incoming: Headers): string | null {
  const explicit = incoming.get("authorization");
  if (explicit) return explicit.startsWith("Bearer ") ? explicit : `Bearer ${explicit}`;

  const cookieHeader = incoming.get("cookie");
  for (const name of SESSION_COOKIE_CANDIDATES) {
    const token = readCookieValue(cookieHeader, name);
    if (token) return `Bearer ${token}`;
  }
  return null;
}
