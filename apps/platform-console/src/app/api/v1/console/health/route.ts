import { NextResponse } from "next/server";
import { resolveActor } from "@/lib/server/session";
import { fetchDiscovery, fetchConnectorRegistry } from "@/lib/server/gateway";

export async function GET() {
  const actor = await resolveActor();
  if (!actor) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const [discoveryResult, registryResult] = await Promise.all([
    fetchDiscovery(actor),
    fetchConnectorRegistry(actor),
  ]);

  const metrics: Array<{ label: string; value: string; status: string }> = [];
  const health = discoveryResult.ok ? discoveryResult.data.health : null;

  if (health) {
    metrics.push({
      label: "Gateway",
      value: health.gateway,
      status: health.gateway === "healthy" ? "excellent" : health.gateway === "degraded" ? "fair" : "critical",
    });
    metrics.push({
      label: "Spine",
      value: health.spine,
      status: health.spine === "healthy" ? "excellent" : health.spine === "degraded" ? "fair" : "critical",
    });
    metrics.push({
      label: "Integrations",
      value: health.integrations,
      status: health.integrations === "healthy" ? "excellent" : health.integrations === "degraded" ? "fair" : "critical",
    });
  }

  if (discoveryResult.ok) {
    const c = discoveryResult.data.connectors;
    metrics.push({
      label: "Connector Health",
      value: `${c.connected} / ${c.available}`,
      status: c.degraded === 0 ? "excellent" : c.degraded <= 2 ? "good" : "fair",
    });
    metrics.push({
      label: "Pending Approvals",
      value: String(discoveryResult.data.approvals.pending),
      status: discoveryResult.data.approvals.urgent > 0 ? "fair" : "good",
    });
  }

  if (registryResult.ok) {
    metrics.push({
      label: "Connector Registry",
      value: `${registryResult.data.count} registered`,
      status: "good",
    });
  }

  return NextResponse.json({
    metrics,
    state: discoveryResult.ok ? discoveryResult.data.state : "unknown",
  });
}
