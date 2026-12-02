/**
 * Where One Auth is allowed to send a person after authentication.
 *
 * An identity application that redirects to whatever `?redirect_url=` says is an open redirect: an attacker sends a
 * colleague a real `auth.spineworkspace.com` link that lands on their own domain, and the session looks legitimate.
 * Destinations are therefore an explicit registry, matched on the exact origin, never a prefix or a wildcard.
 */

export const ALLOWED_DESTINATIONS = [
  "https://cs.spineworkspace.com",
  "https://app.spineworkspace.com",
  "https://ai.spineworkspace.com",
  "https://fabric.spineworkspace.com",
  "https://platform.spineworkspace.com",
  "https://admin.spineworkspace.com",
  "https://docs.spineworkspace.com",
  "https://spineworkspace.com",
] as const;

/** Default landing place for a signed-in person who asked for nothing in particular. */
export const DEFAULT_DESTINATION = "https://cs.spineworkspace.com";

/**
 * Resolve a requested destination. Only an exact origin from the registry is accepted; anything else - a lookalike
 * host, a userinfo trick (`https://cs.spineworkspace.com@evil.test`), a protocol other than https, a path-only value -
 * falls back to the default instead of being echoed back.
 */
export function resolveDestination(requested: string | null | undefined): string {
  if (!requested) return DEFAULT_DESTINATION;
  let url: URL;
  try {
    url = new URL(requested);
  } catch {
    return DEFAULT_DESTINATION;
  }
  if (url.protocol !== "https:") return DEFAULT_DESTINATION;
  if (url.username || url.password) return DEFAULT_DESTINATION;
  const origin = url.origin;
  return (ALLOWED_DESTINATIONS as readonly string[]).includes(origin) ? origin + url.pathname + url.search : DEFAULT_DESTINATION;
}

/** The Clerk sign-in URL for a destination, built from the issuer. No SDK needed for a redirect. */
export function clerkSignInUrl(issuer: string, destination: string): string {
  const base = issuer.replace(/\/$/, "");
  return `${base}/sign-in?redirect_url=${encodeURIComponent(destination)}`;
}
