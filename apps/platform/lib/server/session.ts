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

const resolveSessionCredential = cache(
  async (credential: string, selectionCookie?: string): Promise<SessionPayload | null> => {
    const selection = await tenantSelectionHint(selectionCookie, credential);
    const verified = await verifyCredential(credential, selection);
    if (!verified.ok) return null;
    return {
      userId: verified.userId,
      tenantId: verified.tenantId,
      workspaceId: verified.workspaceId,
      profile: verified.profile,
    };
  }
);

async function getVerifiedCookieSession(): Promise<{
  session: SessionPayload;
  credential: string;
} | null> {
  const jar = await cookies();
  for (const name of SESSION_COOKIE_CANDIDATES) {
    const credential = jar.get(name)?.value;
    if (credential) {
      const session = await resolveSessionCredential(
        credential,
        jar.get(TENANT_SELECTION_COOKIE)?.value
      );
      if (session) return { session, credential };
    }
  }
  return null;
}

export async function getSession(): Promise<SessionPayload | null> {
  return (await getVerifiedCookieSession())?.session ?? null;
}

/** Forward only a credential that Gateway itself has verified. */
export async function getGatewaySessionCredential(request?: Request): Promise<string | null> {
  if (request) return (await resolvedRequest(request))?.credential ?? null;
  return (await getVerifiedCookieSession())?.credential ?? null;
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

type VerifiedRequest = { actor: RequestActor; credential: string | null };
// Route handlers do not share React's Server Component cache. Keep the exact
// verified actor/credential pair for this Request only, including failures.
// The credential never becomes part of a serialized actor or viewer.
const requestResolutions = new WeakMap<Request, Promise<VerifiedRequest | null>>();

function resolvedRequest(request: Request): Promise<VerifiedRequest | null> {
  const existing = requestResolutions.get(request);
  if (existing) return existing;
  const pending = verifyRequest(request);
  requestResolutions.set(request, pending);
  return pending;
}

export async function resolveActor(request: Request): Promise<RequestActor | null> {
  return (await resolvedRequest(request))?.actor ?? null;
}

async function verifyRequest(request: Request): Promise<VerifiedRequest | null> {
  const verified = await getVerifiedCookieSession();
  if (verified) {
    return { actor: { ...verified.session, via: "session" }, credential: verified.credential };
  }

  const auth = request.headers.get("authorization");
  if (auth?.startsWith("Bearer ")) {
    const token = auth.slice("Bearer ".length).trim();
    if (token.startsWith("iw_")) {
      const { verifyApiKeyBySecret } = await import("./api-keys");
      const verified = verifyApiKeyBySecret(token);
      if (verified) {
        return {
          actor: {
            userId: `key:${verified.keyId}`,
            tenantId: verified.tenantId,
            profile: "integrator",
            via: "api-key",
            scopes: verified.scopes,
          },
          credential: null,
        };
      }
    } else if (token) {
      const bearer = await resolveSessionCredential(
        token,
        (await cookies()).get(TENANT_SELECTION_COOKIE)?.value
      );
      if (bearer) return { actor: { ...bearer, via: "session" }, credential: token };
    }
  }

  return null;
}
