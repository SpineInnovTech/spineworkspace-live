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
  return {
    configured: present.length > 0,
    missing: present.length > 0 ? [] : [...IDENTITY_AUTHORITY_KEYS],
  };
}

const DEFAULT_RETURN = "/workspace/my-work";

function withNext(path: string, returnTo?: string | null): string {
  const next = normalizeReturnTo(returnTo) ?? DEFAULT_RETURN;
  return `${webAppOrigin()}${path}?next=${encodeURIComponent(next)}`;
}

export function platformSignInUrl(returnTo?: string | null): string {
  return withNext("/login", returnTo);
}

export function platformSignUpUrl(returnTo?: string | null): string {
  return withNext("/signup", returnTo);
}

export function platformInvitationUrl(token: string, returnTo?: string | null): string {
  const next = normalizeReturnTo(returnTo) ?? DEFAULT_RETURN;
  return `${webAppOrigin()}/invitations/accept?token=${encodeURIComponent(token)}&next=${encodeURIComponent(next)}`;
}

export function platformConsentUrl(returnTo?: string | null): string {
  return withNext("/one-access/consent", returnTo);
}
