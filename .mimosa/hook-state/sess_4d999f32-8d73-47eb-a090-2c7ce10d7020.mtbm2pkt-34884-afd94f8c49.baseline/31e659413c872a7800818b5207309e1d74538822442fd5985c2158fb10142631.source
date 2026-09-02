"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
import type { BusinessObject } from "@/lib/workspace/business-object";
import type { WorkspaceStageConfig } from "@/lib/workspace/workspace-config";

interface EntityKanbanProps {
  entities: BusinessObject[];
  stages: WorkspaceStageConfig[];
  getStage: (entity: BusinessObject) => string;
  setStage?: (entityId: string, stageId: string) => void;
  title?: string;
  emptyMessage?: string;
  loading?: boolean;
}

export function EntityKanban({
  entities,
  stages,
  getStage,
  title,
  emptyMessage = "No items",
  loading,
}: EntityKanbanProps) {
  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      {title && <h2 className="text-lg font-semibold">{title}</h2>}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {stages.map((stage) => {
          const stageEntities = entities.filter((e) => getStage(e) === stage.id);
          return (
            <div key={stage.id} className="bg-card/50 border rounded-xl p-3 flex flex-col gap-2">
              <div className="flex items-center justify-between pb-2 border-b">
                <span className="text-xs font-semibold uppercase tracking-wider">
                  {stage.label}
                </span>
                <Badge variant="secondary" className="text-[10px]">
                  {stageEntities.length}
                </Badge>
              </div>
              <div className="space-y-2 flex-1 overflow-y-auto">
                {stageEntities.length === 0 ? (
                  <p className="text-xs text-muted-foreground p-2">{emptyMessage}</p>
                ) : (
                  stageEntities.map((e) => (
                    <Card key={e.id} className="p-3 text-xs bg-background/60 shadow-xs">
                      <p className="font-medium text-foreground">{e.name || e.id}</p>
                      {e.createdAt && (
                        <p className="text-[10px] text-muted-foreground mt-1">
                          {new Date(e.createdAt).toLocaleDateString()}
                        </p>
                      )}
                    </Card>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
