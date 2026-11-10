import "server-only";

import { cookies } from "next/headers";
import { cache } from "react";

import type { UserProfile } from "../env";
import { verifyCredential } from "./credential";
import { sessionCookieDomain } from "./session-cookie-domain";
import { tenantSelectionHint, TENANT_SELECTION_COOKIE } from "./tenant-selection";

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
  workspaceId: string;
  profile: UserProfile;
}

const resolveSessionCredential = cache(async (credential: string, selectionCookie?: string): Promise<SessionPayload | null> => {
  const selection = await tenantSelectionHint(selectionCookie, credential);
  const verified = await verifyCredential(credential, selection);
  if (!verified.ok) return null;
  return { userId: verified.userId, tenantId: verified.tenantId, workspaceId: verified.workspaceId, profile: verified.profile };
});

export async function getSession(): Promise<SessionPayload | null> {
  const jar = await cookies();
  for (const name of SESSION_COOKIE_CANDIDATES) {
    const credential = jar.get(name)?.value;
    if (credential) {
      const session = await resolveSessionCredential(credential, jar.get(TENANT_SELECTION_COOKIE)?.value);
      if (session) return session;
    }
  }
  return null;
}

/** Forward only a credential that Gateway itself has verified. */
export async function getGatewaySessionCredential(): Promise<string | null> {
  const jar = await cookies();
  for (const name of SESSION_COOKIE_CANDIDATES) {
    const credential = jar.get(name)?.value;
    if (credential && await resolveSessionCredential(credential, jar.get(TENANT_SELECTION_COOKIE)?.value)) return credential;
  }
  return null;
}

/** Clear the shared browser credential when the customer signs out here. */
export async function destroySession(): Promise<void> {
  const jar = await cookies();
  const domain = sessionCookieDomain();
  for (const name of [...SESSION_COOKIE_CANDIDATES, TENANT_SELECTION_COOKIE]) {
    jar.set(name, "", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      ...(domain ? { domain } : {}),
      maxAge: 0,
    });
  }
}

/**
 * Resolve the caller for an API route: One Auth session cookie first, then a
 * bearer credential, then a bearer API key whose tenant is bound on the key
 * record.
 */
export interface RequestActor {
  userId: string;
  tenantId: string;
  workspaceId?: string;
  profile: UserProfile;
  via: "session" | "api-key";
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
      const bearer = await resolveSessionCredential(token, (await cookies()).get(TENANT_SELECTION_COOKIE)?.value);
      if (bearer) return { ...bearer, via: "session" };
    }
  }

  return null;
}
