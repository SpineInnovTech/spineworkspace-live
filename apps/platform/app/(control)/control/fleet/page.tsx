import { errorState, ok, Panel, PlatformBadge, unbound, type OperationalState } from "@spineworkspace/design-system";
import { AccessData, AccessTable } from "@/components/access/access-data";
import { ConsolePage } from "@/components/console/module-page";
import { asRecord, gatewayBase } from "@/lib/server/board/upstream";
import { requirePlatformOwner } from "@/lib/server/viewer";

export const dynamic = "force-dynamic";

interface FleetReadiness {
  status: "ready" | "degraded";
  services: { name: string; health: string; latency: string; httpStatus: string }[];
}

async function readGatewayReadiness(): Promise<OperationalState<FleetReadiness>> {
  const name = "Gateway · Fleet readiness";
  const source = { name, contract: "GET /health/ready" };
  const gateway = gatewayBase() || process.env.GATEWAY_URL?.trim().replace(/\/+$/, "");
  if (!gateway) return unbound(name, "Configure the Gateway ingress for this environment.");

  try {
    const response = await fetch(`${gateway}/health/ready`, {
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(8_000),
    });
    if (!response.ok && response.status !== 503) return errorState(source, name, `Gateway returned HTTP ${response.status}.`);
    const data = asRecord(await response.json());
    if (data?.service !== "gateway" || (data.status !== "ready" && data.status !== "degraded") || !Array.isArray(data.services) || data.services.length === 0) {
      return errorState(source, name, "Gateway returned an unexpected readiness response.");
    }
    const services: FleetReadiness["services"] = [];
    for (const record of data.services) {
      const row = asRecord(record);
      if (typeof row?.name !== "string" || typeof row.healthy !== "boolean") return errorState(source, name, "Gateway returned an unexpected service probe.");
      services.push({
        name: row.name,
        health: row.error === "binding_not_configured" ? "Unbound" : row.healthy ? "Healthy" : "Degraded",
        latency: typeof row.latency_ms === "number" && Number.isFinite(row.latency_ms) ? `${row.latency_ms} ms` : "Unreported",
        httpStatus: typeof row.status === "number" ? String(row.status) : "Unreported",
      });
    }
    return ok({ status: data.status, services }, { ...source, verifiedAt: new Date().toISOString() });
  } catch {
    return errorState(source, name, "Gateway readiness is unreachable.");
  }
}

export default async function FleetPage() {
  await requirePlatformOwner();
  const readiness = await readGatewayReadiness();

  return (
    <ConsolePage route="/control/fleet" description="Inspect the most recent Gateway readiness probes for downstream services.">
      <Panel title="Gateway readiness" className="max-w-4xl">
        <AccessData state={readiness}>
          {(data) => (
            <>
              <PlatformBadge variant={data.status === "ready" ? "success" : "warning"}>{data.status === "ready" ? "Ready" : "Degraded"}</PlatformBadge>
              <AccessTable
                headers={["Service", "Probe result", "Response time", "HTTP status"]}
                empty="Gateway reported no service probes."
                rows={data.services.map((row) => ({ id: row.name, cells: [row.name, row.health, row.latency, row.httpStatus] }))}
              />
            </>
          )}
        </AccessData>
      </Panel>
    </ConsolePage>
  );
}
