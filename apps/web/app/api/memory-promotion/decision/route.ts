/**
 * Memory Promotion — reviewer decision (G-41 review surface, write half).
 *
 * BFF proxy to the Pipeline worker's `POST /v1/memory/promotion/decision`.
 * `reviewer_id` is injected server-side from the authenticated Clerk session —
 * a client-supplied reviewer is never trusted, because separation of duties
 * (reviewer != requester) is meaningless if the reviewer is self-declared.
 */

import { NextRequest, NextResponse } from "next/server";

import { resolveCapabilityActor } from "@/lib/capability/actor";

const PIPELINE_URL = () => process.env.PIPELINE_URL || "https://pipeline.test.spineworkspace.com";

async function getReviewerId(): Promise<string | null> {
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

  const reviewerId = await getReviewerId();
  if (!reviewerId) {
    return NextResponse.json(
      { error: "Authentication required to review promotions" },
      { status: 401 }
    );
  }

  const tenantId = actor.tenantId;

  try {
    const body = (await request.json().catch(() => ({}))) as {
      memory_id?: string;
      decision?: string;
      reason?: string;
    };

    const response = await fetch(`${PIPELINE_URL()}/v1/memory/promotion/decision`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secret}`,
        "x-tenant-id": tenantId,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        memory_id: body.memory_id,
        decision: body.decision,
        reviewer_id: reviewerId,
        ...(body.reason ? { reason: body.reason } : {}),
      }),
    });
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("[memory-promotion decision] Error:", error);
    return NextResponse.json({ error: "Memory promotion decision failed" }, { status: 500 });
  }
}
