/**
 * Memory Promotion — pending candidates (G-41 review surface, read half).
 *
 * BFF proxy to the Pipeline worker's `GET /v1/memory/promotion/pending`.
 * Pipeline is internal-only (cf-worker service binding or SERVICE_SECRET);
 * the browser never talks to it directly — this route forwards the service
 * credential and the resolved tenant, so tenant scoping is enforced upstream.
 */

import { NextRequest, NextResponse } from "next/server";

const PIPELINE_URL =
  process.env.PIPELINE_URL || "https://pipeline.test.integratewise.ai";
const DEFAULT_TENANT = process.env.NEXT_PUBLIC_TENANT_ID || "iw-customer-zero";

export async function GET(request: NextRequest) {
  const secret = process.env.PIPELINE_SERVICE_SECRET;
  if (!secret) {
    return NextResponse.json(
      { error: "PIPELINE_SERVICE_SECRET not configured" },
      { status: 503 }
    );
  }

  const tenantId = request.headers.get("x-tenant-id") || DEFAULT_TENANT;

  try {
    const response = await fetch(`${PIPELINE_URL}/v1/memory/promotion/pending`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${secret}`,
        "x-tenant-id": tenantId,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    });
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("[memory-promotion pending] Error:", error);
    return NextResponse.json(
      { error: "Memory promotion request failed" },
      { status: 500 }
    );
  }
}
