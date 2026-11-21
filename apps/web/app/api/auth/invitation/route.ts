import { NextResponse } from "next/server";
import { neonAuthBaseUrlFromEnv, verifyNeonAuthJwt } from "@spineworkspace/types";
import { readMcpCommand } from "@spineworkspace/contracts";
import { bearerFromRequestHeaders } from "@/lib/session";
import { pendingInvitation } from "@/lib/auth/pending-invitation";
import { publicRequestOrigin } from "@/lib/public-request-origin";
import { configuredGatewayOrigin, resolveGatewayFetcher } from "@/lib/server/gateway-transport";
import { resolvePostAuthDestination } from "@/lib/auth/post-auth-destination";
import { encodeTenantSelection, TENANT_SELECTION_COOKIE } from "@/lib/auth/tenant-selection";
import { sharedSessionCookieDomain, hostOnlySessionExpiry } from "@/lib/auth/shared-session-cookie";
import {
  ONBOARDING_COOKIE,
  encodeOnboardingState,
  onboardingCookieOptions,
} from "@/lib/onboarding/server-state";
import { verifiedOnboardingProgress } from "@/lib/onboarding/verified-progress";
import { workProfileFromMetadata } from "@spineworkspace/workbench-config";
const headers = {
  "cache-control": "private, no-store",
  "referrer-policy": "no-referrer",
  vary: "Cookie, Authorization",
};
const reply = (value: unknown, status = 200) => NextResponse.json(value, { status, headers });
async function forward(request: Request) {
  const accepting = request.method === "POST",
    origin = publicRequestOrigin(request.headers, request.url);
  if (new URL(request.url).search) return reply({ error: "invalid_invitation" }, 400);
  if (
    accepting &&
    (!origin ||
      request.headers.get("origin") !== origin ||
      request.headers.get("sec-fetch-site") === "cross-site")
  )
    return reply({ error: "origin_rejected" }, 403);
  try {
    const pending = await pendingInvitation(request.headers);
    if (!pending) return reply({ error: "invitation_entry_expired" }, 410);
    const bearer = bearerFromRequestHeaders(request.headers),
      base = neonAuthBaseUrlFromEnv({
        NEON_AUTH_URL: process.env.NEON_AUTH_URL,
        NEON_AUTH_BASE_URL: process.env.NEON_AUTH_BASE_URL,
        NEXT_PUBLIC_NEON_AUTH_URL: process.env.NEXT_PUBLIC_NEON_AUTH_URL,
      });
    if (!bearer) return reply({ error: "authentication_required" }, 401);
    if (!base) return reply({ error: "identity_not_configured" }, 503);
    const claims = await verifyNeonAuthJwt(bearer.replace(/^Bearer\s+/i, ""), base);
    if (!claims?.sub) return reply({ error: "authentication_required" }, 401);
    if (!claims.email || claims.emailVerified !== true)
      return reply({ error: "verified_email_required" }, 403);
    let reviewHash: string | undefined;
    if (accepting) {
      const body = await readMcpCommand(request);
      if (
        !body ||
        typeof body !== "object" ||
        Array.isArray(body) ||
        Object.keys(body).sort().join() !== "challenge,confirm,principalId,reviewHash" ||
        !("challenge" in body) ||
        body.challenge !== pending.challenge ||
        !("confirm" in body) ||
        body.confirm !== true ||
        !("principalId" in body) ||
        body.principalId !== claims.sub ||
        !("reviewHash" in body) ||
        typeof body.reviewHash !== "string" ||
        !/^([a-f0-9]{64})$/.test(body.reviewHash)
      )
        return reply({ error: "invitation_review_changed" }, 409);
      reviewHash = body.reviewHash;
    }
    const gateway = configuredGatewayOrigin();
    if (!gateway) return reply({ error: "invitation_service_unavailable" }, 503);
    const response = await (
      await resolveGatewayFetcher(undefined, { tenantSelection: false })
    )(`${gateway}/api/v1/invitations/${accepting ? "accept" : "preview"}`, {
      method: "POST",
      headers: { authorization: bearer, "content-type": "application/json" },
      body: JSON.stringify({ token: pending.token, ...(reviewHash ? { reviewHash } : {}) }),
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(12000),
    });
    const value: unknown = await response.json();
    if (!response.ok) {
      const code =
        value && typeof value === "object" && "error" in value && typeof value.error === "string"
          ? value.error
          : "invitation_unavailable";
      return reply(
        { error: code },
        [400, 401, 403, 404, 409, 410].includes(response.status) ? response.status : 503
      );
    }
    if (!value || typeof value !== "object" || !("ok" in value) || value.ok !== true)
      return reply({ error: "invitation_owner_invalid" }, 502);
    if (!accepting) {
      if (!("principalId" in value) || value.principalId !== claims.sub || !("invitation" in value))
        return reply({ error: "invitation_owner_invalid" }, 502);
      return reply({
        ok: true,
        principalId: claims.sub,
        challenge: pending.challenge,
        invitation: value.invitation,
      });
    }
    const membership = "membership" in value ? value.membership : null;
    if (
      !membership ||
      typeof membership !== "object" ||
      !("tenantId" in membership) ||
      typeof membership.tenantId !== "string" ||
      !("principalId" in membership) ||
      membership.principalId !== claims.sub ||
      !("status" in membership) ||
      membership.status !== "active" ||
      !("auditId" in value) ||
      typeof value.auditId !== "string"
    )
      return reply({ error: "invitation_owner_invalid" }, 502);
    // Acceptance does not prove current workspace access: independently resolve the invited membership before selecting it.
    const destination = await resolvePostAuthDestination(
      bearer,
      pending.returnTo,
      membership.tenantId,
      { allowProvisioning: false }
    );
    if (destination.tenantId !== membership.tenantId)
      return reply({ error: "invitation_membership_unconfirmed" }, 503);
    const selection = await encodeTenantSelection({
      principalId: claims.sub,
      tenantId: membership.tenantId,
      bearer,
    });
    const progress = await encodeOnboardingState(
      verifiedOnboardingProgress({
        userId: claims.sub,
        tenantId: membership.tenantId,
        workProfile: destination.needsWorkProfile
          ? null
          : workProfileFromMetadata({ work_profile: destination.workProfile }),
      })
    );
    const result = reply({
      ok: true,
      returnTo: destination.returnTo,
      tenantId: membership.tenantId,
      auditId: value.auditId,
    });
    const domain = sharedSessionCookieDomain(origin!);
    const ttl =
      typeof claims.exp === "number"
        ? Math.max(0, Math.min(3600, claims.exp - Math.floor(Date.now() / 1000)))
        : 0;
    if (ttl <= 0) return reply({ error: "authentication_required" }, 401);
    result.cookies.set(TENANT_SELECTION_COOKIE, selection, {
      ...onboardingCookieOptions(ttl),
      ...(domain ? { domain } : {}),
    });
    result.cookies.set(ONBOARDING_COOKIE, progress, onboardingCookieOptions(ttl));
    if (domain)
      result.headers.append(
        "Set-Cookie",
        hostOnlySessionExpiry(process.env.NODE_ENV === "production", TENANT_SELECTION_COOKIE)
      );
    return result;
  } catch (error) {
    return reply(
      { error: error instanceof SyntaxError ? "invalid_invitation" : "invitation_unconfirmed" },
      error instanceof SyntaxError ? 400 : 503
    );
  }
}
export const GET = forward;
export const POST = forward;
