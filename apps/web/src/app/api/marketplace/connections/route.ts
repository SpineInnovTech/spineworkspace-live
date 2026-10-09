import { NextResponse } from "next/server";
import { requireMarketplaceBffAuth } from "@/lib/marketplace/gateway-bff";
import { assertedConnectionsTenant } from "@/lib/marketplace/connections-tenant";
import { spineStore } from "@/lib/spine/spine-store.server";

export async function GET(request: Request) {
  const auth = await requireMarketplaceBffAuth(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const requested = new URL(request.url).searchParams.get("tenant");
  const tenant = assertedConnectionsTenant(auth.tenantId, requested);
  if (!tenant.ok) {
    return NextResponse.json({ error: "Tenant mismatch", code: tenant.code }, { status: 403 });
  }

  try {
    const connections = await spineStore.listConnections(tenant.tenantId);
    return NextResponse.json({ connections });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load connections" },
      { status: 500 }
    );
  }
}
