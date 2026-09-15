import { NextRequest, NextResponse } from "next/server";
import { gatewayFetch, GatewayError } from "@/lib/gateway/proxy";

/**
 * GET /api/spine/accounts/:accountId/attention
 * Account attention DTO — the Business Context → KPI → Signal → Work chain
 * for one Account, served by the canonical Spine workbench
 * (services/spine neon-workbench /api/v1/spine/accounts/:id/attention).
 *
 * Returns the account summary plus its canonical signals with evidence,
 * coverage/quality, lifecycle, and linked Work (owner, status, verification).
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ accountId: string }> }
) {
  try {
    const { accountId } = await params;
    if (!accountId) {
      return NextResponse.json({ error: "accountId required" }, { status: 400 });
    }

    const data = await gatewayFetch(
      `/api/v1/spine/accounts/${encodeURIComponent(accountId)}/attention`
    );

    return NextResponse.json(data);
  } catch (error) {
    console.error("Error fetching account attention:", error);

    if (error instanceof GatewayError) {
      return NextResponse.json(
        { error: `Gateway error: ${error.status}` },
        { status: error.status }
      );
    }

    return NextResponse.json(
      { error: "Failed to fetch account attention" },
      { status: 500 }
    );
  }
}
