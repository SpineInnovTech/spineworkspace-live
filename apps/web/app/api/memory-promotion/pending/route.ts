/**
 * Memory Promotion — pending candidates (G-41 review surface, read half).
 *
 * BFF proxy to the Pipeline worker's `GET /v1/memory/promotion/pending`.
 * Pipeline is internal-only (cf-worker service binding or SERVICE_SECRET);
 * the browser never talks to it directly — this route forwards the service
 * credential and the server-resolved tenant, so tenant scoping is enforced
 * upstream. The tenant is derived from the trusted session boundary and the
 * signed onboarding cookie; a client-supplied `x-tenant-id` is never trusted
 * (R20 — tenant scoping must not be browser-assertable).
 */

import { NextRequest, NextResponse } from "next/server";

import { resolveCapabilityActor } from "@/lib/capability/actor";

const PIPELINE_URL = () => process.env.PIPELINE_URL || "https://pipeline.test.spineworkspace.com";

export async function GET(request: NextRequest) {
  const actor = await resolveCapabilityActor(request);
  if (!actor) {
    return NextResponse.json(
      { error: "Authentication required to review promotions" },
      { status: 401 }
    );
  }

  const secret = process.env.PIPELINE_SERVICE_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "PIPELINE_SERVICE_SECRET not configured" }, { status: 503 });
  }

  try {
    const response = await fetch(`${PIPELINE_URL()}/v1/memory/promotion/pending`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${secret}`,
        "x-tenant-id": actor.tenantId,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    });
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("[memory-promotion pending] Error:", error);
    return NextResponse.json({ error: "Memory promotion request failed" }, { status: 500 });
  }
}