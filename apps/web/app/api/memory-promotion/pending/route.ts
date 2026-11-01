/**
 * Memory Promotion — pending candidates (G-41 review surface, read half).
 *
 * BFF proxy to the Pipeline worker's `GET /v1/memory/promotion/pending`.
 * Pipeline is internal-only (cf-worker service binding or SERVICE_SECRET);
 * the browser never talks to it directly — this route uses a private service
 * binding and the server-resolved tenant, so tenant scoping is enforced
 * upstream. The tenant is derived from the Gateway-validated session;
 * a client-supplied `x-tenant-id` is never trusted
 * (R20 — tenant scoping must not be browser-assertable).
 */

import { NextRequest, NextResponse } from "next/server";

import { resolveCapabilityActor } from "@/lib/capability/actor";

import { fetchPipelineReview } from "@/lib/server/pipeline-review-transport";
import { bearerFromRequestHeaders } from "@/lib/session";
import { canvasRequestOrigin } from "@/lib/public-request-origin";

export async function GET(request: NextRequest) {
  const actor = await resolveCapabilityActor(request);
  if (!actor) {
    return NextResponse.json(
      { error: "Authentication required to review promotions" },
      { status: 401 }
    );
  }

  try {
    const publicOrigin = canvasRequestOrigin(request.headers, request.url);
    if (!publicOrigin) return NextResponse.json({ error: "origin_rejected" }, { status: 403 });
    const response = await fetchPipelineReview("pending", actor.tenantId, {
      bearer: bearerFromRequestHeaders(request.headers),
      requestOrigin: publicOrigin,
    });
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("[memory-promotion pending] Error:", error);
    return NextResponse.json({ error: "Memory promotion request failed" }, { status: 500 });
  }
}
