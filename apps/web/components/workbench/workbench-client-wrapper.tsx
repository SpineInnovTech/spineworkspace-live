"use client";

import { ProjectionDataProvider } from "@/lib/hooks/use-hydrate-projection";
import type { AuthorizedProjectionPayload } from "@/components/projections/domain-view-shell";
import type { ActiveContextBundle } from "@spineworkspace/context-contracts";
import { UnifiedWorkbench } from "@/components/workbench/unified-workbench";

interface WorkbenchClientWrapperProps {
  payload: AuthorizedProjectionPayload | null;
  activeContext: ActiveContextBundle | null;
  projectionId: string | null;
  initialSurface: "workbench" | "canvas" | "twin" | "library";
  initialDomainId?: string;
  initialViewId?: string;
  goalsContext?: import("@spineworkspace/context-contracts").GoalsCanvasSlice | null;
}

export function WorkbenchClientWrapper({
  payload,
  activeContext,
  projectionId,
  initialSurface,
  initialDomainId,
  initialViewId,
  goalsContext,
}: WorkbenchClientWrapperProps) {
  // Extract records for legacy UnifiedWorkbench interface
  const records = payload
    ? Object.values(payload.workbench.entities).flat().map((entity) => ({
        id: entity.id,
        title: entity.name,
        type: entity.entity_type,
        status: entity.status ?? "Active",
        owner: typeof entity.metadata?.owner === "string" ? entity.metadata.owner : "—",
        updated: entity.updated_at ?? new Date().toISOString(),
        stage: typeof entity.metadata?.stage === "string" ? entity.metadata.stage : "—",
        metric: entity.metadata?.arr ? `$${Number(entity.metadata.arr).toLocaleString()}` : "—",
      }))
    : [];

  return (
    <ProjectionDataProvider
      payload={payload}
      projectionId={projectionId}
      activeContext={activeContext}
      isGatewayConfigured={true}
    >
      <UnifiedWorkbench
        initialSurface={initialSurface}
        initialDomainId={initialDomainId}
        initialViewId={initialViewId}
        records={records}
        goalsContext={goalsContext}
      />
    </ProjectionDataProvider>
  );
}