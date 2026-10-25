"use client";

/**
 * Canvas Workspace Surface (S2)
 *
 * Collaborative, block-based workspace (inspired by Coda / Superhuman Docs)
 * enhanced with Spine Fabric, live projections, and Spine Twin.
 *
 * Modes:
 * - "document": Rich text + interactive data/AI blocks
 * - "database": Structured projection table
 * - "graph": Context & relationship lineage graph
 */

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText, Database, Share2, Bot, ArrowLeft } from "lucide-react";
import { CanvasSurface } from "@/components/projections/canvas-surface";
import type { CanvasViewMode } from "@spineworkspace/contracts";
import type { ProjectionRecord } from "@/components/projections/projection-surfaces";
import type { SelectedEntity } from "@/components/projections/projection-shell";
import { WorkbenchScopedContextRibbon } from "@/components/workbench/workbench-scoped-context-ribbon";
import type { GoalsCanvasSlice } from "@spineworkspace/context-contracts";

export interface CanvasWorkspaceSurfaceProps {
  goalsContext?: GoalsCanvasSlice | null;
  goalsAccountId?: string;
  onBackToWorkbench?: () => void;
  onOpenTwinWithContext?: (focalEntity: SelectedEntity) => void;
  records?: ProjectionRecord[];
  onSelectEntity?: (entity: SelectedEntity) => void;
  className?: string;
}

export function CanvasWorkspaceSurface({
  goalsContext,
  goalsAccountId,
  onBackToWorkbench,
  onOpenTwinWithContext,
  records,
  onSelectEntity,
  className,
}: CanvasWorkspaceSurfaceProps) {
  const [activeCanvasMode, setActiveCanvasMode] = useState<CanvasViewMode>("document");

  return (
    <div
      className={cn("flex flex-col space-y-4 p-6 max-w-7xl mx-auto w-full", className)}
      data-testid="canvas-workspace-surface"
    >
      <WorkbenchScopedContextRibbon
        goalsContext={goalsContext}
        accountId={goalsAccountId}
        domainLabel="Canvas"
      />

      {/* Top Header & Sub-Mode Toggles */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/80 pb-3.5">
        <div className="flex items-center gap-3">
          {onBackToWorkbench && (
            <Button
              variant="outline"
              size="sm"
              className="h-7 text-xs flex items-center gap-1"
              onClick={onBackToWorkbench}
            >
              <ArrowLeft className="h-3 w-3" />
              <span>Workbench</span>
            </Button>
          )}
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold tracking-tight text-foreground">
                Spine Canvas Document
              </h2>
              <Badge variant="outline" className="text-xs font-mono">
                S2 Canvas
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              Document-first collaborative workspace shared between human authority and Spine Twin.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Sub-modes: Document | Database | Graph */}
          <div className="flex items-center gap-1 rounded-lg border border-border bg-muted/40 p-0.5">
            <Button
              size="sm"
              variant={activeCanvasMode === "document" ? "secondary" : "ghost"}
              className={cn(
                "h-7 px-2.5 text-xs font-medium flex items-center gap-1",
                activeCanvasMode === "document" && "bg-background shadow-xs text-foreground font-semibold"
              )}
              onClick={() => setActiveCanvasMode("document")}
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Document</span>
            </Button>

            <Button
              size="sm"
              variant={activeCanvasMode === "database" ? "secondary" : "ghost"}
              className={cn(
                "h-7 px-2.5 text-xs font-medium flex items-center gap-1",
                activeCanvasMode === "database" && "bg-background shadow-xs text-foreground font-semibold"
              )}
              onClick={() => setActiveCanvasMode("database")}
            >
              <Database className="h-3.5 w-3.5" />
              <span>Database</span>
            </Button>

            <Button
              size="sm"
              variant={activeCanvasMode === "graph" ? "secondary" : "ghost"}
              className={cn(
                "h-7 px-2.5 text-xs font-medium flex items-center gap-1",
                activeCanvasMode === "graph" && "bg-background shadow-xs text-foreground font-semibold"
              )}
              onClick={() => setActiveCanvasMode("graph")}
            >
              <Share2 className="h-3.5 w-3.5" />
              <span>Graph</span>
            </Button>
          </div>

          {/* Contextual Ask Twin */}
          <Button
            size="sm"
            variant="outline"
            className="h-7 text-xs font-medium flex items-center gap-1.5 border-indigo-500/30 text-indigo-600 dark:text-indigo-400 bg-indigo-50/40 dark:bg-indigo-950/20"
            onClick={() =>
              onOpenTwinWithContext?.({
                id: "doc_renewal_plan_2026",
                name: "Acme Corp — 2026 Renewal Strategy",
                type: "Document",
              })
            }
          >
            <Bot className="h-3.5 w-3.5" />
            <span>Analyze with Twin</span>
          </Button>
        </div>
      </div>

      {/* Embedded Canvas Surface with Selected Mode */}
      <div className="rounded-2xl border border-border/80 bg-card/60 p-4 shadow-xs">
        <CanvasSurface
          pageTitle="Acme Corp — 2026 Customer Renewal Strategy"
          breadcrumbs={["Customer Success", "Accounts", "Acme Corp", "Renewal Plan"]}
          intro="Governed interactive document synthesizing operational signals, contractual constraints, and AI counterpart actions."
          subpages={[
            { id: "overview", title: "Renewal Overview", icon: "file" },
            { id: "sovereignty", title: "Clause 14.2 Sovereignty", icon: "target" },
            { id: "telemetry", title: "Account Telemetry", icon: "calendar" },
          ]}
          onSelect={(ent) => onSelectEntity?.(ent)}
          records={records}
          domain="Customer Success"
          defaultMode={activeCanvasMode}
        />
      </div>
    </div>
  );
}
