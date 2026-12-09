import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { neonAuthBaseUrlFromEnv, verifyNeonAuthJwt } from "@spineworkspace/types";

import { consoleDestination } from "@/lib/console-login";
import {
  CONSOLE_CREDENTIAL_COOKIE,
  CONSOLE_SESSION_MAX_SECONDS,
  CONSOLE_STATE_COOKIE,
  consoleCookieOptions,
  credentialBinding,
  decodeConsoleState,
  encodeConsoleState,
  isRecentSignIn,
  stripBearer,
  type ConsoleSessionState,
} from "@/lib/server/console-session";
import { tenantChoices, verifyCredential } from "@/lib/server/credential";
import { allowFixtureProofSessionPost, verifyLocalConsoleFixtureJwt } from "@/lib/server/local-console-fixture";
import { getConsoleSession, resolveActor } from "@/lib/server/session";
import { resolvePlatformOwner } from "@/lib/server/viewer";

import { consolePath } from "@/lib/console-path";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const NO_STORE = { "Cache-Control": "private, no-store", Vary: "Cookie" } as const;
/** Renewal stops this close to the absolute end; the next step is a new sign-in. */
const RENEWAL_FLOOR_SECONDS = 120;

interface SignInBody {
  credential?: unknown;
  next?: unknown;
  tenantId?: unknown;
  intent?: unknown;
}

function json(body: unknown, status = 200): NextResponse {
  return NextResponse.json(body, { status, headers: NO_STORE });
}

function sameOrigin(request: Request, requireOrigin: boolean): boolean {
  const origin = request.headers.get("origin");
  if (request.headers.get("sec-fetch-site") === "cross-site") return false;
  if (!origin) return !requireOrigin;
  return origin === new URL(request.url).origin;
}

function ended(response: NextResponse): NextResponse {
  for (const name of [CONSOLE_CREDENTIAL_COOKIE, CONSOLE_STATE_COOKIE]) {
    response.cookies.set(name, "", consoleCookieOptions(0));
  }
  return response;
}

function validTenant(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.trim().length > 0 &&
    value.length <= 200 &&
    ![...value].some((character) => character.charCodeAt(0) < 32 || character.charCodeAt(0) === 127)
  );
}

/**
 * Administrator sign-in and renewal (ADR-2026-11-20-01).
 *
 *   POST { credential, next?, tenantId? }  sign in with a One Auth credential
 *   POST { credential, intent: "renewal" } replace an expiring credential; the
 *                                          sign-in time and absolute end stay
 *
 * The credential is a Neon Auth JWT, verified here against Neon Auth's keys
 * and then by the Gateway, which alone decides membership and role. Every
 * verified organization member receives a Console session; only an owner or
 * admin may change the organization (ADR-2026-12-02-01).
 */
export async function POST(request: Request) {
  if (!sameOrigin(request, true) && !allowFixtureProofSessionPost(request)) {
    return json({ error: "origin_rejected" }, 403);
  }
  if (request.headers.get("content-type")?.split(";", 1)[0].trim().toLowerCase() !== "application/json") {
    return json({ error: "json_required" }, 415);
  }
  let body: SignInBody;
  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return json({ error: "invalid_request" }, 400);
    body = parsed as SignInBody;
  } catch {
    return json({ error: "invalid_request" }, 400);
  }
  if (body.intent !== undefined && body.intent !== "renewal") return json({ error: "invalid_request" }, 400);
  if (body.next !== undefined && typeof body.next !== "string") return json({ error: "invalid_request" }, 400);
  if (body.tenantId !== undefined && !validTenant(body.tenantId)) return json({ error: "invalid_tenant_selection" }, 400);
  const renewal = body.intent === "renewal";
  if (typeof body.credential !== "string" || body.credential.length > 4096) return json({ error: "missing_credential" }, 400);
  const token = stripBearer(body.credential);
  if (token.split(".").length !== 3) return json({ error: "missing_credential" }, 400);

  const baseUrl = neonAuthBaseUrlFromEnv({
    NEON_AUTH_URL: process.env.NEON_AUTH_URL,
    NEON_AUTH_BASE_URL: process.env.NEON_AUTH_BASE_URL,
    NEXT_PUBLIC_NEON_AUTH_URL: process.env.NEXT_PUBLIC_NEON_AUTH_URL,
  });
  if (!baseUrl) return json({ error: "sign_in_unconfigured" }, 503);
  const env = {
    NEON_AUTH_URL: process.env.NEON_AUTH_URL,
    NEON_AUTH_BASE_URL: process.env.NEON_AUTH_BASE_URL,
    NEXT_PUBLIC_NEON_AUTH_URL: process.env.NEXT_PUBLIC_NEON_AUTH_URL,
  };
  const claims =
    (await verifyLocalConsoleFixtureJwt(token, env)) ?? (await verifyNeonAuthJwt(token, baseUrl));
  if (!claims?.sub || typeof claims.exp !== "number") {
    const response = json({ error: "credential_rejected" }, 401);
    return renewal ? ended(response) : response;
  }

  const now = Math.floor(Date.now() / 1000);
  let previous: ConsoleSessionState | null = null;
  if (renewal) {
    const jar = await cookies();
    const current = jar.get(CONSOLE_CREDENTIAL_COOKIE)?.value;
    previous = current ? await decodeConsoleState(jar.get(CONSOLE_STATE_COOKIE)?.value, current, now) : null;
    if (!previous || previous.principalId !== claims.sub || previous.expiresAt - now <= RENEWAL_FLOOR_SECONDS) {
      return ended(json({ error: "console_session_ended" }, 401));
    }
  }

  const requestedTenant = renewal ? previous!.tenantId : validTenant(body.tenantId) ? body.tenantId.trim() : null;
  const verified = await verifyCredential(
    token,
    requestedTenant ? { principalId: claims.sub, tenantId: requestedTenant } : null
  );
  if (!verified.ok) {
    if (!renewal && verified.status === 409) {
      const tenants = await tenantChoices(token);
      return tenants?.length
        ? json({ error: "tenant_selection_required", tenants }, 409)
        : json({ error: "identity_unavailable" }, 503);
    }
    const status = verified.status === 401 || verified.status === 403 ? verified.status : 503;
    const code = status === 401 ? "credential_rejected" : status === 403 ? "organization_access_denied" : "identity_unavailable";
    const response = json({ error: code }, status);
    return renewal && status !== 503 ? ended(response) : response;
  }
  if (verified.userId !== claims.sub) {
    const response = json({ error: "credential_rejected" }, 401);
    return renewal ? ended(response) : response;
  }
  if (verified.profile !== "admin" && verified.profile !== "member") {
    const response = json({ error: "console_admin_required", tenantId: verified.tenantId }, 403);
    return renewal ? ended(response) : response;
  }

  const signedInAt = previous?.signedInAt ?? now;
  const expiresAt = previous?.expiresAt ?? now + CONSOLE_SESSION_MAX_SECONDS;
  const credentialExpiresAt = Math.min(claims.exp, expiresAt);
  if (credentialExpiresAt <= now) return json({ error: "credential_rejected" }, 401);
  const state: ConsoleSessionState = {
    principalId: claims.sub,
    tenantId: verified.tenantId,
    credentialBinding: await credentialBinding(token),
    signedInAt,
    expiresAt,
    credentialExpiresAt,
  };
  let encoded: string;
  try {
    encoded = await encodeConsoleState(state);
  } catch {
    return json({ error: "sign_in_unconfigured" }, 503);
  }
  const platformOwner = resolvePlatformOwner(verified.profile, verified.tenantId);
  const response = json({
    authenticated: true,
    destination: consolePath(consoleDestination(typeof body.next === "string" ? body.next : null)),
    platformOwner,
    tenantId: verified.tenantId,
    signedInAt,
    credentialExpiresAt,
    sessionExpiresAt: expiresAt,
  });
  const maxAge = credentialExpiresAt - now;
  response.cookies.set(CONSOLE_CREDENTIAL_COOKIE, token, consoleCookieOptions(maxAge));
  response.cookies.set(CONSOLE_STATE_COOKIE, encoded, consoleCookieOptions(maxAge));
  return response;
}

/** The verified identity behind this request, with Console session times. */
export async function GET(request: Request) {
  const session = await getConsoleSession();
  if (session) {
    const { session: verified, state } = session;
    return json({
      authenticated: true,
      userId: verified.userId,
      tenantId: verified.tenantId,
      workspaceId: verified.workspaceId,
      profile: verified.profile,
      platformOwner: resolvePlatformOwner(verified.profile, verified.tenantId),
      via: "session",
      signedInAt: state.signedInAt,
      credentialExpiresAt: state.credentialExpiresAt,
      sessionExpiresAt: state.expiresAt,
      recentSignIn: isRecentSignIn(state),
    });
  }
  const actor = await resolveActor(request);
  if (!actor) return json({ authenticated: false }, 401);
  return json({
    authenticated: true,
    userId: actor.userId,
    tenantId: actor.tenantId,
    workspaceId: actor.workspaceId,
    profile: actor.profile,
    via: actor.via,
  });
}

/** End the Console session only. A Workbench session on this browser stays signed in. */
export async function DELETE(request: Request) {
  if (!sameOrigin(request, false)) return json({ error: "origin_rejected" }, 403);
  return ended(json({ ok: true }));
}
