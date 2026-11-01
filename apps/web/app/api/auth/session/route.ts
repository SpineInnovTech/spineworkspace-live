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
 *   GET    → { authenticated: boolean } (presence check, not validation)
 */

import { encodeTenantSelection, selectedTenantForVerifiedPrincipal, TENANT_SELECTION_COOKIE } from "@/lib/auth/tenant-selection";
import { workProfileFromMetadata } from "@spineworkspace/workbench-config";
import { verifiedOnboardingProgress } from "@/lib/onboarding/verified-progress";
import { neonAuthBaseUrlFromEnv, verifyNeonAuthJwt } from "@spineworkspace/types";
import { NextRequest, NextResponse } from "next/server";
import { PLATFORM_SESSION_COOKIE, readCookieValue } from "@/lib/session";
import { ONBOARDING_COOKIE, OnboardingConfigurationError, assertOnboardingConfigured, encodeOnboardingState, onboardingCookieOptions } from "@/lib/onboarding/server-state";
import { resolvePostAuthDestination, WorkspaceEntryError } from "@/lib/auth/post-auth-destination";

export const dynamic = "force-dynamic";

const MAX_COOKIE_AGE_SECONDS = 30 * 24 * 60 * 60; // 30 days ceiling
const DEFAULT_COOKIE_AGE_SECONDS = 60 * 60;

interface SessionCredentialBody {
  credential?: string;
  returnTo?: string;
  requestedTenantId?: string;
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
  if ((origin && origin !== request.nextUrl.origin) || request.headers.get("sec-fetch-site") === "cross-site") {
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
  const credential = body.credential;
  if (!credential || typeof credential !== "string" || credential.split(".").length !== 3) {
    return NextResponse.json({ error: "missing_credential" }, { status: 400 });
  }

  const validated = await validateCredential(credential);
  if (!validated) {
    return NextResponse.json({ error: "credential_rejected" }, { status: 401 });
  }

  const requestedTenantId = body.requestedTenantId?.trim() ||
    (validated.userId ? await selectedTenantForVerifiedPrincipal(request.headers, validated.userId) : null) || undefined;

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
      rawDest = await resolvePostAuthDestination(bearer, body.returnTo, requestedTenantId);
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
  });
  response.cookies.set(PLATFORM_SESSION_COOKIE, credential, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge,
  });

  // Replace progress on every sign-in, including a new identity on a browser
  // that still carries another organization's old completion cookie.
  response.cookies.set(ONBOARDING_COOKIE, onboardingCookieValue, onboardingCookieOptions(maxAge));
  response.cookies.set(TENANT_SELECTION_COOKIE, selectionCookieValue, onboardingCookieOptions(selectionCookieValue ? maxAge : 0));

  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  for (const name of [PLATFORM_SESSION_COOKIE, "DS", "DSR", "iw_onboarding", TENANT_SELECTION_COOKIE]) response.cookies.set(name, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}

export async function GET(request: NextRequest) {
  const cookieHeader = request.headers.get("cookie");
  const authenticated =
    Boolean(readCookieValue(cookieHeader, PLATFORM_SESSION_COOKIE)) ||
    Boolean(request.headers.get("authorization"));
  return NextResponse.json({ authenticated });
}
