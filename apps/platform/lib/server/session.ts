import "server-only";

import { cookies } from "next/headers";
import { cache } from "react";

import type { UserProfile } from "../env";
import { verifyCredential } from "./credential";

export { verifyCredential };

/**
 * Platform session reader.
 *
 * Platform does not authenticate anyone and does not issue sessions. One Auth
 * (the workspace app's /login and /api/auth/session) signs the user in and sets
 * the `iw_session` cookie, which carries the Neon Auth session JWT. Platform
 * reads that credential and asks the Gateway who it belongs to. Identity,
 * tenant and profile come from the Gateway, never from the browser or from a
 * Platform-signed token.
 *
 * `DS` is a legacy cookie name that One Auth still accepts on read.
 */

export const SESSION_COOKIE_CANDIDATES = ["iw_session", "DS"] as const;

export interface SessionPayload {
  userId: string;
  tenantId: string;
  profile: UserProfile;
}

const resolveSessionCredential = cache(async (credential: string): Promise<SessionPayload | null> => {
  const verified = await verifyCredential(credential);
  if (!verified.ok) return null;
  return { userId: verified.userId, tenantId: verified.tenantId, profile: verified.profile };
});

export async function getSession(): Promise<SessionPayload | null> {
  const jar = await cookies();
  for (const name of SESSION_COOKIE_CANDIDATES) {
    const credential = jar.get(name)?.value;
    if (credential) return resolveSessionCredential(credential);
  }
  return null;
}

/**
 * Resolve the caller for an API route: One Auth session cookie first, then a
 * bearer credential, then a bearer API key whose tenant is bound on the key
 * record.
 */
export interface RequestActor {
  userId: string;
  tenantId: string;
  profile: UserProfile;
  via: "session" | "api-key" | "preview-default";
  scopes?: readonly string[];
}

export async function resolveActor(request: Request): Promise<RequestActor | null> {
  const session = await getSession();
  if (session) {
    return { ...session, via: "session" };
  }

  const auth = request.headers.get("authorization");
  if (auth?.startsWith("Bearer ")) {
    const token = auth.slice("Bearer ".length).trim();
    if (token.startsWith("iw_")) {
      const { verifyApiKeyBySecret } = await import("./api-keys");
      const verified = verifyApiKeyBySecret(token);
      if (verified) {
        return {
          userId: `key:${verified.keyId}`,
          tenantId: verified.tenantId,
          profile: "integrator",
          via: "api-key",
          scopes: verified.scopes,
        };
      }
    } else if (token) {
      const bearer = await resolveSessionCredential(token);
      if (bearer) return { ...bearer, via: "session" };
    }
  }

  // Local dev / test fallback when running outside production
  const tenantIdHeader = request.headers.get("x-tenant-id");
  if (tenantIdHeader && process.env.NODE_ENV !== "production") {
    return {
      userId: "local-dev-user",
      tenantId: tenantIdHeader,
      profile: "admin",
      via: "preview-default",
    };
  }

  return null;
}
