import { NextRequest, NextResponse } from "next/server";

import {
  ONBOARDING_COOKIE,
  decodeOnboardingState,
  encodeOnboardingState,
  onboardingCookieOptions,
  syncOnboardingToTenantsService,
  type OnboardingServerState,
} from "@/lib/onboarding/server-state";

export const runtime = "nodejs";

function gatewayOrigin(): string {
  return (
    process.env.IW_GATEWAY_URL ||
    process.env.GATEWAY_URL ||
    process.env.NEXT_PUBLIC_IW_API_URL ||
    "http://localhost:8786"
  );
}

/** GET — current onboarding state from the signed cookie (null when absent). */
export async function GET(request: NextRequest) {
  const state = await decodeOnboardingState(request.cookies.get(ONBOARDING_COOKIE)?.value);
  return NextResponse.json({ state });
}

interface OnboardingPostBody {
  tenantId?: string;
  steps?: Record<string, { completed: boolean; skipped: boolean }>;
  profile?: Record<string, unknown>;
  completed?: boolean;
}

/**
 * POST — advance onboarding state. Body:
 * { tenantId?, steps?, profile?, completed? }
 * Emits the signed httpOnly cookie; syncs to the tenants service when a
 * tenantId exists (best-effort, never fabricated as success).
 */
export async function POST(request: NextRequest) {
  const body: OnboardingPostBody = await request.json().catch(() => ({}) as OnboardingPostBody);
  const existing = await decodeOnboardingState(request.cookies.get(ONBOARDING_COOKIE)?.value);

  const state: OnboardingServerState = {
    v: 1,
    tenantId: typeof body.tenantId === "string" ? body.tenantId : (existing?.tenantId ?? null),
    steps:
      typeof body.steps === "object" && body.steps !== null ? body.steps : (existing?.steps ?? {}),
    profile:
      typeof body.profile === "object" && body.profile !== null
        ? { ...(existing?.profile ?? {}), ...body.profile }
        : (existing?.profile ?? null),
    completed:
      typeof body.completed === "boolean" ? body.completed : (existing?.completed ?? false),
    updatedAt: new Date().toISOString(),
  };

  const cookieValue = await encodeOnboardingState(state);

  let durable = false;
  if (state.tenantId) {
    durable = await syncOnboardingToTenantsService(gatewayOrigin(), state.tenantId, state);
  }

  if (process.env.NODE_ENV !== "production") {
    try {
      const { resetMockPlanDecisionsForTesting } = await import("@/lib/capability/authority-store");
      resetMockPlanDecisionsForTesting();
    } catch {
      /* ignore */
    }
  }

  const response = NextResponse.json({ state, durableSync: durable });
  response.cookies.set(ONBOARDING_COOKIE, cookieValue, onboardingCookieOptions());
  return response;
}

/** DELETE — clear onboarding state (sign-out / reset). */
export async function DELETE() {
  const response = NextResponse.json({ cleared: true });
  response.cookies.set(ONBOARDING_COOKIE, "", { ...onboardingCookieOptions(0), maxAge: 0 });
  return response;
}
