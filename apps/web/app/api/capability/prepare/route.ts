/**
 * Capability Prepare — emit a CapabilityIntent and get an execution plan +
 * governance decision back.
 *
 * BFF proxy to the Govern worker's `POST /v1/capability/prepare`.
 * `x-actor-id` is injected server-side from the authenticated session and
 * signed onboarding cookie — a client-supplied actor is never trusted,
 * because governance decisions are meaningless if the actor is self-declared.
 * `origin` is pinned to "workbench"; callers cannot claim to be the twin
 * or an automation.
 */

import { NextRequest, NextResponse } from "next/server";

import {
  actorHeaders,
  resolveCapabilityActor,
  type CapabilityActor,
} from "@/lib/capability/actor";

function governUrl(): string {
  return process.env.GOVERN_URL || "https://govern-test.connect-a1b.workers.dev";
}

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const actor = await resolveCapabilityActor(request);
  if (!actor) {
    return NextResponse.json(
      { error: "Authentication required to prepare actions" },
      { status: 401 }
    );
  }

  const secret = process.env.GOVERN_SERVICE_SECRET;
  if (!secret) {
    return NextResponse.json(
      { error: "Govern service secret not configured" },
      { status: 503 }
    );
  }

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
    evidence?: { id: string; kind: string; capturedAt: string; summary?: string; uri?: string }[];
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
    ...actorHeaders(actor),
    ...(body.correlation_id ? { "x-correlation-id": body.correlation_id } : {}),
    "x-service-secret": secret,
  };

  try {
    const response = await fetch(`${governUrl()}/v1/capability/prepare`, {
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

    const data = (await response.json().catch(() => ({
      error: "Govern returned non-JSON",
    }))) as Record<string, unknown>;
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("[capability prepare] Error:", error);
    return NextResponse.json({ error: "Capability prepare failed" }, { status: 502 });
  }
}

export { CapabilityActor };
