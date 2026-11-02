import { NextResponse } from "next/server";
import type { ConnectedEcosystemResponse } from "@spineworkspace/contracts";
import { gatewayFetch } from "@/lib/gateway/proxy";
import {
  VERCEL_CONNECT_HOST,
  configuredConnectorBindings,
  connectSubjectFor,
  probeBinding,
  type VercelConnectStatus,
} from "@/lib/connectors/vercel-connect-bridge";
import {
  buildMarketplaceRows,
  isAdminRole,
  scopesFor,
  type EcosystemBinding,
} from "@/lib/connectors/connect-marketplace";
import { VercelConnectAuthError, requireConnectPrincipal } from "@/lib/connectors/vercel-connect-sync";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Connector marketplace for the signed-in user. Each row's status comes from
 * this user's own Connect grant (tenant-qualified subject); host reuse and
 * revocation history come from the tenant's ecosystem bindings. Tokens never
 * leave the probe.
 */
export async function GET() {
  try {
    const principal = await requireConnectPrincipal();
    const bindings = configuredConnectorBindings();
    const subject = connectSubjectFor(principal);

    const [probes, ecosystem] = await Promise.all([
      Promise.all(bindings.map((b) => probeBinding(b, subject, scopesFor(b.provider)))),
      gatewayFetch<ConnectedEcosystemResponse>("/api/v1/workbench/connected-ecosystem")
        .then((res) => (res.estate?.bindings ?? []) as readonly EcosystemBinding[])
        .catch(() => null),
    ]);

    const rows = buildMarketplaceRows({
      bindings,
      probes: new Map<string, VercelConnectStatus>(probes.map((p) => [p.uid, p.status])),
      ecosystem: ecosystem ?? [],
      currentUserId: principal.userId,
      vercelHost: VERCEL_CONNECT_HOST,
    });

    return NextResponse.json({
      rows,
      hostEvidence: ecosystem ? "observed" : "unavailable",
      isAdmin: isAdminRole(principal.role),
    });
  } catch (error) {
    if (error instanceof VercelConnectAuthError) {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    return NextResponse.json({ error: "Marketplace unavailable" }, { status: 502 });
  }
}
