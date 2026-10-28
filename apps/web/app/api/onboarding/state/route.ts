import { NextRequest, NextResponse } from "next/server";
import { bearerFromRequestHeaders } from "@/lib/session";
import { readWorkspaceIdentity } from "@/lib/server/workspace-identity";
import { verifiedOnboardingProgress } from "@/lib/onboarding/verified-progress";
import {
  ONBOARDING_COOKIE,
  encodeOnboardingState,
  onboardingCookieOptions,
} from "@/lib/onboarding/server-state";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const json = (body: unknown, status = 200) =>
  NextResponse.json(body, { status, headers: { "cache-control": "no-store" } });

/** Refresh progress from verified identity; browser fields never confer setup readiness. */
async function refresh(request: NextRequest, body?: Record<string, unknown>) {
  if (!bearerFromRequestHeaders(request.headers))
    return json({ error: "authentication_required" }, 401);
  const identity = await readWorkspaceIdentity(request.headers);
  if (!identity.user) return json({ error: "membership_unavailable" }, identity.status);
  const user = identity.user;
  if (user.needsTenantSelection) return json({ error: "tenant_selection_required" }, 409);
  if (body?.tenantId !== undefined && body.tenantId !== null && body.tenantId !== user.tenantId)
    return json({ error: "tenant_mismatch" }, 403);
  if (body?.completed !== undefined && typeof body.completed !== "boolean")
    return json({ error: "invalid_progress" }, 400);
  if (body?.completed === true)
    return json({ error: "onboarding_completion_requires_verification" }, 409);
  const progress = verifiedOnboardingProgress(user);
  const state = { ...progress, v: 1, updatedAt: new Date().toISOString() };
  // There is no authorized durable completion write here. Its owner is the
  // separately committed organization setup API; a draft is not its receipt.
  const response = json({ state, durableSync: false });
  response.cookies.set(
    ONBOARDING_COOKIE,
    await encodeOnboardingState(state),
    onboardingCookieOptions()
  );
  return response;
}

export async function GET(request: NextRequest) {
  return refresh(request);
}
export async function POST(request: NextRequest) {
  if (!bearerFromRequestHeaders(request.headers))
    return json({ error: "authentication_required" }, 401);
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: "invalid_progress" }, 400);
  }
  if (!body || typeof body !== "object" || Array.isArray(body))
    return json({ error: "invalid_progress" }, 400);
  return refresh(request, body as Record<string, unknown>);
}
export async function DELETE() {
  const response = json({ cleared: true });
  response.cookies.set(ONBOARDING_COOKIE, "", { ...onboardingCookieOptions(0), maxAge: 0 });
  return response;
}
