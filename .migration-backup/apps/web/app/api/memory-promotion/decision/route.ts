/**
 * Memory Promotion — reviewer decision (G-41 review surface, write half).
 *
 * BFF proxy to the Pipeline worker's `POST /v1/memory/promotion/decision`.
 * `reviewer_id` is injected server-side from the Gateway-validated session —
 * a client-supplied reviewer is never trusted, because separation of duties
 * (reviewer != requester) is meaningless if the reviewer is self-declared.
 */

import { NextRequest, NextResponse } from "next/server";

import { resolveCapabilityActor } from "@/lib/capability/actor";

import { fetchPipelineReview } from "@/lib/server/pipeline-review-transport";
import { bearerFromRequestHeaders } from "@/lib/session";
import { canvasRequestOrigin } from "@/lib/public-request-origin";

export async function POST(request: NextRequest) {
  const actor = await resolveCapabilityActor(request);
  if (!actor) {
    return NextResponse.json(
      { error: "Authentication required to review promotions" },
      { status: 401 }
    );
  }

  const reviewerId = actor.actorId;
  if (!reviewerId) {
    return NextResponse.json(
      { error: "Authentication required to review promotions" },
      { status: 401 }
    );
  }

  const tenantId = actor.tenantId;

  try {
    const publicOrigin = canvasRequestOrigin(request.headers, request.url);
    if (!publicOrigin) return NextResponse.json({ error: "origin_rejected" }, { status: 403 });
    const body = (await request.json().catch(() => ({}))) as {
      memory_id?: string;
      decision?: string;
      reason?: string;
    };

    const response = await fetchPipelineReview("decision", tenantId, {
      bearer: bearerFromRequestHeaders(request.headers),
      requestOrigin: publicOrigin,
      body: {
        memory_id: body.memory_id,
        decision: body.decision,
        reviewer_id: reviewerId,
        ...(body.reason ? { reason: body.reason } : {}),
      },
    });
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("[memory-promotion decision] Error:", error);
    return NextResponse.json({ error: "Memory promotion decision failed" }, { status: 500 });
  }
}
