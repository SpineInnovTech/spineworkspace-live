/**
 * Proposal approve — governed decision, issued under the verified session.
 *
 * Replaces a browser-direct Gateway call that read its bearer token and
 * `x-tenant-id` from localStorage. Approval authority must never derive from
 * client-controlled state.
 *
 * NOTE: `/api/v1/proposals/*` matches no Gateway route prefix and falls through
 * to the bare `/api` catch-all (HUB_CONTROLLER), which is not bound in prod. The
 * governed approval path is `/api/v1/cognitive/hitl/resolve` (BFF → workflow);
 * moving to it is a payload-contract change and is tracked separately.
 */
import { NextRequest, NextResponse } from "next/server";

import { gatewayFetch, GatewayError } from "@/lib/gateway/proxy";

export async function POST(request: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;

  try {
    const data = await gatewayFetch(
      `/api/v1/proposals/${encodeURIComponent(id)}/approve`,
      { method: "POST", body }
    );
    return NextResponse.json(data);
  } catch (error) {
    if (error instanceof GatewayError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("[proposals:approve]", id, error);
    return NextResponse.json({ error: "Proposal approve failed" }, { status: 502 });
  }
}
