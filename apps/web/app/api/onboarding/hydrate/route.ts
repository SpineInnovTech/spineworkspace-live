import { NextRequest, NextResponse } from "next/server";

import { ONBOARDING_COOKIE, decodeOnboardingState } from "@/lib/onboarding/server-state";
import { traceHeaders } from "@/lib/trace";
import { bearerFromRequestHeaders } from "@/lib/session";

export const runtime = "nodejs";

function gatewayOrigin(): string {
  return (
    process.env.IW_GATEWAY_URL ||
    process.env.GATEWAY_URL ||
    process.env.NEXT_PUBLIC_IW_API_URL ||
    "http://localhost:8786"
  );
}

async function gatewayFetch<T>(
  path: string,
  tenantId: string,
  init?: { method?: string; body?: unknown; bearer?: string | null }
): Promise<{ ok: boolean; status: number; payload: T | null }> {
  try {
    const headers: Record<string, string> = {
      "content-type": "application/json",
      "x-tenant-id": tenantId,
      ...traceHeaders(init?.method ?? "GET"),
    };
    if (init?.bearer) {
      headers["authorization"] = init.bearer;
    }
    const res = await fetch(`${gatewayOrigin()}${path}`, {
      method: init?.method ?? "GET",
      headers,
      ...(init?.body ? { body: JSON.stringify(init.body) } : {}),
    });
    const payload = (await res.json().catch(() => null)) as T | null;
    return { ok: res.ok, status: res.status, payload };
  } catch {
    return { ok: false, status: 502, payload: null };
  }
}

/**
 * POST /api/onboarding/hydrate — trigger initial hydration (D4).
 *
 * For each connector the tenant connected, forwards to the Gateway's
 * initial-hydration sync (`POST /api/v1/connector/sync/:provider/:tenantId`
 * → CONNECTOR Loader). A triggered sync is reported as `triggered` — the
 * trigger's 200 is NOT treated as hydration; completion is read from the
 * reconciled entity state (GET below).
 */
export async function POST(request: NextRequest) {
  const bearer = bearerFromRequestHeaders(request.headers);
  const state = await decodeOnboardingState(request.cookies.get(ONBOARDING_COOKIE)?.value);
  const tenantId = state?.tenantId;
  if (!tenantId) {
    return NextResponse.json({ error: "Organization required before hydration." }, { status: 409 });
  }

  const connected = (state.profile?.connectedConnectors as string | undefined)
    ?.split(",")
    .map((id) => id.trim())
    .filter(Boolean)
    .slice(0, 5);

  if (!connected || connected.length === 0) {
    // E2E-G10: Seed Day-One Welcome Work thread on zero-source hydration
    const seedOutcome = await gatewayFetch<{ seeded?: boolean }>(
      "/api/v1/workspace/seed-day-one",
      tenantId,
      { method: "POST", bearer }
    );
    return NextResponse.json({
      triggered: [],
      seededDayOne: seedOutcome.ok && seedOutcome.payload?.seeded,
      note: "No external sources connected — seeded Day-One Welcome Work thread.",
    });
  }

  const results = [];
  for (const provider of connected) {
    const outcome = await gatewayFetch<{ success?: boolean; error?: string }>(
      `/api/v1/connector/sync/${encodeURIComponent(provider)}/${encodeURIComponent(tenantId)}`,
      tenantId,
      { method: "POST", bearer }
    );
    results.push({
      provider,
      triggered: outcome.ok,
      error: outcome.ok
        ? null
        : ((outcome.payload as { error?: string } | null)?.error ??
          `sync trigger failed (${outcome.status})`),
    });
  }

  return NextResponse.json({ triggered: results });
}

/**
 * GET /api/onboarding/hydrate — reconciled hydration progress.
 *
 * Entity counts come from the Gateway's spine entity read (`total`, plus the
 * `creamy` partial-slice flag). Per-provider sync status is best-effort.
 * This — not the trigger response — is what hydration completion means.
 */
export async function GET(request: NextRequest) {
  const bearer = bearerFromRequestHeaders(request.headers);
  const state = await decodeOnboardingState(request.cookies.get(ONBOARDING_COOKIE)?.value);
  const tenantId = state?.tenantId;
  if (!tenantId) {
    return NextResponse.json({ error: "Organization required before hydration." }, { status: 409 });
  }

  const entities = await gatewayFetch<{ total?: number; creamy?: boolean; entities?: unknown[] }>(
    "/api/v1/pipeline/entities?limit=1",
    tenantId,
    { bearer }
  );

  const syncStatus = await gatewayFetch<{ connectors?: Array<{ id?: string; status?: string }> }>(
    "/api/v1/connectors/sync-status",
    tenantId,
    { bearer }
  );

  return NextResponse.json({
    entitiesTotal: entities.ok ? (entities.payload?.total ?? 0) : null,
    creamy: entities.ok ? Boolean(entities.payload?.creamy) : null,
    entitiesAvailable: entities.ok,
    providers: syncStatus.ok ? (syncStatus.payload?.connectors ?? null) : null,
  });
}
