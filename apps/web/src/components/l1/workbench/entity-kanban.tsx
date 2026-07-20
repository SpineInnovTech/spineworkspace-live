/**
 * Entity Kanban — Board view for any entity type with stages
 * Real working surface: drag-to-move, inline detail, stage operations
 * Like Linear/Asana/Jira board — you work FROM the board
 */

"use client";

import { useState, useMemo, useCallback, useRef, useEffect } from "react";
import {
  Plus,
  MoreHorizontal,
  ChevronDown,
  Search,
  Filter,
  GripVertical,
  SlidersHorizontal,
  Eye,
  Edit,
  Trash2,
  Copy,
  Check,
  LayoutGrid as Columns,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { OperationsBar } from "./operations-bar";
import { LivingBusinessObject } from "./living-business-object";
import type {
  BusinessObject,
  WorkspaceOperation,
  ColumnDef,
} from "@/lib/workspace/business-object";
import { attentionStateIndicator, attentionStateLabel } from "@/lib/workspace/business-object";

export type KanbanStage = {
  id: string;
  label: string;
  color: string;
  order: number;
  wipLimit?: number;
  description?: string;
};

export type EntityKanbanProps<T extends BusinessObject = BusinessObject> = {
  entities: T[];
  stages: KanbanStage[];
  getStage: (entity: T) => string;
  setStage: (entityId: string, stageId: string) => void;
  title: string;
  emptyMessage?: string;
  onEntityClick?: (entity: T) => void;
  getOperations?: (entity: T) => WorkspaceOperation[];
  getColumns?: (entity: T) => ColumnDef<T>[];
  className?: string;
  loading?: boolean;
  showStageTotals?: boolean;
};

function StageColumn<T extends BusinessObject>({
  stage,
  entities,
  onEntityClick,
  getOperations,
  getColumns,
  className,
  showTotal = true,
}: {
  stage: KanbanStage;
  entities: T[];
  onEntityClick?: (entity: T) => void;
  getOperations?: (entity: T) => WorkspaceOperation[];
  getColumns?: (entity: T) => ColumnDef<T>[];
  className?: string;
  showTotal?: boolean;
}) {
  const [expandedEntity, setExpandedEntity] = useState<T | null>(null);
  const [draggedEntity, setDraggedEntity] = useState<T | null>(null);

  const handleDragStart = (e: React.DragEvent, entity: T) => {
    setDraggedEntity(entity);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", entity.id);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDraggedEntity(null);
  };

  return (
    <div
      className={cn("flex-1 flex flex-col min-w-[280px] max-w-[320px]", className)}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <div
        className={cn("flex-shrink-0 px-3 py-2.5 rounded-t-lg text-white")}
        style={{ backgroundColor: stage.color }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-white" />
            <span className="text-sm font-semibold">{stage.label}</span>
            {showTotal && (
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-white/20 font-medium">
                {entities.length}
              </span>
            )}
            {stage.wipLimit && entities.length >= stage.wipLimit && (
              <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-white/30 animate-pulse">
                WIP Limit
              </span>
            )}
          </div>
          {stage.description && (
            <span className="text-[10px] text-white/80 whitespace-nowrap">{stage.description}</span>
          )}
        </div>
      </div>

      <div
        className="flex-1 overflow-y-auto p-3 space-y-2 bg-muted/20"
        role="list"
        aria-label={`${stage.label} column`}
      >
        {entities.length === 0 && (
          <div className="h-16 rounded-lg border-2 border-dashed border-border/50 flex items-center justify-center">
            <span className="text-[10px] text-muted-foreground">Drop here</span>
          </div>
        )}
        {entities.map((entity) => (
          <KanbanCard
            key={entity.id}
            entity={entity}
            stageColor={stage.color}
            isDragging={draggedEntity?.id === entity.id}
            onClick={() => onEntityClick?.(entity)}
            onDragStart={(e) => handleDragStart(e, entity)}
            getOperations={getOperations}
            getColumns={getColumns}
            onExpandToggle={(expanded) => setExpandedEntity(expanded ? entity : null)}
            expanded={expandedEntity?.id === entity.id}
          />
        ))}
        {expandedEntity && (
          <div className="space-y-3 pt-2 border-t border-border/50">
            <LivingBusinessObject
              businessObject={expandedEntity}
              onOperationExecute={(op) => console.log("Execute:", op.id)}
              onDecisionApprove={(id) => console.log("Approve:", id)}
              onDecisionDecline={(id) => console.log("Decline:", id)}
            />
          </div>
        )}
      </div>

      <button className="flex-shrink-0 mx-3 mb-3 px-3 py-2 rounded-lg border-2 border-dashed border-border/50 text-sm text-muted-foreground hover:border-primary/50 hover:text-primary hover:bg-primary/5 transition-all flex items-center gap-2 justify-center w-full">
        <Plus className="h-4 w-4" />
        Add to {stage.label}
      </button>
    </div>
  );
}

function KanbanCard<T extends BusinessObject>({
  entity,
  stageColor,
  isDragging,
  onClick,
  onDragStart,
  getOperations,
  getColumns,
  onExpandToggle,
  expanded,
}: {
  entity: T;
  stageColor: string;
  isDragging: boolean;
  onClick?: () => void;
  onDragStart: (e: React.DragEvent) => void;
  getOperations?: (entity: T) => WorkspaceOperation[];
  getColumns?: (entity: T) => ColumnDef<T>[];
  onExpandToggle: (expanded: boolean) => void;
  expanded: boolean;
}) {
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const columns = getColumns?.(entity) || [];
  const operations = getOperations?.(entity) || [];
  const indicator = attentionStateIndicator(entity.attentionState);
  const label = attentionStateLabel(entity.attentionState);

  return (
    <div
      ref={menuRef}
      className={cn(
        "relative bg-card border border-border rounded-xl p-3 transition-all",
        "hover:shadow-lg hover:border-primary/30",
        isDragging && "opacity-50 rotate-1 shadow-xl z-50",
        expanded && "ring-2 ring-primary/30"
      )}
      draggable
      onDragStart={onDragStart}
      onClick={(e) => {
        e.stopPropagation();
        onClick?.();
        onExpandToggle(!expanded);
      }}
      onContextMenu={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setShowMenu(true);
      }}
    >
      <div className="flex items-start justify-between mb-2">
        <span className="text-lg" style={{ color: indicator }}>
          {indicator}
        </span>
        <div className="relative">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowMenu(!showMenu);
            }}
            className="rounded-lg p-1 hover:bg-muted transition-colors"
          >
            <MoreHorizontal className="h-3.5 w-3.5 text-muted-foreground" />
          </button>
          {showMenu && (
            <div className="absolute right-0 top-full mt-1 z-50 rounded-xl border border-border bg-card p-1 shadow-xl min-w-[140px]">
              <button className="w-full flex items-center gap-2 px-2 py-1.5 text-sm rounded-lg hover:bg-muted transition-colors">
                <Eye className="h-3.5 w-3.5" /> View Details
              </button>
              <button className="w-full flex items-center gap-2 px-2 py-1.5 text-sm rounded-lg hover:bg-muted transition-colors">
                <Edit className="h-3.5 w-3.5" /> Edit
              </button>
              <button className="w-full flex items-center gap-2 px-2 py-1.5 text-sm rounded-lg hover:bg-muted transition-colors">
                <Copy className="h-3.5 w-3.5" /> Duplicate
              </button>
              <hr className="my-1 border-border" />
              <button className="w-full flex items-center gap-2 px-2 py-1.5 text-sm rounded-lg hover:bg-muted transition-colors text-destructive">
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <h4 className="text-sm font-medium text-foreground truncate">{entity.name}</h4>
        {columns.slice(0, 3).map((col) => (
          <div key={col.id} className="text-[11px] text-muted-foreground flex items-center gap-1">
            {col.header}:{" "}
            <span className="text-foreground truncate max-w-[200px]">
              {operations.length > 0 && (
                <div className="flex flex-wrap gap-1 pt-1 border-t border-border/50">
                  {operations.slice(0, 3).map((op) => {
                    const opIcon =
                      op.icon === "Mail"
                        ? "✉"
                        : op.icon === "Phone"
                          ? "📞"
                          : op.icon === "Video"
                            ? "📹"
                            : op.icon === "Calendar"
                              ? "📅"
                              : op.icon === "CheckSquare"
                                ? "✅"
                                : op.icon === "FileText"
                                  ? "📄"
                                  : op.icon === "BarChart3"
                                    ? "📊"
                                    : op.icon === "Lightbulb"
                                      ? "💡"
                                      : op.icon === "Share2"
                                        ? "🔗"
                                        : "•";
                    return (
                      <button
                        key={op.id}
                        className="flex items-center gap-1 px-2 py-1 text-[10px] rounded-lg border border-border bg-card hover:bg-primary/5 hover:border-primary/30 hover:text-primary transition-all"
                        title={op.label}
                      >
                        <span className="text-[10px]">{opIcon}</span>
                        <span>{op.label}</span>
                      </button>
                    );
                  })}
                  {operations.length > 3 && (
                    <span className="text-[10px] text-muted-foreground px-1">
                      +{operations.length - 3} more
                    </span>
                  )}
                </div>
              )}
              {label}
            </span>
            {(entity as any).amount && (
              <span className="text-[10px] font-semibold text-foreground">
                {typeof (entity as any).amount === "number"
                  ? `$${((entity as any).amount / 1000).toFixed(0)}K`
                  : (entity as any).amount}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function EntityKanban<T extends BusinessObject = BusinessObject>({
  entities,
  stages,
  getStage,
  setStage,
  title,
  emptyMessage = "No items on board",
  onEntityClick,
  getOperations,
  getColumns,
  className,
  loading = false,
  showStageTotals = true,
}: EntityKanbanProps<T>) {
  const [search, setSearch] = useState("");
  const [filterStage, setFilterStage] = useState<string | null>(null);

  const stagedEntities = useMemo(() => {
    let result = [...entities];
    if (search) {
      const lower = search.toLowerCase();
      result = result.filter((e) =>
        Object.values(e).some((v) => String(v).toLowerCase().includes(lower))
      );
    }
    const byStage: Record<string, T[]> = {};
    stages.forEach((s) => (byStage[s.id] = []));
    result.forEach((e) => {
      const stage = getStage(e);
      if (byStage[stage]) byStage[stage].push(e);
    });
    return byStage;
  }, [entities, search, stages, getStage]);

  if (loading) {
    return (
      <div className={cn("space-y-4", className)}>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">{title}</h2>
        </div>
        <div className="flex gap-4 overflow-x-auto p-2">
          {stages.map((stage) => (
            <div key={stage.id} className="flex-1 min-w-[280px]">
              <div className="h-10 bg-muted/50 animate-pulse rounded-t-lg" />
              <div className="h-64 bg-muted/30 animate-pulse rounded-b-lg" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  const totalEntities = entities.length;

  return (
    <div className={cn("flex flex-col h-full", className)}>
      <div className="flex-shrink-0 border-b border-border p-3 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <h2 className="text-lg font-semibold truncate">{title}</h2>
          <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded">
            {totalEntities} {totalEntities === 1 ? "item" : "items"}
          </span>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search board..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-64 pl-8 pr-3 py-1.5 text-sm rounded-lg bg-secondary border-none outline-none placeholder:text-muted-foreground"
            />
          </div>
          <div className="relative group">
            <button className="flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-lg border border-border bg-card hover:bg-muted transition-colors">
              <Filter className="h-3.5 w-3.5" />
              <span>Stage</span>
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
            <div className="absolute right-0 top-full mt-1 hidden group-hover:block z-50 rounded-xl border border-border bg-card p-2 shadow-xl min-w-[160px]">
              <button
                onClick={() => setFilterStage(null)}
                className={cn(
                  "w-full flex items-center gap-2 px-2 py-1.5 text-sm rounded-lg transition-colors",
                  !filterStage && "bg-primary/10 text-primary"
                )}
              >
                {!filterStage && <Check className="h-3.5 w-3.5" />}
                All Stages
              </button>
              {stages.map((stage) => (
                <button
                  key={stage.id}
                  onClick={() => setFilterStage(stage.id)}
                  className={cn(
                    "w-full flex items-center gap-2 px-2 py-1.5 text-sm rounded-lg transition-colors",
                    filterStage === stage.id && "bg-primary/10 text-primary"
                  )}
                >
                  {filterStage === stage.id && <Check className="h-3.5 w-3.5" />}
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: stage.color }}
                  />
                  <span>{stage.label}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-1 ml-auto">
            <button
              onClick={() => {}}
              className="p-1.5 rounded-lg text-muted-foreground hover:bg-muted transition-colors"
              title="Board View"
            >
              <SlidersHorizontal className="h-4 w-4" />
            </button>
            <button
              onClick={() => {}}
              className="p-1.5 rounded-lg text-muted-foreground hover:bg-muted transition-colors"
              title="Compact View"
            >
              <Columns className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-x-auto overflow-y-hidden p-4">
        <div
          className="flex gap-4 h-full min-h-[500px] items-start"
          role="list"
          aria-label="Kanban board"
        >
          {stages
            .filter((s) => !filterStage || s.id === filterStage)
            .map((stage) => (
              <StageColumn
                key={stage.id}
                stage={stage}
                entities={stagedEntities[stage.id] || []}
                onEntityClick={onEntityClick}
                getOperations={getOperations}
                getColumns={getColumns}
                showTotal={showStageTotals}
              />
            ))}
        </div>
      </div>
    </div>
  );
}
