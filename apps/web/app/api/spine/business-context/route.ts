/**
 * Business Context API — GET /api/spine/business-context?domain=<KPIDomain>
 */

import { NextResponse } from "next/server";

import {
  authorizationFromRequestHeaders,
  fetchBusinessContext,
} from "@/lib/spine/fetch-business-context";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const authorization = authorizationFromRequestHeaders(request.headers);
  const rawDomain = new URL(request.url).searchParams.get("domain")?.trim() || undefined;
  const mine = new URL(request.url).searchParams.get("mine") === "true";

  const result = await fetchBusinessContext({
    authorization,
    domain: rawDomain,
    mine,
  });

  if (result.status === "bad_domain") {
    return NextResponse.json(
      { error: "unknown_projection_domain", domain: result.domain },
      { status: 400 }
    );
  }
  if (result.status === "denied") {
    return NextResponse.json(
      { error: "projection_not_authorized" },
      { status: result.httpStatus, headers: { "Cache-Control": "private, no-store" } }
    );
  }
  if (result.status !== "ok") {
    return NextResponse.json(
      { error: "business_context_unavailable" },
      { status: 503, headers: { "Cache-Control": "private, no-store" } }
    );
  }

  return NextResponse.json(result.body, {
    headers: { "Cache-Control": "private, no-store" },
  });
}
