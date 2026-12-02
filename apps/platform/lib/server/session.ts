import "server-only";

import { cookies } from "next/headers";
import { cache } from "react";

import type { UserProfile } from "../env";
import {
  CONSOLE_CREDENTIAL_COOKIE,
  CONSOLE_STATE_COOKIE,
  consoleCookieOptions,
  isChangeRequest,
  isRecentSignIn,
  readConsoleSession,
  type ConsoleSessionState,
} from "./console-session";
import { verifyCredential } from "./credential";
import { tenantSelectionHint, TENANT_SELECTION_COOKIE } from "./tenant-selection";

export { verifyCredential };

/**
 * Platform session reader (ADR-2026-11-20-01).
 *
 * The Console has its own administrator sign-in (`/login`) and its own
 * host-only session; a Workbench session never opens it. The session holds a
 * One Auth credential that the Gateway verifies on every request, so
 * identity, tenant and profile still come from the Gateway, never from the
 * browser. The Console admits every verified organization member; the Gateway
 * still decides membership and role, never the browser (ADR-2026-12-02-01).
 */

export interface SessionPayload {
  userId: string;
  tenantId: string;
  workspaceId: string;
  profile: UserProfile;
}

/** Bearer API callers (not browsers) may still name a Web-signed organization. */
const resolveBearerCredential = cache(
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

interface VerifiedConsoleSession {
  session: SessionPayload;
  credential: string;
  state: ConsoleSessionState;
}

const getVerifiedCookieSession = cache(async (): Promise<VerifiedConsoleSession | null> => {
  const consoleSession = await readConsoleSession();
  if (!consoleSession) return null;
  const { credential, state } = consoleSession;
  const verified = await verifyCredential(credential, { principalId: state.principalId, tenantId: state.tenantId });
  if (!verified.ok || (verified.profile !== "admin" && verified.profile !== "member")) return null;
  return {
    session: {
      userId: verified.userId,
      tenantId: verified.tenantId,
      workspaceId: verified.workspaceId,
      profile: verified.profile,
    },
    credential,
    state,
  };
});

export async function getSession(): Promise<SessionPayload | null> {
  return (await getVerifiedCookieSession())?.session ?? null;
}

/** The verified Console session with its sign-in times, for the session API. */
export async function getConsoleSession(): Promise<VerifiedConsoleSession | null> {
  return getVerifiedCookieSession();
}

/** Forward only a credential that Gateway itself has verified. */
export async function getGatewaySessionCredential(request?: Request): Promise<string | null> {
  if (request) return (await resolvedRequest(request))?.credential ?? null;
  return (await getVerifiedCookieSession())?.credential ?? null;
}

/** End the Console session. The Workbench session, if any, is not touched. */
export async function destroySession(): Promise<void> {
  const jar = await cookies();
  for (const name of [CONSOLE_CREDENTIAL_COOKIE, CONSOLE_STATE_COOKIE]) {
    jar.set(name, "", consoleCookieOptions(0));
  }
}

/**
 * Resolve the caller using a verified One Auth cookie or bearer credential.
 * The legacy local API-key seam is closed until a durable key owner exists.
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

/**
 * True when a verified Console session exists but its sign-in is too old to
 * make this change. Routes answer 401 either way; the client uses this to ask
 * for a fresh sign-in instead of reporting a lost session.
 */
export async function reauthenticationRequired(request: Request): Promise<boolean> {
  if (!isChangeRequest(request)) return false;
  const verified = await getVerifiedCookieSession();
  return Boolean(verified && !isRecentSignIn(verified.state));
}

/** The one refusal for a member who attempts a change (ADR-2026-12-02-01). */
export const CHANGE_AUTHORITY_MESSAGE = "Requires an organization owner or admin";

/**
 * True when a verified Console session exists, the request is a change, and
 * the session is not an administrator. Mirrors `reauthenticationRequired`: a
 * member is refused by role, not by the age of their sign-in.
 */
export async function changeAuthorityRequired(request: Request): Promise<boolean> {
  if (!isChangeRequest(request)) return false;
  const verified = await getVerifiedCookieSession();
  return Boolean(verified && verified.session.profile !== "admin");
}

async function verifyRequest(request: Request): Promise<VerifiedRequest | null> {
  const verified = await getVerifiedCookieSession();
  if (verified) {
    if (isChangeRequest(request)) {
      // A member never changes the organization; an admin needs a recent sign-in.
      if (verified.session.profile !== "admin") return null;
      if (!isRecentSignIn(verified.state)) return null;
    }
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
      const bearer = await resolveBearerCredential(
        token,
        (await cookies()).get(TENANT_SELECTION_COOKIE)?.value
      );
      if (bearer) return { actor: { ...bearer, via: "session" }, credential: token };
    }
  }

  return null;
}
