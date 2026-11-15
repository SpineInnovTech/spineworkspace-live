"use client";

import * as React from "react";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader } from "@/components/iw/primitives";
import { DEPT_MAP, type DepartmentId } from "@/components/iw/config/department-schema";
import { useRoleProjection } from "@/components/iw/state/role-context";
import {
  parseExpandableViewKey,
  resolveUnifiedWorkSurface,
} from "@/components/iw/config/work-surface-index";
import { getRuntimeDomainView } from "@/components/l1/domain-view-runtime-registry";
import { getProjectionOrNull } from "@/lib/projection-registry/registry";
import { IwWorkCanvasPanel } from "@/components/iw/views/iw-work-canvas-panel";
import { domainViewDisplayName } from "@/components/domain-views/domain-view-display-names";
import { cn } from "@/lib/utils";

type WorkRegion = "view" | "canvas";

function DomainTruthView({ domainId, viewId }: { domainId: string; viewId: string }) {
  const Component = getRuntimeDomainView(domainId, viewId);
  if (!Component) return null;
  return <Component />;
}

export function UnifiedDepartmentWork({ departmentId }: { departmentId: DepartmentId }) {
  const { projection } = useRoleProjection();
  const dept = DEPT_MAP[departmentId];
  const surface = React.useMemo(
    () =>
      resolveUnifiedWorkSurface(departmentId, projection?.industry ?? "SAAS_TECH"),
    [departmentId, projection?.industry]
  );

  const defaultKey =
    surface.expandableViewIds.find((key) => {
      const { domainId, viewId } = parseExpandableViewKey(key);
      return domainId === surface.primaryDomainId && viewId === surface.entryViewId;
    }) ??
    surface.expandableViewIds[0] ??
    `${surface.primaryDomainId}:${surface.entryViewId}`;

  const [activeKey, setActiveKey] = React.useState(defaultKey);
  const [region, setRegion] = React.useState<WorkRegion>("view");

  React.useEffect(() => {
    setActiveKey(defaultKey);
  }, [defaultKey]);

  const { domainId, viewId } = parseExpandableViewKey(activeKey);
  const hasMultipleViews = surface.expandableViewIds.length > 1;
  const manifestView = getProjectionOrNull(surface.spineProjectionId)?.views.find(
    (v) => v.id === viewId || v.path === viewId
  );
  const viewEntity = manifestView?.entity;
  const viewLabel = domainViewDisplayName(domainId, viewId);

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="flex-shrink-0 border-b px-6 py-4">
        <PageHeader
          title={dept.workbenchLabel}
          description="One work surface: Views hold Spine truth (entities & work state); Canvas holds composable context (Coda-style blocks, signals, Twin links)."
        />
        <nav
          aria-label="Truth vs context"
          className="mt-4 flex flex-wrap gap-1 border-b border-transparent pb-2"
        >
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
                "min-h-9 rounded-md px-3 text-sm font-medium transition-colors",
                region === slot.id
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
              )}
            >
              {slot.label}
            </button>
          ))}
        </nav>
        {region === "view" && hasMultipleViews ? (
          <Tabs value={activeKey} onValueChange={setActiveKey} className="mt-2">
            <TabsList className="h-auto flex-wrap justify-start gap-1 bg-transparent p-0">
              {surface.expandableViewIds.map((key) => {
                const parsed = parseExpandableViewKey(key);
                return (
                  <TabsTrigger
                    key={key}
                    value={key}
                    className="data-[state=active]:bg-secondary rounded-md px-3 py-1.5 text-xs"
                  >
                    {domainViewDisplayName(parsed.domainId, parsed.viewId)}
                  </TabsTrigger>
                );
              })}
            </TabsList>
          </Tabs>
        ) : null}
      </div>
      <div className="min-h-0 flex-1 overflow-auto">
        {region === "view" ? (
          getRuntimeDomainView(domainId, viewId) ? (
            <DomainTruthView domainId={domainId} viewId={viewId} />
          ) : (
            <section role="status" aria-label="Work view unavailable" className="p-6">
              <p className="text-sm text-muted-foreground">
                No truth-bearing view is registered for {domainId}/{viewId}. Connect integrations to
                hydrate canonical entities — canvas context stays empty until then.
              </p>
            </section>
          )
        ) : (
          <IwWorkCanvasPanel
            spineProjectionId={surface.spineProjectionId}
            viewId={viewId}
            viewLabel={viewLabel}
            viewEntity={viewEntity}
          />
        )}
      </div>
    </div>
  );
}
