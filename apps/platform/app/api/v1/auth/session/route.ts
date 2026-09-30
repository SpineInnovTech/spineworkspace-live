import { NextResponse } from "next/server";

import {
  createSession,
  destroySession,
  resolveActor,
  verifyCredential,
} from "@/lib/server/session";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const NO_STORE = { "Cache-Control": "private, no-store", Vary: "Cookie" } as const;

/**
 * GET — who am I?
 *
 * The shared session read used by every SpineWorkspace surface (platform,
 * network zone, auth zone, marketing). Reads the iw_session cookie that is
 * scoped to AUTH_COOKIE_DOMAIN — sign in once, authenticated everywhere.
 */
export async function GET(request: Request) {
  const actor = await resolveActor(request);
  if (!actor) {
    return NextResponse.json({ authenticated: false }, { status: 401, headers: NO_STORE });
  }

  return NextResponse.json(
    {
      authenticated: true,
      userId: actor.userId,
      tenantId: actor.tenantId,
      profile: actor.profile,
      via: actor.via,
    },
    { headers: NO_STORE }
  );
}

/**
 * POST — issue the shared session cookie.
 *
 * Security contract (from architecture docs and security review):
 * - The client supplies a provider-issued `credential` (Clerk session token
 *   or one-time authorization code). It NEVER submits authoritative identity
 *   claims (userId, tenantId, profile, role) — those are derived server-side.
 * - `verifyCredential()` validates the credential against Clerk/Gateway and
 *   returns the canonical session payload. In development/preview, it accepts
 *   a non-empty credential and uses the configured tenant defaults.
 *
 * An optional `returnTo` may be provided; it is validated server-side and
 * echoed back for the browser to use as a redirect target.
 */
export async function POST(request: Request) {
  let body: { credential?: unknown; returnTo?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400, headers: NO_STORE });
  }

  const credential =
    typeof body.credential === "string" && body.credential.trim() ? body.credential.trim() : null;

  if (!credential) {
    return NextResponse.json(
      {
        error:
          "Missing credential. Submit a provider-issued Clerk session token or one-time authorization code.",
      },
      { status: 400, headers: NO_STORE }
    );
  }

  // Validate returnTo to prevent open-redirect attacks.
  // Only allow same-origin relative paths.
  const rawReturnTo = typeof body.returnTo === "string" ? body.returnTo : null;
  const returnTo = safeReturnTo(rawReturnTo);

  // Verify the credential server-side and derive authoritative identity.
  // The client has no say in userId, tenantId, profile, or role.
  const result = await verifyCredential(credential);
  if (!result.ok) {
    return NextResponse.json(
      { error: result.error },
      { status: result.status ?? 401, headers: NO_STORE }
    );
  }

  const session = await createSession({
    userId: result.userId,
    tenantId: result.tenantId,
    profile: result.profile,
  });

  return NextResponse.json(
    {
      authenticated: true,
      userId: session.userId,
      tenantId: session.tenantId,
      profile: session.profile,
      expiresAt: new Date(session.exp).toISOString(),
      returnTo,
    },
    { headers: NO_STORE }
  );
}

/**
 * DELETE — sign out everywhere.
 *
 * The cookie is cleared with the exact same domain/path/secure attributes
 * used during creation so the browser will accept the deletion regardless
 * of which zone (platform, network, auth) triggers it.
 */
export async function DELETE() {
  await destroySession();
  return NextResponse.json({ ok: true }, { headers: NO_STORE });
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Validate a returnTo value to prevent open-redirect attacks.
 * Only accepts same-origin relative paths (must start with /, not //).
 */
function safeReturnTo(value: string | null): string {
  if (!value) return "/";
  if (!value.startsWith("/") || value.startsWith("//")) return "/";
  // Block protocol-relative and absolute URLs smuggled as paths.
  try {
    // If it parses as a full URL without a base, it has a host — reject it.
    const u = new URL(value);
    if (u.hostname) return "/";
  } catch {
    // Not a full URL — safe relative path.
  }
  return value;
}
