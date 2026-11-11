/**
 * Platform session exchange — POST /api/auth/session
 *
 * The browser submits ONLY a Neon Auth session JWT. This route verifies it
 * against the Neon Auth JWKS, then sets the httpOnly `iw_session` cookie.
 * A requested tenant is only a selection hint — the Gateway verifies active
 * membership and resolves user/role from the credential on every call. A missing Neon Auth URL fails closed.
 *
 *   POST { credential, returnTo? } → { authenticated, userId, returnTo }
 *   DELETE → clears the session cookie
 *   GET    → currently verified identity/workspace and advisory expiry (no credential)
 */

import { encodeTenantSelection, signedTenantSelection, TENANT_SELECTION_COOKIE } from "@/lib/auth/tenant-selection";
import { workProfileFromMetadata } from "@spineworkspace/workbench-config";
import { verifiedOnboardingProgress } from "@/lib/onboarding/verified-progress";
import { neonAuthBaseUrlFromEnv, verifyNeonAuthJwt } from "@spineworkspace/types";
import { NextRequest, NextResponse } from "next/server";
import { publicRequestOrigin } from "@/lib/public-request-origin";
import { PLATFORM_SESSION_COOKIE, bearerFromRequestHeaders, sessionExpiryFromHeaders } from "@/lib/session";
import { hostOnlySessionExpiry, sharedSessionCookieDomain } from "@/lib/auth/shared-session-cookie";
import { ONBOARDING_COOKIE, OnboardingConfigurationError, assertOnboardingConfigured, encodeOnboardingState, onboardingCookieOptions } from "@/lib/onboarding/server-state";
import { resolvePostAuthDestination, WorkspaceEntryError } from "@/lib/auth/post-auth-destination";
import { verifyRenewalScope } from "@/lib/auth/renewal-scope";
import { readWorkspaceIdentity } from "@/lib/server/workspace-identity";
import { INVITATION_ENTRY, pendingInvitation } from "@/lib/auth/pending-invitation";

export const dynamic = "force-dynamic";

const MAX_COOKIE_AGE_SECONDS = 30 * 24 * 60 * 60; // 30 days ceiling
const DEFAULT_COOKIE_AGE_SECONDS = 60 * 60;

interface SessionCredentialBody {
  credential?: string;
  returnTo?: string;
  requestedTenantId?: string;
  intent?: "renewal";
  expectedUserId?: string;
  expectedWorkspaceId?: string;
}

async function validateCredential(
  credential: string
): Promise<{ userId: string | null; expiresAt: number | null } | null> {
  const baseUrl = neonAuthBaseUrlFromEnv({
    NEON_AUTH_URL: process.env.NEON_AUTH_URL,
    NEON_AUTH_BASE_URL: process.env.NEON_AUTH_BASE_URL,
    NEXT_PUBLIC_NEON_AUTH_URL: process.env.NEXT_PUBLIC_NEON_AUTH_URL,
  });
  if (!baseUrl) return null;
  const claims = await verifyNeonAuthJwt(credential, baseUrl);
  if (!claims?.sub) return null;
  return { userId: claims.sub, expiresAt: typeof claims.exp === "number" ? claims.exp : null };
}

export async function POST(request: NextRequest) {
  // A platform session cannot be set by a cross-origin HTML form (login CSRF).
  const origin = request.headers.get("origin");
  const expectedOrigin = publicRequestOrigin(request.headers, request.url);
  if (!expectedOrigin || (origin && origin !== expectedOrigin) || request.headers.get("sec-fetch-site") === "cross-site") {
    return NextResponse.json({ error: "origin_rejected" }, { status: 403 });
  }
  if (request.headers.get("content-type")?.split(";", 1)[0].trim().toLowerCase() !== "application/json") {
    return NextResponse.json({ error: "json_required" }, { status: 415 });
  }
  let body: SessionCredentialBody;
  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return NextResponse.json({ error: "invalid_request" }, { status: 400 });
    }
    body = parsed as SessionCredentialBody;
  } catch {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }

  if (body.requestedTenantId !== undefined && (
    typeof body.requestedTenantId !== "string"
    || !body.requestedTenantId.trim()
    || body.requestedTenantId.length > 200
    || [...body.requestedTenantId].some((character) => {
      const code = character.charCodeAt(0);
      return code < 32 || code === 127;
    })
  )) {
    return NextResponse.json({ error: "invalid_tenant_selection" }, { status: 400 });
  }
  if (body.returnTo !== undefined && typeof body.returnTo !== "string") {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }
  if (body.intent !== undefined && body.intent !== "renewal") {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }
  const renewal = body.intent === "renewal";
  const invitationEntry = !renewal && body.returnTo === INVITATION_ENTRY;
  if (invitationEntry && !(await pendingInvitation(request.headers))) {
    return NextResponse.json({ error: "invitation_entry_expired" }, { status: 409, headers: { "cache-control": "private, no-store" } });
  }
  if (renewal && (typeof body.expectedUserId !== "string" || !body.expectedUserId.trim()
    || body.expectedUserId.length > 200 || !body.requestedTenantId
    || typeof body.expectedWorkspaceId !== "string" || !body.expectedWorkspaceId.trim() || body.expectedWorkspaceId.length > 200)) {
    return NextResponse.json({ error: "invalid_renewal" }, { status: 400 });
  }
  const credential = body.credential;
  if (!credential || typeof credential !== "string" || credential.split(".").length !== 3) {
    return NextResponse.json({ error: "missing_credential" }, { status: 400 });
  }

  const validated = await validateCredential(credential);
  if (!validated) {
    return NextResponse.json({ error: "credential_rejected" }, { status: 401 });
  }
  // These are restrictive continuity hints, never grants. The new credential
  // is verified above and Gateway independently checks selected membership.
  if (renewal && (validated.userId !== body.expectedUserId || validated.expiresAt === null)) {
    return NextResponse.json({ error: "renewal_identity_changed" }, { status: 401 });
  }

  const currentSelection = await signedTenantSelection(request.headers);
  if (renewal && !currentSelection) {
    return NextResponse.json({ error: "renewal_session_ended" }, { status: 401, headers: { "cache-control": "private, no-store" } });
  }
  const selectedTenantId = currentSelection?.principalId === validated.userId ? currentSelection?.tenantId : null;
  // A stale tab must not restore its old workspace after another tab selects a
  // different one. The signed browser preference constrains background renewal;
  // an intentional sign-in remains free to request another verified membership.
  if (renewal && currentSelection && (currentSelection.principalId !== validated.userId
    || currentSelection.tenantId !== body.requestedTenantId?.trim())) {
    return NextResponse.json({ error: "renewal_selection_changed" }, { status: 409 });
  }
  const requestedTenantId = body.requestedTenantId?.trim() || selectedTenantId || undefined;

  const nowSeconds = Math.floor(Date.now() / 1000);
  if (validated.expiresAt !== null && validated.expiresAt <= nowSeconds) {
    return NextResponse.json({ error: "credential_rejected" }, { status: 401 });
  }
  const maxAge = validated.expiresAt
    ? Math.min(Math.max(validated.expiresAt - nowSeconds, 0), MAX_COOKIE_AGE_SECONDS)
    : DEFAULT_COOKIE_AGE_SECONDS;

  const bearer = credential.startsWith("Bearer ") ? credential : `Bearer ${credential}`;
  let rawDest: unknown;
  try {
    // Fail before the provisioner can create an organization we cannot enter.
    assertOnboardingConfigured();
    try {
      rawDest = invitationEntry
        ? { returnTo: INVITATION_ENTRY, needsWorkProfile: false, tenantId: null, workProfile: null }
        : renewal
        ? await resolvePostAuthDestination(bearer, body.returnTo, requestedTenantId, { allowProvisioning: false })
        : await resolvePostAuthDestination(bearer, body.returnTo, requestedTenantId);
    } catch (error) {
      // A saved preference may outlive its membership. Only an inferred old
      // choice is discarded; an explicit rejected choice remains denied.
      if (!body.requestedTenantId && requestedTenantId && error instanceof WorkspaceEntryError && error.code === "workspace_identity_rejected" && error.status === 403) {
        rawDest = await resolvePostAuthDestination(bearer, body.returnTo);
      } else throw error;
    }
  } catch (error) {
    const status = error instanceof WorkspaceEntryError ? error.status : 503;
    const code = error instanceof WorkspaceEntryError ? error.code
      : error instanceof OnboardingConfigurationError ? "workspace_session_unavailable" : "workspace_unavailable";
    console.error("Workspace entry failed", { code, status });
    return NextResponse.json({ error: code, ...(error instanceof WorkspaceEntryError && error.tenants ? { tenants: error.tenants } : {}) }, { status, headers: { "cache-control": "no-store" } });
  }

  const destResult = typeof rawDest === "string"
    ? { returnTo: rawDest, needsWorkProfile: false, tenantId: null, workProfile: null }
    : (rawDest as { returnTo: string; needsWorkProfile: boolean; tenantId: string | null; workProfile: { role?: string; projectionId?: string; [key: string]: unknown } | null });
  if (renewal && destResult.tenantId !== requestedTenantId) {
    return NextResponse.json({ error: "renewal_membership_changed" }, { status: 403 });
  }
  if (renewal) {
    const scope = await verifyRenewalScope(credential, { userId: validated.userId!, tenantId: requestedTenantId!, workspaceId: body.expectedWorkspaceId!.trim() });
    if (scope.ok === false) return NextResponse.json({ error: scope.status === 503 ? "renewal_authority_unavailable" : "renewal_scope_changed" }, {
      status: scope.status, headers: { "cache-control": "private, no-store" },
    });
  }

  let onboardingCookieValue: string;
  let selectionCookieValue: string;
  try {
    selectionCookieValue = destResult.tenantId && validated.userId
      ? await encodeTenantSelection({ principalId: validated.userId, tenantId: destResult.tenantId, bearer }) : "";
    onboardingCookieValue = await encodeOnboardingState(verifiedOnboardingProgress({
      userId: validated.userId,
      tenantId: destResult.tenantId,
      workProfile: destResult.needsWorkProfile ? null : workProfileFromMetadata({work_profile:destResult.workProfile}),
    }));
  } catch (error) {
    const code = error instanceof OnboardingConfigurationError
      ? "workspace_session_unavailable" : "workspace_unavailable";
    console.error("Workspace session exchange failed", { code });
    return NextResponse.json({ error: code }, { status: 503 });
  }

  const response = NextResponse.json({
    authenticated: true,
    userId: validated.userId,
    returnTo: destResult.returnTo,
    ...(renewal ? { expiresAt: validated.expiresAt, tenantId: destResult.tenantId, workspaceId: body.expectedWorkspaceId!.trim() } : {}),
  }, { headers: { "cache-control": "private, no-store", vary: "Cookie" } });
  const cookieAge = validated.expiresAt
    ? Math.min(validated.expiresAt - Math.floor(Date.now() / 1000), MAX_COOKIE_AGE_SECONDS)
    : maxAge;
  if (cookieAge <= 0) return NextResponse.json({ error: "credential_rejected" }, { status: 401 });
  const sharedDomain = sharedSessionCookieDomain(expectedOrigin);
  response.cookies.set(PLATFORM_SESSION_COOKIE, credential, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    ...(sharedDomain ? { domain: sharedDomain } : {}),
    maxAge: cookieAge,
  });

  // Replace progress on every sign-in, including a new identity on a browser
  // that still carries another organization's old completion cookie.
  response.cookies.set(ONBOARDING_COOKIE, onboardingCookieValue, onboardingCookieOptions(cookieAge));
  response.cookies.set(TENANT_SELECTION_COOKIE, selectionCookieValue, {
    // This signed preference constrains renewal after a sleeping tab's JWT
    // expires. It grants no identity or membership and logout always clears it.
    ...onboardingCookieOptions(selectionCookieValue ? MAX_COOKIE_AGE_SECONDS : 0),
    ...(sharedDomain ? { domain: sharedDomain } : {}),
  });
  if (sharedDomain) {
    response.headers.append("Set-Cookie", hostOnlySessionExpiry(process.env.NODE_ENV === "production"));
    response.headers.append("Set-Cookie", hostOnlySessionExpiry(process.env.NODE_ENV === "production", TENANT_SELECTION_COOKIE));
  }

  return response;
}

export async function DELETE(request: NextRequest) {
  const publicOrigin = publicRequestOrigin(request.headers, request.url);
  if (!publicOrigin || (request.headers.has("origin") && request.headers.get("origin") !== publicOrigin)
    || request.headers.get("sec-fetch-site") === "cross-site") {
    return NextResponse.json({ error: "origin_rejected" }, { status: 403, headers: { "cache-control": "private, no-store" } });
  }
  const response = NextResponse.json({ ok: true }, { headers: { "cache-control": "private, no-store", vary: "Cookie" } });
  const sharedDomain = publicOrigin ? sharedSessionCookieDomain(publicOrigin) : undefined;
  for (const name of [PLATFORM_SESSION_COOKIE, "DS", "DSR", "iw_onboarding", TENANT_SELECTION_COOKIE]) response.cookies.set(name, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
    ...((name === PLATFORM_SESSION_COOKIE || name === TENANT_SELECTION_COOKIE) && sharedDomain ? { domain: sharedDomain } : {}),
  });
  if (sharedDomain) {
    response.headers.append("Set-Cookie", hostOnlySessionExpiry(process.env.NODE_ENV === "production"));
    response.headers.append("Set-Cookie", hostOnlySessionExpiry(process.env.NODE_ENV === "production", TENANT_SELECTION_COOKIE));
  }
  return response;
}

export async function GET(request: NextRequest) {
  const headers = { "cache-control": "private, no-store", vary: "Cookie" };
  if (!bearerFromRequestHeaders(request.headers)) return NextResponse.json({ authenticated: false }, { status: 401, headers });
  const identity = await readWorkspaceIdentity(request.headers);
  if (identity.status !== 200 || !identity.user?.userId || !identity.user.tenantId || !identity.user.workspaceId) {
    return NextResponse.json({ authenticated: false }, { status: identity.status === 401 || identity.status === 403 ? identity.status : 503, headers });
  }
  const expiresAt = sessionExpiryFromHeaders(request.headers);
  if (!expiresAt || expiresAt <= Math.floor(Date.now() / 1000)) return NextResponse.json({ authenticated: false }, { status: 401, headers });
  return NextResponse.json({ authenticated: true, userId: identity.user.userId, tenantId: identity.user.tenantId,
    workspaceId: identity.user.workspaceId, expiresAt }, { headers });
}
