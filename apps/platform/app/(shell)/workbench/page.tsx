"use client";

import { useState } from "react";
import {
  FileText,
  Users,
  Clock,
  Table2,
  Sparkles,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Loader2,
  Eye,
  Edit,
  Trash2,
  Plus,
  Filter,
  Download,
  ChevronDown,
  ChevronUp,
  ChevronRight,
} from "lucide-react";
import { BlockEditor } from "@/components/workspace/block-editor";
import { EntityTable } from "@/components/workbench/entity-table";
import { GovernancePanel } from "@/components/governance/governance-panel";
import { useProjections } from "@/hooks/use-projections";

export default function WorkbenchPage() {
  const { data: projections, isLoading, refetch } = useProjections();
  const [activeTab, setActiveTab] = useState<"canvas" | "entities" | "governance">("canvas");
  const [selectedEntity, setSelectedEntity] = useState<any>(null);

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 p-6 pb-24">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
        <FileText className="size-3.5" />
        Workbench
        <span>/</span>
        <span className="text-foreground">Ops / Q3 Rollout</span>
      </div>

      {/* Meta row */}
      <div className="flex flex-wrap items-center gap-4 border-b border-border pb-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <Users className="size-3.5" />3 collaborators
        </span>
        <span className="flex items-center gap-1.5">
          <Clock className="size-3.5" />
          Edited 6 minutes ago
        </span>
        <span className="flex items-center gap-1.5 rounded-full border border-border bg-card px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider">
          <span className="size-1.5 rounded-full bg-success" aria-hidden />
          Twin syncing
        </span>
        <span className="flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/5 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-primary">
          <Sparkles className="size-3" />
          AI-assisted
        </span>
      </div>

      {/* Tab navigation */}
      <div className="flex gap-1 border-b border-border">
        {[
          { id: "canvas", label: "Canvas", icon: FileText },
          { id: "entities", label: "Entities", icon: Table2 },
          { id: "governance", label: "Governance", icon: ShieldCheck },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-1.5 px-3 py-2 text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? "text-foreground border-b-2 border-primary"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <tab.icon className="size-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="grid gap-6 lg:grid-cols-5">
        {/* Main pane - 3 or 4 cols */}
        <div className={activeTab === "entities" ? "lg:col-span-5" : "lg:col-span-3"}>
          {activeTab === "canvas" && (
            <>
              <BlockEditor />
              <p className="mt-6 text-xs text-muted-foreground">
                Hover a block to insert, reorder, or delete. Everything on this canvas is full CRUD
                — Twin keeps it linked to your connected tools.
              </p>
            </>
          )}

          {activeTab === "entities" && (
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Table2 className="size-5 text-muted-foreground" />
                  <span className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
                    Entity projection
                  </span>
                  {projections?.entities && (
                    <span className="rounded-full bg-primary/10 px-2 py-0.5 font-mono text-[10px] text-primary">
                      {projections.entities.length} entities
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button className="flex items-center gap-1.5 rounded-md border border-border bg-background px-3 py-1.5 text-sm hover:bg-accent/60">
                    <Filter className="size-3.5" />
                    Filter
                  </button>
                  <button className="flex items-center gap-1.5 rounded-md border border-border bg-background px-3 py-1.5 text-sm hover:bg-accent/60">
                    <Download className="size-3.5" />
                    Export
                  </button>
                </div>
              </div>
              <EntityTable entities={projections?.entities} onSelect={setSelectedEntity} />
            </div>
          )}

          {activeTab === "governance" && <GovernancePanel proposals={projections?.proposals} />}
        </div>

        {/* Side pane - 2 cols (when not entities tab) */}
        {activeTab !== "entities" && (
          <aside className="lg:col-span-2 space-y-6">
            {/* Active Context */}
            <div className="rounded-lg border border-border bg-card p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="size-4 text-primary" />
                  <span className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
                    Active Context
                  </span>
                </div>
                <span className="rounded-full bg-success/10 px-2 py-0.5 font-mono text-[10px] text-success">
                  Live
                </span>
              </div>

              {projections?.activeContext ? (
                <div className="space-y-3">
                  <div>
                    <p className="font-medium text-foreground">
                      {projections.activeContext.entityLabel}
                    </p>
                    <p className="font-mono text-[10px] text-muted-foreground">
                      {projections.activeContext.entityType} •{" "}
                      {projections.activeContext.projectionId}
                    </p>
                  </div>

                  {projections.activeContext.twinSignal && (
                    <div className="rounded-md bg-primary/5 p-3 border border-primary/20">
                      <p className="text-sm text-foreground">
                        {projections.activeContext.twinSignal}
                      </p>
                    </div>
                  )}

                  {/* Capabilities */}
                  <div className="pt-2 border-t border-border">
                    <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground mb-2">
                      Available capabilities
                    </p>
                    <div className="space-y-1.5">
                      {projections.activeContext.capabilities?.map((cap: any) => (
                        <div
                          key={cap.key}
                          className="flex items-center justify-between rounded-md border border-border bg-background px-3 py-2 text-sm"
                        >
                          <div className="flex items-center gap-2">
                            <code className="font-mono text-[11px] text-foreground">{cap.key}</code>
                            <span
                              className={`rounded-full px-1.5 py-0.5 font-mono text-[9px] ${
                                cap.approval === "human"
                                  ? "bg-destructive/10 text-destructive"
                                  : cap.approval === "policy"
                                    ? "bg-primary/10 text-primary"
                                    : "bg-success/10 text-success"
                              }`}
                            >
                              {cap.approval}
                            </span>
                          </div>
                          <button className="text-muted-foreground hover:text-primary">
                            <ChevronRight className="size-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Select an entity to see active context
                </p>
              )}
            </div>

            {/* Entity Detail / Evidence */}
            {selectedEntity && (
              <div className="rounded-lg border border-border bg-card p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Table2 className="size-4 text-muted-foreground" />
                    <span className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
                      Entity Detail
                    </span>
                  </div>
                  <button className="text-muted-foreground hover:text-foreground">
                    <XCircle className="size-4" />
                  </button>
                </div>

                <div className="space-y-3">
                  <p className="font-medium text-foreground">{selectedEntity.name}</p>
                  <p className="font-mono text-[10px] text-muted-foreground">
                    {selectedEntity.type} · {selectedEntity.source}
                  </p>
                  <p className="font-mono text-[10px] text-muted-foreground">
                    Stage: {selectedEntity.stage}
                  </p>

                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider bg-opacity-10 ${
                        selectedEntity.freshness === "live"
                          ? "bg-success text-success"
                          : selectedEntity.freshness === "fresh"
                            ? "bg-primary text-primary"
                            : "bg-muted-foreground text-muted-foreground"
                      }`}
                    >
                      <span
                        className={`size-1.5 rounded-full ${
                          selectedEntity.freshness === "live"
                            ? "bg-success"
                            : selectedEntity.freshness === "fresh"
                              ? "bg-primary"
                              : "bg-muted-foreground"
                        }`}
                        aria-hidden
                      />
                      {selectedEntity.freshness}
                    </span>
                  </div>

                  <div className="pt-2 border-t border-border">
                    <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground mb-2">
                      Actions
                    </p>
                    <div className="space-y-1.5">
                      <button className="flex w-full items-center gap-2 rounded-md border border-border bg-background px-3 py-2 text-sm hover:bg-accent/60">
                        <Eye className="size-3.5" />
                        View in source
                      </button>
                      <button className="flex w-full items-center gap-2 rounded-md border border-border bg-background px-3 py-2 text-sm hover:bg-accent/60">
                        <Edit className="size-3.5" />
                        Edit projection
                      </button>
                      <button className="flex w-full items-center gap-2 rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive hover:bg-destructive/10">
                        <Trash2 className="size-3.5" />
                        Remove from workbench
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}
