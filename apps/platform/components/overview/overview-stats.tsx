"use client";

import { Layers, Network, ShieldCheck, Zap } from "lucide-react";
import { Card, CardContent } from "@spineworkspace/design-system/components/ui/card";

import type { DiscoveryState } from "@/lib/hooks/use-discovery";
import type { SharedConnection, WorkspaceDiscoveryProjection } from "@/lib/api-client";

type Tone = "default" | "success" | "warning" | "muted";

const toneClass: Record<Tone, string> = {
  default: "text-foreground",
  success: "text-success",
  warning: "text-warning",
  muted: "text-muted-foreground",
};

function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "default",
}: {
  label: string;
  value: string;
  hint?: string;
  icon: React.ComponentType<{ className?: string }>;
  tone?: Tone;
}) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</p>
          <Icon className={`size-4 ${toneClass[tone]}`} aria-hidden />
        </div>
        <p className={`mt-2 text-2xl font-semibold tracking-tight ${toneClass[tone]}`}>{value}</p>
        {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
      </CardContent>
    </Card>
  );
}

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

  const enabledCapabilities = ready ? discovery.capabilities.filter((c) => c.enabled).length : 0;
  const totalCapabilities = ready ? discovery.capabilities.length : 0;

  const connected = connections?.filter((c) => c.status === "connected").length ?? 0;
  const connectionsValue = connectionsLoading ? "…" : connectionsError ? "—" : String(connected);
  const connectionsHint = connectionsLoading
    ? "Loading…"
    : connectionsError
      ? "Connections unavailable"
      : connections && connections.length > connected
        ? `${connections.length - connected} need attention`
        : "Shared connections";

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard
        label="Workspace"
        value={ready ? discovery.workspaceId : pending}
        hint={ready ? `Tenant ${discovery.tenantId}` : unavailableHint}
        icon={Layers}
        tone={ready ? "default" : "muted"}
      />
      <StatCard
        label="Role"
        value={ready ? discovery.role : pending}
        hint={ready ? `${discovery.profile} profile · ${discovery.entitlement} plan` : unavailableHint}
        icon={ShieldCheck}
        tone={ready ? "success" : "muted"}
      />
      <StatCard
        label="Capabilities"
        value={ready ? `${enabledCapabilities}/${totalCapabilities}` : pending}
        hint={ready ? "Enabled for your role" : unavailableHint}
        icon={Zap}
        tone={ready ? "default" : "muted"}
      />
      <StatCard
        label="Integrations"
        value={connectionsValue}
        hint={connectionsHint}
        icon={Network}
        tone={connectionsLoading || connectionsError ? "muted" : "default"}
      />
    </div>
  );
}
