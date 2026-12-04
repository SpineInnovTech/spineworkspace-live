import "server-only";

import seed from "./default-admin.seed.json";

/**
 * Development seed credential.
 *
 * A known local admin is a normal dev convenience — it is what `createsuperuser` and every framework's bootstrap seed
 * gives you — and it is committed deliberately so a fresh clone can sign in without ceremony. It is only safe because
 * of the three rules below, enforced here rather than left to discipline:
 *
 *  1. **Every reader refuses production.** `devCredentialsEnabled()` throws when `NODE_ENV=production`, so a deploy that
 *     inherits the seed cannot authenticate anyone with it.
 *  2. **Overridable per machine.** `SPINE_DEV_ADMIN_EMAIL` / `SPINE_DEV_ADMIN_PASSWORD` win over the committed values,
 *     so a shared machine does not need the default.
 *  3. **Never a session.** These are compared by the dev sign-in path only; no Gateway call, cookie or handoff accepts
 *     them, and the viewer they produce is marked `synthetic`.
 *
 * If this file ever needs to be used somewhere production can reach, that is the signal to build real identity instead.
 */

export interface DevCredentials {
  email: string;
  password: string;
  displayName: string;
  profile: "admin" | "operator" | "integrator";
  tenantId: string;
  workspaceId: string;
}

export const DEV_SEED: DevCredentials = {
  email: process.env.SPINE_DEV_ADMIN_EMAIL ?? seed.email,
  password: process.env.SPINE_DEV_ADMIN_PASSWORD ?? seed.password,
  displayName: seed.displayName,
  profile: seed.profile as DevCredentials["profile"],
  tenantId: seed.tenantId,
  workspaceId: seed.workspaceId,
};

/** Throws in production — the seed must be unreachable from a deployed console. */
export function assertDevCredentialsAllowed(): void {
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "Development seed credentials were read in a production process. The dev admin must never authenticate a deployed console."
    );
  }
}

export function devCredentialsEnabled(): boolean {
  assertDevCredentialsAllowed();
  return true;
}

/** Constant-time-ish comparison: length check first, then a diff accumulator, to avoid a trivial early exit. */
function sameSecret(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let index = 0; index < a.length; index += 1) diff |= a.charCodeAt(index) ^ b.charCodeAt(index);
  return diff === 0;
}

/** Verify a submitted email/password against the seed. Returns the seed identity, or null. Throws in production. */
export function verifyDevCredentials(email: string, password: string): DevCredentials | null {
  assertDevCredentialsAllowed();

  const emailMatches = email.trim().toLowerCase() === DEV_SEED.email.toLowerCase();
  const passwordMatches = sameSecret(password, DEV_SEED.password);
  return emailMatches && passwordMatches ? DEV_SEED : null;
}
