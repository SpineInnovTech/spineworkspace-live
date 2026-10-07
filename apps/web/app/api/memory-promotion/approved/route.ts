/**
 * Memory Promotion — approved org memory (Orient / Twin context).
 *
 * BFF proxy to Pipeline `GET /v1/memory/promotion/approved`.
 */

import { NextRequest, NextResponse } from "next/server";

import { resolveCapabilityActor } from "@/lib/capability/actor";

const PIPELINE_URL = () => process.env.PIPELINE_URL || "https://pipeline.test.spineworkspace.com";

export async function GET(request: NextRequest) {
  const actor = await resolveCapabilityActor(request);
  if (!actor) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const secret = process.env.PIPELINE_SERVICE_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "PIPELINE_SERVICE_SECRET not configured" }, { status: 503 });
  }

  const entityId = request.nextUrl.searchParams.get("entity_id");
  const limit = request.nextUrl.searchParams.get("limit");
  const query = new URLSearchParams();
  if (entityId) query.set("entity_id", entityId);
  if (limit) query.set("limit", limit);
  const suffix = query.toString() ? `?${query}` : "";

  try {
    const response = await fetch(`${PIPELINE_URL()}/v1/memory/promotion/approved${suffix}`, {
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
    console.error("[memory-promotion approved] Error:", error);
    return NextResponse.json({ error: "Memory promotion request failed" }, { status: 500 });
  }
}
