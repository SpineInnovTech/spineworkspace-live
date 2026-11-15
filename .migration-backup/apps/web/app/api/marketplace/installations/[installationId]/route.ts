import { NextRequest, NextResponse } from "next/server";
import { gatewayFetchJson, requireMarketplaceBffAuth } from "@/lib/marketplace/gateway-bff";

export const runtime = "nodejs";

/** GET — installation status for the authenticated tenant. */
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ installationId: string }> }
) {
  const auth = await requireMarketplaceBffAuth(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { installationId } = await context.params;
  if (!installationId) {
    return NextResponse.json({ error: "installationId required" }, { status: 400 });
  }

  const result = await gatewayFetchJson(
    auth.bearer,
    auth.tenantId,
    `/api/v1/marketplace/installations/${encodeURIComponent(installationId)}`
  );

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  return NextResponse.json(result.data, { status: result.status });
}
