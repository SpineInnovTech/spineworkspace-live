"use client";

import { useState } from "react";
import { EntityKanban } from "@/components/domain-views/workbench/entity-kanban";
import { EntityList } from "@/components/domain-views/workbench/entity-list";
import { useSpineEntitiesBatch } from "@/hooks/use-spine-entities";
import type { BusinessObject } from "@/lib/workspace/business-object";
import { getWorkspaceConfig } from "@/lib/workspace/workspace-config";

export function DepartmentWorkspace({
  department,
  industry = "general",
}: {
  department: string;
  industry?: string;
}) {
  const config = getWorkspaceConfig(department, industry);
  const [viewMode, setViewMode] = useState<string>(config?.views[0]?.mode || "kanban");

  if (!config) {
    return (
      <div className="p-6 text-sm text-muted-foreground">
        No workspace config found for department: {department}, industry: {industry}
      </div>
    );
  }

  const entities = useSpineEntitiesBatch([config.objectType]);
  const rows = (entities.data?.[config.objectType] as unknown as BusinessObject[] | undefined) || [];

  const columns =
    config.views
      .find((v) => v.mode === "table")
      ?.columns?.map((col) => ({
        ...col,
        accessor: col.id,
        sort: col.sort || ((a: any, b: any) => String(a).localeCompare(String(b))),
        render:
          col.render ||
          ((value: any) => (
            <span className="text-sm text-muted-foreground">{String(value ?? "—")}</span>
          )),
      })) || [];

  return (
    <div className="h-full flex flex-col bg-background">
      <div className="flex-shrink-0 border-b border-border bg-white border-[var(--iw-border)]/50 backdrop-blur px-6 py-3 flex items-center justify-between">
        <div>
          <h1 className="text-xl">{config.label}</h1>
          <p className="text-xs text-muted-foreground mt-0.5">{config.description}</p>
        </div>
        <div className="flex items-center gap-1 bg-muted/30 p-1 rounded-lg">
          {config.views.map((view) => (
            <button
              key={view.mode + view.label}
              onClick={() => setViewMode(view.label)}
              className={
                view.label === viewMode
                  ? "bg-primary/10 text-primary font-medium"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }
            >
              {view.label}
            </button>
          ))}
        </div>
      </div>
      <div className="flex-1 overflow-hidden">
        {viewMode === "kanban" && (
          <EntityKanban
            entities={rows}
            stages={config.stages || []}
            getStage={(e: any) =>
              String(
                (e.fields || []).find(
                  (f: any) => f.id === config.fields.find((f) => f.fieldType === "select")?.id
                )?.value ||
                  config.stages?.[0]?.id ||
                  ""
              )
            }
            setStage={() => {}}
            title={`${config.label} Board`}
            emptyMessage={`No ${config.objectType} yet`}
            loading={entities.isLoading}
          />
        )}
        {viewMode === "table" && (
          <EntityList
            entities={rows}
            columns={columns}
            title={`${config.label}`}
            emptyMessage={`No ${config.objectType} match your filters`}
            loading={entities.isLoading}
            defaultSort={config.views.find((v) => v.mode === "table")?.defaultSort}
          />
        )}
      </div>
    </div>
  );
}
