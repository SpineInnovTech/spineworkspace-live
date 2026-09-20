/**
 * Capability Prepare — emit a CapabilityIntent and get an execution plan +
 * governance decision back.
 *
 * BFF proxy to the Govern worker's `POST /v1/capability/prepare`.
 * `x-actor-id` is injected server-side from the authenticated Clerk session —
 * a client-supplied actor is never trusted, because governance decisions are
 * meaningless if the actor is self-declared. `origin` is pinned to "workbench";
 * callers cannot claim to be the twin or an automation.
 */

import { NextRequest, NextResponse } from "next/server";

const GOVERN_URL = process.env.GOVERN_URL || "https://govern-test.connect-a1b.workers.dev";
const DEFAULT_TENANT = process.env.NEXT_PUBLIC_TENANT_ID || "iw-customer-zero";
const DEFAULT_WORKSPACE = process.env.NEXT_PUBLIC_WORKSPACE_ID || "iw-customer-zero";

async function getActorId(): Promise<string | null> {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) return null;
  try {
    const { auth } = await import("@clerk/nextjs/server");
    const { userId } = await auth();
    return userId;
  } catch {
    return null;
  }
}

export async function POST(request: NextRequest) {
  const actorId = await getActorId();
  if (!actorId) {
    return NextResponse.json(
      { error: "Authentication required to prepare actions" },
      { status: 401 }
    );
  }

  const secret = process.env.GOVERN_SERVICE_SECRET;
  const tenantId = request.headers.get("x-tenant-id") || DEFAULT_TENANT;
  const workspaceId = request.headers.get("x-workspace-id") || DEFAULT_WORKSPACE;

  try {
    const body = (await request.json().catch(() => ({}))) as {
      capability_id?: string;
      input?: Record<string, unknown>;
      connection_id?: string;
      preferred_provider?: string;
      expected_effects?: {
        description: string;
        targetId?: string;
        assertions?: Record<string, unknown>;
      }[];
      evidence?: { id: string; kind: string; capturedAt: string; summary?: string }[];
      correlation_id?: string;
      work_id?: string;
      entity_id?: string;
      entity_type?: string;
      idempotency_key?: string;
    };

    if (
      !body.capability_id ||
      !Array.isArray(body.expected_effects) ||
      body.expected_effects.length === 0
    ) {
      return NextResponse.json(
        { error: "capability_id and at least one expected_effect are required" },
        { status: 400 }
      );
    }

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      "x-actor-id": actorId,
      "x-actor-type": "human",
      "x-tenant-id": tenantId,
      "x-workspace-id": workspaceId,
      ...(body.correlation_id ? { "x-correlation-id": body.correlation_id } : {}),
      // Service-to-service assertion — the endpoint tolerates its absence
      // today, but it lets Govern distinguish trusted callers when
      // SERVICE_SECRET enforcement lands.
      ...(secret ? { "x-service-secret": secret } : {}),
    };

    const response = await fetch(`${GOVERN_URL}/v1/capability/prepare`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        capability_id: body.capability_id,
        input: body.input ?? {},
        connection_id: body.connection_id,
        preferred_provider: body.preferred_provider,
        expected_effects: body.expected_effects,
        evidence: body.evidence ?? [],
        origin: "workbench",
        work_id: body.work_id,
        entity_id: body.entity_id,
        entity_type: body.entity_type,
        correlation_id: body.correlation_id,
        idempotency_key: body.idempotency_key,
      }),
    });
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("[capability prepare] Error:", error);
    return NextResponse.json({ error: "Capability prepare failed" }, { status: 500 });
  }
}
