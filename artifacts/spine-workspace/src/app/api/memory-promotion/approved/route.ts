/**
 * Memory Promotion — approved org memory (Orient / Twin context).
 *
 * BFF proxy to Pipeline `GET /v1/memory/promotion/approved`.
 */

import { NextRequest, NextResponse } from "next/server";

import { resolveCapabilityActor } from "@/lib/capability/actor";

import { fetchPipelineReview } from "@/lib/server/pipeline-review-transport";
import { bearerFromRequestHeaders } from "@/lib/session";
import { canvasRequestOrigin } from "@/lib/public-request-origin";

export async function GET(request: NextRequest) {
  const actor = await resolveCapabilityActor(request);
  if (!actor) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const entityId = request.nextUrl.searchParams.get("entity_id");
  const limit = request.nextUrl.searchParams.get("limit");
  const query = new URLSearchParams();
  if (entityId) query.set("entity_id", entityId);
  if (limit) query.set("limit", limit);

  try {
    const publicOrigin = canvasRequestOrigin(request.headers, request.url);
    if (!publicOrigin) return NextResponse.json({ error: "origin_rejected" }, { status: 403 });
    const response = await fetchPipelineReview("approved", actor.tenantId, { query,
      bearer: bearerFromRequestHeaders(request.headers),
      requestOrigin: publicOrigin,
    });
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("[memory-promotion approved] Error:", error);
    return NextResponse.json({ error: "Memory promotion request failed" }, { status: 500 });
  }
}
