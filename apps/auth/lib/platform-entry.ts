/**
 * One Access entry portal.
 *
 * Neon Auth in the workspace app is the identity authority. This portal does
 * not mint a second credential and does not run a second sign-in widget: it
 * forwards to the platform surface with a validated return path, and reports
 * the identity authority as not configured when it is absent.
 *
 * The deployment configuration routes `auth.spineworkspace.com` to the
 * workspace app, so this portal is an entry and explanation surface — not a
 * parallel identity stack.
 */

import { normalizeReturnTo } from "@spineworkspace/contracts";
import { webAppOrigin } from "./web-app-origin";

const IDENTITY_AUTHORITY_KEYS = [
  "NEON_AUTH_URL",
  "NEON_AUTH_BASE_URL",
  "NEXT_PUBLIC_NEON_AUTH_URL",
] as const;

export interface IdentityAuthorityState {
  configured: boolean;
  /** Settings an operator must bind before sign-in can work. */
  missing: string[];
}

export function identityAuthorityState(
  env: Record<string, string | undefined> = process.env
): IdentityAuthorityState {
  const present = IDENTITY_AUTHORITY_KEYS.filter((key) => (env[key] ?? "").trim().length > 0);
  const origin = webAppOrigin(env);
  return {
    configured: present.length > 0 && Boolean(origin),
    missing: [
      ...(present.length > 0 ? [] : [...IDENTITY_AUTHORITY_KEYS]),
      ...(!origin ? ["WEB_APP_URL"] : []),
    ],
  };
}

const DEFAULT_RETURN = "/auth/platform?target=integrations";
function entryReturn(returnTo?: string | null) {
  const normalized = normalizeReturnTo(returnTo);
  if (
    !normalized ||
    normalized.length > 2048 ||
    normalized.includes("\\") ||
    [...normalized].some((char) => char.charCodeAt(0) < 32 || char.charCodeAt(0) === 127)
  )
    return DEFAULT_RETURN;
  try {
    const url = new URL(normalized, "https://entry.invalid");
    if (
      url.origin !== "https://entry.invalid" ||
      /(?:^|[&#])(?:token|access_token|session_token|credential|code)=/i.test(url.hash) ||
      [...url.searchParams.keys()].some((key) =>
        /^(token|access_token|session_token|credential|code)$/i.test(key)
      )
    )
      return DEFAULT_RETURN;
    return normalized;
  } catch {
    return DEFAULT_RETURN;
  }
}

function withNext(path: string, returnTo?: string | null): string {
  const next = entryReturn(returnTo),
    origin = webAppOrigin();
  return origin ? `${origin}${path}?next=${encodeURIComponent(next)}` : "#identity-unavailable";
}

export function platformSignInUrl(returnTo?: string | null): string {
  return withNext("/login", returnTo);
}

export function platformSignUpUrl(returnTo?: string | null): string {
  return withNext("/signup", returnTo);
}

export function platformInvitationUrl(token: string, returnTo?: string | null): string {
  const next = entryReturn(returnTo),
    origin = webAppOrigin();
  if (
    !origin ||
    !token ||
    token.length > 512 ||
    /\s/.test(token) ||
    [...token].some((char) => char.charCodeAt(0) < 32 || char.charCodeAt(0) === 127)
  )
    return "#invitation-unavailable";
  // Fragments are not sent in HTTP requests or provider callback URLs.
  return `${origin}/invitations/accept#${new URLSearchParams({ invitation: token, next })}`;
}

export function platformConsentUrl(returnTo?: string | null): string {
  return withNext("/one-access/consent", returnTo);
}
