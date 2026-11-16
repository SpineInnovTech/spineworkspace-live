"use client";

import { KPI, KPIGrid } from "@spineworkspace/design-system/primitives";
import type { DiscoveryState } from "@/lib/hooks/use-discovery";
import type { SharedConnection, WorkspaceDiscoveryProjection } from "@/lib/api-client";

export function describeDiscoveryState(state: DiscoveryState): string {
  switch (state) {
    case "loading":
      return "Loading…";
    case "unauthenticated":
      return "Sign in to resolve this workspace";
    case "no-membership":
      return "No workspace membership for this account";
    case "error":
      return "Discovery unavailable";
    default:
      return "";
  }
}

export function OverviewStats({
  discovery,
  discoveryState,
  connections,
  connectionsLoading,
  connectionsError,
}: {
  discovery: WorkspaceDiscoveryProjection | null;
  discoveryState: DiscoveryState;
  connections: SharedConnection[] | null;
  connectionsLoading: boolean;
  connectionsError: boolean;
}) {
  const ready = discoveryState === "ready" && discovery !== null;
  const pending = discoveryState === "loading" ? "…" : "—";
  const unavailableHint = describeDiscoveryState(discoveryState);
  const enabledCapabilities = ready ? discovery.capabilities.filter((capability) => capability.enabled).length : 0;
  const totalCapabilities = ready ? discovery.capabilities.length : 0;
  const connected = connections?.filter((connection) => connection.status === "connected").length ?? 0;
  const connectionsValue = connectionsLoading ? "…" : connectionsError ? "—" : String(connected);
  const connectionsHint = connectionsLoading
    ? "Loading…"
    : connectionsError
      ? "Connections unavailable"
      : connections && connections.length > connected
        ? `${connections.length - connected} need attention`
        : "Shared connections";

  return (
    <KPIGrid>
      <KPI
        label="Workspace"
        value={ready ? discovery.workspaceId : pending}
        hint={ready ? `Tenant ${discovery.tenantId}` : unavailableHint}
        tone={ready ? "info" : "neutral"}
        className="min-w-0"
      />
      <KPI
        label="Role"
        value={ready ? discovery.role : pending}
        hint={ready ? `${discovery.profile} profile · ${discovery.entitlement} plan` : unavailableHint}
        tone={ready ? "success" : "neutral"}
      />
      <KPI
        label="Capabilities"
        value={ready ? `${enabledCapabilities}/${totalCapabilities}` : pending}
        hint={ready ? "Enabled for your role" : unavailableHint}
        tone={ready ? "info" : "neutral"}
      />
      <KPI
        label="Integrations"
        value={connectionsValue}
        hint={connectionsHint}
        tone={connectionsError ? "warning" : connected > 0 ? "success" : "neutral"}
      />
    </KPIGrid>
  );
}
