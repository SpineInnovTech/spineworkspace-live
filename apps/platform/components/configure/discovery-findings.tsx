"use client";

import { Banner, DataTable, PlatformBadge, SourceStamp, type DataTableColumn } from "@spineworkspace/design-system/primitives";
import { useDiscovery, type DiscoveryScope } from "@/lib/hooks/use-discovery";

interface Finding {
  id: string;
  kind: "navigation" | "capability";
  label: string;
  route: string;
  state: "enabled" | "disabled";
}

const columns: Array<DataTableColumn<Finding>> = [
  { key: "kind", header: "Kind", width: "120px", render: (f) => <PlatformBadge variant={f.kind === "capability" ? "success" : "neutral"}>{f.kind}</PlatformBadge> },
  { key: "label", header: "Finding" },
  { key: "route", header: "Route / id", mono: true },
  { key: "state", header: "State", width: "110px", render: (f) => <PlatformBadge variant={f.state === "enabled" ? "success" : "warning"}>{f.state}</PlatformBadge> },
];

/**
 * Discovery findings as the Gateway published them. Agent-produced findings
 * will appear here as proposals (ProposalDiff) once the discovery agent output
 * contract is bound; nothing here is applied state.
 */
export function DiscoveryFindings({ scope }: { scope: DiscoveryScope }) {
  const { discovery, state } = useDiscovery(scope);

  if (state === "loading") return <div className="h-32 animate-pulse rounded-lg bg-muted" aria-busy="true" />;
  if (state !== "ready" || !discovery) {
    return (
      <Banner variant="warning" title="Discovery unavailable">
        {state === "unauthenticated"
          ? "Session required."
          : state === "no-membership"
            ? "No workspace membership for this account."
            : "The Gateway did not return a discovery projection."}
      </Banner>
    );
  }

  const nav = (discovery.navigation ?? []) as Array<{ id: string; label: string; href: string; enabled: boolean }>;
  const caps = (discovery.capabilities ?? []) as Array<{ id: string; label: string; enabled: boolean }>;
  const rows: Finding[] = [
    ...nav.map((n) => ({ id: `nav:${n.id}`, kind: "navigation" as const, label: n.label, route: n.href, state: n.enabled ? ("enabled" as const) : ("disabled" as const) })),
    ...caps.map((c) => ({ id: `cap:${c.id}`, kind: "capability" as const, label: c.label, route: c.id, state: c.enabled ? ("enabled" as const) : ("disabled" as const) })),
  ];

  return (
    <div className="flex flex-col gap-3">
      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(r) => r.id}
        filterPlaceholder="Filter findings…"
        caption="Discovery findings published by the Gateway"
        emptyState="The Gateway published no findings for this workspace."
      />
      <SourceStamp
        source={{
          name: "gateway /api/v1/workspace/discovery",
          contract: `trace ${discovery.traceId}`,
        }}
      />
    </div>
  );
}
