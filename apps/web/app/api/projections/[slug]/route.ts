/**
 * Projection read for the Workbench.
 *
 * Replaces a browser-direct call to the Gateway. Tenant and actor come from the
 * verified session inside gatewayFetch/the Gateway — never from client state.
 */
import { NextRequest, NextResponse } from "next/server";

import { gatewayFetch, GatewayError } from "@/lib/gateway/proxy";

export async function GET(_request: NextRequest, ctx: { params: Promise<{ slug: string }> }) {
  const { slug } = await ctx.params;
  try {
    const data = await gatewayFetch(`/api/v1/projections/${encodeURIComponent(slug)}`);
    return NextResponse.json(data);
  } catch (error) {
    if (error instanceof GatewayError) {
      // Surface the failure. Never substitute placeholder records or metrics —
      // a projection that masks a backend failure with demo data is a stop-ship
      // condition in the release gates.
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("[projections]", slug, error);
    return NextResponse.json({ error: "Projection unavailable" }, { status: 502 });
  }
}
