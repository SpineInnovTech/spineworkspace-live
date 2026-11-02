"use client";

import * as React from "react";

import { getRuntimeDomainView } from "@/components/l1/domain-view-runtime-registry";
import { domainViewDisplayName } from "@/components/domain-views/domain-view-display-names";
import { PageHeader } from "@/components/iw/primitives";
import { IwWorkCanvasPanel } from "@/components/iw/views/iw-work-canvas-panel";
import {
  DEPARTMENT_SPINE_PROJECTION,
  type UnifiedWorkSurfaceMode,
} from "@/components/iw/config/work-surface-index";
import type { DepartmentId } from "@/components/iw/config/department-schema";
import { WORK_VIEW_CONTRACT_LABELS } from "@/components/iw/contracts/work-view-contract";
import { resolveSpineManifestViewId } from "@/components/domain-views/domain-view-spine-bridge";
import { classifyWorkRow } from "@/components/iw/config/work-row-runtime-dispositions";
import { getProjectionOrNull } from "@/lib/projection-registry/registry";
import { cn } from "@/lib/utils";
import { PersonalOwnerScopeBoundary } from "@/components/iw/views/personal-owner-scope-boundary";
import { WorkRowUnavailablePanel } from "@/components/iw/views/work-row-unavailable-panel";
import { AgentRuntimeWiringPanel } from "@/components/iw/views/agent-runtime-wiring-panel";
import { WorkTwinLoopPanel } from "@/components/iw/views/work-twin-loop-panel";
import { AgentActivationDrawer } from "@/components/projections/agent-activation-drawer";

type WorkRegion = "view" | "canvas";

export function DomainWorkSidebarView({
  domainId,
  viewId,
  departmentId,
  surfaceMode,
}: {
  domainId: string;
  viewId: string;
  departmentId: DepartmentId;
  surfaceMode?: UnifiedWorkSurfaceMode;
}) {
  const [region, setRegion] = React.useState<WorkRegion>("view");
  const spineProjectionId =
    DEPARTMENT_SPINE_PROJECTION[departmentId] ?? DEPARTMENT_SPINE_PROJECTION["customer-success"];
  const spineViewId = resolveSpineManifestViewId(domainId, viewId, spineProjectionId);
  const manifestView = getProjectionOrNull(spineProjectionId)?.views.find(
    (v) => v.id === spineViewId || v.path === spineViewId || v.id === viewId || v.path === viewId
  );
  const label = domainViewDisplayName(domainId, viewId);
  const disposition = classifyWorkRow(domainId, viewId);
  const DomainComponent =
    disposition.kind === "runtime-bound" ? getRuntimeDomainView(domainId, viewId) : undefined;

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="flex-shrink-0 border-b px-6 py-4">
        <PageHeader
          title={label}
          description={
            surfaceMode === "spine-projection"
              ? `Spine truth (${WORK_VIEW_CONTRACT_LABELS["source-grounded-facts"]}). Twin, proposals, and ${WORK_VIEW_CONTRACT_LABELS.approval} run in-view per domain Work contract.`
              : "Domain view module — canonical entities from Spine when connected."
          }
        />
        <nav aria-label="Truth vs context" className="mt-3 flex flex-wrap gap-1">
          {(
            [
              { id: "view" as const, label: "View (truth)" },
              { id: "canvas" as const, label: "Canvas (context)" },
            ] as const
          ).map((slot) => (
            <button
              key={slot.id}
              type="button"
              aria-current={region === slot.id ? "page" : undefined}
              onClick={() => setRegion(slot.id)}
              className={cn(
                "min-h-8 rounded-md px-3 text-xs font-medium",
                region === slot.id
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:bg-muted/60"
              )}
            >
              {slot.label}
            </button>
          ))}
        </nav>
      </div>
      <AgentRuntimeWiringPanel domainId={domainId} viewId={viewId} />
      <WorkTwinLoopPanel domainId={domainId} viewId={viewId} />
      <div className="min-h-0 flex-1 overflow-auto">
        {region === "view" ? (
          DomainComponent ? (
            <PersonalOwnerScopeBoundary domainId={domainId}>
              <DomainComponent />
            </PersonalOwnerScopeBoundary>
          ) : (
            <WorkRowUnavailablePanel
              label={label}
              domainId={domainId}
              viewId={viewId}
              disposition={disposition}
            />
          )
        ) : (
          <IwWorkCanvasPanel
            spineProjectionId={spineProjectionId}
            viewId={spineViewId}
            viewLabel={label}
            viewEntity={manifestView?.entity}
          />
        )}
        <div className="mx-6 mb-6 mt-8 border-t pt-6">
          <AgentActivationDrawer
            key={`${domainId}:${viewId}`}
            domain={domainId}
            domainTitle={label}
            viewId={viewId}
            focusedEntityType={manifestView?.entity}
          />
        </div>
      </div>
    </div>
  );
}
