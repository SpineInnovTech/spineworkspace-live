/**
 * Entity Detail Drawer / Panel — Full living business object view
 * Opens from list/board click — shows all fields, operations, decisions, timeline
 * Like Linear/Notion detail view — the work happens HERE
 */

"use client";

import { useState, useEffect, useCallback } from "react";
import {
  X,
  ChevronRight,
  MoreHorizontal,
  Share2,
  Download,
  Printer,
  Pin,
  Bell,
  Flag,
  Archive,
  Trash2,
  Edit,
  Copy,
  Link2,
  Eye,
  RefreshCw,
  Sparkles,
  Settings,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { OperationsBar } from "./operations-bar";
import { DecisionRail } from "./decision-rail";
import { LivingBusinessObject } from "./living-business-object";
import type {
  BusinessObject,
  WorkspaceOperation,
  Decision,
  TimelineEntry,
} from "@/lib/workspace/business-object";
import { attentionStateIndicator, attentionStateLabel } from "@/lib/workspace/business-object";

export type EntityDetailProps<T extends BusinessObject = BusinessObject> = {
  entity: T | null;
  onClose: () => void;
  onEntityChange?: (entity: T) => void;
  onOperationExecute?: (operation: WorkspaceOperation, entity: T) => void;
  onDecisionApprove?: (decisionId: string, entity: T) => void;
  onDecisionDecline?: (decisionId: string, entity: T) => void;
  getOperations?: (entity: T) => WorkspaceOperation[];
  getRelatedEntities?: (entity: T) => Promise<BusinessObject[]>;
  relatedEntityTypes?: string[];
  title?: string;
  width?: "sm" | "md" | "lg" | "xl" | "full";
  position?: "right" | "left" | "center";
  showHeader?: boolean;
  className?: string;
};

const WIDTH_CLASSES = {
  sm: "w-96",
  md: "w-[480px]",
  lg: "w-[640px]",
  xl: "w-[800px]",
  full: "w-full max-w-4xl",
};

export function EntityDetail<T extends BusinessObject = BusinessObject>({
  entity,
  onClose,
  onEntityChange,
  onOperationExecute,
  onDecisionApprove,
  onDecisionDecline,
  getOperations,
  getRelatedEntities,
  relatedEntityTypes = [],
  title,
  width = "lg",
  position = "right",
  showHeader = true,
  className,
}: EntityDetailProps<T>) {
  const [activeTab, setActiveTab] = useState<"details" | "timeline" | "decisions" | "related">(
    "details"
  );
  const [relatedEntities, setRelatedEntities] = useState<Record<string, BusinessObject[]>>({});
  const [loadingRelated, setLoadingRelated] = useState(false);

  useEffect(() => {
    if (!entity || !getRelatedEntities || relatedEntityTypes.length === 0) return;

    const loadRelated = async () => {
      setLoadingRelated(true);
      try {
        const related = await getRelatedEntities(entity);
        const grouped: Record<string, BusinessObject[]> = {};
        related.forEach((e) => {
          if (!grouped[e.type]) grouped[e.type] = [];
          grouped[e.type].push(e);
        });
        setRelatedEntities(grouped);
      } catch (err) {
        console.error("Failed to load related entities:", err);
      } finally {
        setLoadingRelated(false);
      }
    };

    loadRelated();
  }, [entity, getRelatedEntities, relatedEntityTypes]);

  const handleOperationExecute = useCallback(
    (op: WorkspaceOperation) => {
      if (entity) onOperationExecute?.(op, entity);
    },
    [entity, onOperationExecute]
  );

  const handleDecisionApprove = useCallback(
    (id: string) => {
      if (entity) onDecisionApprove?.(id, entity);
    },
    [entity, onDecisionApprove]
  );

  const handleDecisionDecline = useCallback(
    (id: string) => {
      if (entity) onDecisionDecline?.(id, entity);
    },
    [entity, onDecisionDecline]
  );

  if (!entity) return null;

  const indicator = attentionStateIndicator(entity.attentionState);
  const label = attentionStateLabel(entity.attentionState);
  const widthClass = WIDTH_CLASSES[width];
  const positionClass =
    position === "left"
      ? "left-0"
      : position === "center"
        ? "left-1/2 -translate-x-1/2"
        : "right-0";

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className={cn(
          "fixed top-0 bottom-0 z-50 flex flex-col bg-card border-l border-border shadow-2xl",
          widthClass,
          positionClass
        )}
        role="dialog"
        aria-modal="true"
        aria-labelledby="entity-detail-title"
      >
        {showHeader && (
          <div className="flex-shrink-0 flex items-center justify-between border-b border-border p-4 bg-card/95 backdrop-blur">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <span className="text-2xl" style={{ color: indicator }}>
                {indicator}
              </span>
              <div className="min-w-0">
                <h2
                  id="entity-detail-title"
                  className="text-lg font-semibold text-foreground truncate"
                >
                  {title || entity.name}
                </h2>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                    {entity.type}
                  </span>
                  <span className="text-xs text-muted-foreground">{label}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full border border-border">
                    {entity.id.slice(-8).toUpperCase()}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 ml-4">
              <button className="rounded-lg p-1.5 hover:bg-muted transition-colors" title="Pin">
                <Pin className="h-4 w-4" />
              </button>
              <button className="rounded-lg p-1.5 hover:bg-muted transition-colors" title="Follow">
                <Bell className="h-4 w-4" />
              </button>
              <button className="rounded-lg p-1.5 hover:bg-muted transition-colors" title="Flag">
                <Flag className="h-4 w-4" />
              </button>
              <div className="relative group">
                <button className="rounded-lg p-1.5 hover:bg-muted transition-colors">
                  <MoreHorizontal className="h-4 w-4" />
                </button>
                <div className="absolute right-0 top-full mt-1 hidden group-hover:block z-50 rounded-xl border border-border bg-card p-1 shadow-xl min-w-[160px]">
                  <button className="w-full flex items-center gap-2 px-2 py-1.5 text-sm rounded-lg hover:bg-muted transition-colors">
                    <Edit className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button className="w-full flex items-center gap-2 px-2 py-1.5 text-sm rounded-lg hover:bg-muted transition-colors">
                    <Copy className="h-3.5 w-3.5" /> Duplicate
                  </button>
                  <button className="w-full flex items-center gap-2 px-2 py-1.5 text-sm rounded-lg hover:bg-muted transition-colors">
                    <Link2 className="h-3.5 w-3.5" /> Copy Link
                  </button>
                  <button className="w-full flex items-center gap-2 px-2 py-1.5 text-sm rounded-lg hover:bg-muted transition-colors">
                    <Download className="h-3.5 w-3.5" /> Export
                  </button>
                  <button className="w-full flex items-center gap-2 px-2 py-1.5 text-sm rounded-lg hover:bg-muted transition-colors">
                    <Printer className="h-3.5 w-3.5" /> Print
                  </button>
                  <hr className="my-1 border-border" />
                  <button className="w-full flex items-center gap-2 px-2 py-1.5 text-sm rounded-lg hover:bg-muted transition-colors text-destructive">
                    <Archive className="h-3.5 w-3.5" /> Archive
                  </button>
                  <button className="w-full flex items-center gap-2 px-2 py-1.5 text-sm rounded-lg hover:bg-muted transition-colors text-destructive">
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                </div>
              </div>
              <button
                onClick={onClose}
                className="rounded-lg p-1.5 hover:bg-muted transition-colors ml-1"
                title="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        <div className="flex-shrink-0 border-b border-border">
          <nav className="flex gap-1 px-3" role="tablist" aria-label="Entity detail sections">
            {[
              { id: "details", label: "Details", icon: <Eye className="h-3.5 w-3.5" /> },
              {
                id: "timeline",
                label: `Timeline (${entity.timeline.length})`,
                icon: <RefreshCw className="h-3.5 w-3.5" />,
              },
              {
                id: "decisions",
                label: `Decisions (${entity.decisions.filter((d) => d.status === "pending").length})`,
                icon: <Flag className="h-3.5 w-3.5" />,
              },
              ...(relatedEntityTypes.length > 0
                ? [{ id: "related", label: "Related", icon: <Link2 className="h-3.5 w-3.5" /> }]
                : []),
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-2 text-sm rounded-t-lg transition-colors -mb-pp-y-2",
                  activeTab === tab.id
                    ? "border-primary text-primary font-medium bg-primary/5 border-b-2"
                    : "border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/50"
                )}
                role="tab"
                aria-selected={activeTab === tab.id}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="flex-1 overflow-y-auto">
          <div
            id="panel-details"
            role="tabpanel"
            className={cn("p-4", activeTab !== "details" && "hidden")}
          >
            <LivingBusinessObject
              businessObject={entity}
              onOperationExecute={handleOperationExecute}
              onDecisionApprove={handleDecisionApprove}
              onDecisionDecline={handleDecisionDecline}
            />
          </div>

          <div
            id="panel-timeline"
            role="tabpanel"
            className={cn("p-4", activeTab !== "timeline" && "hidden")}
          >
            <div className="space-y-3">
              {entity.timeline.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <RefreshCw className="h-10 w-10 text-muted-foreground/30 mb-3" />
                  <p className="text-sm text-muted-foreground">No activity yet</p>
                  <p className="text-xs text-muted-foreground/70 mt-1">
                    Timeline entries appear when work happens on this entity
                  </p>
                </div>
              ) : (
                entity.timeline.map((entry) => <TimelineEntryCard key={entry.id} entry={entry} />)
              )}
            </div>
          </div>

          <div
            id="panel-decisions"
            role="tabpanel"
            className={cn("p-4", activeTab !== "decisions" && "hidden")}
          >
            <DecisionRail
              decisions={entity.decisions}
              onApprove={handleDecisionApprove}
              onDecline={handleDecisionDecline}
            />
          </div>

          <div
            id="panel-related"
            role="tabpanel"
            className={cn("p-4", activeTab !== "related" && "hidden")}
          >
            {Object.entries(relatedEntities).length === 0 && !loadingRelated ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Link2 className="h-10 w-10 text-muted-foreground/30 mb-3" />
                <p className="text-sm text-muted-foreground">No related entities</p>
                <p className="text-xs text-muted-foreground/70 mt-1">
                  Related {relatedEntityTypes.join(", ")} will appear here
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {Object.entries(relatedEntities).map(([type, entities]) => (
                  <div key={type} className="space-y-3">
                    <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-primary" />
                      {type.charAt(0).toUpperCase() + type.slice(1)} ({entities.length})
                    </h4>
                    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                      {entities.map((related) => (
                        <RelatedEntityCard
                          key={related.id}
                          entity={related}
                          onClick={() => onEntityChange?.(related as T)}
                        />
                      ))}
                    </div>
                  </div>
                ))}
                {loadingRelated && (
                  <div className="flex items-center justify-center py-8">
                    <RefreshCw className="h-5 w-5 animate-spin text-primary" />
                    <span className="ml-2 text-sm text-muted-foreground">Loading related...</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex-shrink-0 border-t border-border p-3 bg-card/95 backdrop-blur">
          <OperationsBar showLabels size="md" maxVisible={8} className="w-full" />
        </div>
      </div>
    </>
  );
}

function TimelineEntryCard({ entry }: { entry: TimelineEntry }) {
  const iconFor = (actor: TimelineEntry["actor"]) => {
    if (actor === "user") return <Eye className="h-3 w-3" />;
    if (actor === "twin") return <Sparkles className="h-3 w-3 text-primary" />;
    if (actor === "system") return <Settings className="h-3 w-3" />;
    return <Zap className="h-3 w-3" />;
  };

  const actorLabel = entry.actor === "twin" ? "Twin" : entry.actor;

  return (
    <div className="flex gap-3 py-2 relative">
      <div className="absolute left-1 top-0 bottom-0 w-0.5 bg-border" />
      <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center flex-shrink-0 relative z-10">
        {iconFor(entry.actor)}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2">
          <span className="text-xs font-medium">{actorLabel}</span>
          <span className="text-sm text-foreground">{entry.action}</span>
        </div>
        <p className="text-[10px] text-muted-foreground mt-0.5">
          {entry.intent} · {new Date(entry.timestamp).toLocaleString()}
        </p>
      </div>
    </div>
  );
}

function RelatedEntityCard({ entity, onClick }: { entity: BusinessObject; onClick: () => void }) {
  const indicator = attentionStateIndicator(entity.attentionState);

  return (
    <button
      onClick={onClick}
      className="group p-3 bg-card border border-border rounded-xl hover:border-primary/30 hover:shadow-md transition-all text-left"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-lg">{indicator}</span>
          <div>
            <p className="text-sm font-medium text-foreground truncate group-hover:text-primary transition-colors">
              {entity.name}
            </p>
            <p className="text-[10px] text-muted-foreground capitalize">{entity.type}</p>
          </div>
        </div>
        <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/50 group-hover:text-primary/50 transition-colors" />
      </div>
    </button>
  );
}
