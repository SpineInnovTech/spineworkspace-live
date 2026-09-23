/**
 * Platform session seam (server-side).
 *
 * `iw_session` is the canonical platform session cookie. It carries the
 * Descope session JWT (the sole identity authority) — or, on non-Descope
 * environments, a gateway-issued JWT. The browser never authors tenant,
 * user, role, or organization: the Gateway resolves the principal from
 * this credential on every call.
 *
 * `DS` is the Descope Web SDK's own session cookie — accepted here so
 * server-side forwards work even before `iw_session` is (re)established.
 */

export const PLATFORM_SESSION_COOKIE = "iw_session";
const SESSION_COOKIE_CANDIDATES = [PLATFORM_SESSION_COOKIE, "DS"] as const;

/** Read a single cookie value out of a raw `Cookie` header. */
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
 * Resolve the bearer credential for a Gateway call from an incoming request's
 * headers. An explicit `Authorization` header always wins; otherwise the
 * session cookie is promoted to a Bearer token. Returns null when no
 * credential is present — callers must fail closed.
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

/** True when the request carries any usable session credential. */
export function hasSessionCredential(incoming: Headers): boolean {
  return bearerFromRequestHeaders(incoming) !== null;
}
