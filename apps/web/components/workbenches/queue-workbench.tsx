"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import type { ProjectionDestination } from "@/lib/projections";
import { ProjectionShell } from "@/components/projections/projection-shell";
import {
  Archive,
  ChevronDown,
  ChevronUp,
  Clock,
  GripVertical,
  Link2,
  Plus,
  Timer,
  User,
  X,
} from "lucide-react";

type QueuePriority = "critical" | "high" | "medium" | "low";
type QueueStatus = "blocked" | "in_progress" | "waiting" | "ready";

interface QueueItem {
  id: string;
  title: string;
  description: string;
  priority: QueuePriority;
  status: QueueStatus;
  owner: string;
  ownerInitials: string;
  entity: string;
  entityType: string;
  due: string;
  estimate: string;
  linkedEntities: { id: string; name: string; type: string }[];
}

const PRIORITY_META: Record<QueuePriority, { label: string; className: string; dot: string }> = {
  critical: {
    label: "Critical",
    className: "bg-red-500/15 text-red-400 border-red-500/20",
    dot: "bg-red-400",
  },
  high: {
    label: "High",
    className: "bg-amber-500/15 text-amber-400 border-amber-500/20",
    dot: "bg-amber-400",
  },
  medium: {
    label: "Medium",
    className: "bg-blue-500/15 text-blue-400 border-blue-500/20",
    dot: "bg-blue-400",
  },
  low: {
    label: "Low",
    className: "bg-muted text-muted-foreground border-border",
    dot: "bg-muted-foreground",
  },
};

const STATUS_META: Record<QueueStatus, { label: string; className: string }> = {
  blocked: { label: "Blocked", className: "bg-red-500/15 text-red-400 border-red-500/20" },
  in_progress: { label: "In progress", className: "bg-primary/15 text-primary border-primary/20" },
  waiting: { label: "Waiting", className: "bg-amber-500/15 text-amber-400 border-amber-500/20" },
  ready: { label: "Ready", className: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20" },
};

function QueueDetailPanel({ item, onClose }: { item: QueueItem; onClose: () => void }) {
  const priorityMeta = PRIORITY_META[item.priority];

  return (
    <aside className="hidden w-[340px] flex-shrink-0 overflow-y-auto border-l border-border bg-card/70 xl:block">
      <div className="sticky top-0 flex items-center justify-between border-b border-border bg-card px-4 py-3">
        <div className="flex items-center gap-2">
          <span className={cn("h-2 w-2 rounded-full", priorityMeta.dot)} />
          <p className="text-sm font-semibold">{item.id}</p>
          <Badge variant="outline" className={cn("text-[10px]", STATUS_META[item.status].className)}>
            {STATUS_META[item.status].label}
          </Badge>
        </div>
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onClose}>
          <X className="h-3.5 w-3.5" />
        </Button>
      </div>
      <div className="flex flex-col gap-4 p-4">
        <div>
          <h3 className="text-sm font-semibold leading-snug">{item.title}</h3>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{item.description}</p>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div>
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Due</p>
            <div className="mt-0.5 flex items-center gap-1 font-medium">
              <Clock className="h-3 w-3 text-muted-foreground" /> {item.due}
            </div>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Estimate</p>
            <div className="mt-0.5 flex items-center gap-1 font-medium">
              <Timer className="h-3 w-3 text-muted-foreground" /> {item.estimate}
            </div>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Owner</p>
            <div className="mt-0.5 flex items-center gap-1 font-medium">
              <User className="h-3 w-3 text-muted-foreground" /> {item.owner}
            </div>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Priority</p>
            <Badge variant="outline" className={cn("mt-0.5 text-[10px]", priorityMeta.className)}>
              {priorityMeta.label}
            </Badge>
          </div>
        </div>

        <Separator />

        <div className="rounded-lg border border-border bg-muted/30 p-3">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            Linked record
          </p>
          <p className="mt-1.5 text-sm font-medium">{item.entity}</p>
          <p className="text-xs text-muted-foreground">{item.entityType}</p>
        </div>

        {item.linkedEntities.length > 0 && (
          <>
            <Separator />
            <div>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                Linked context
              </p>
              <div className="flex flex-col gap-1">
                {item.linkedEntities.map((entity) => (
                  <button
                    key={entity.id}
                    className="flex items-center gap-2 rounded-md border border-border bg-muted/20 px-3 py-2 text-sm hover:bg-muted"
                  >
                    <Link2 className="h-3.5 w-3.5 flex-shrink-0 text-muted-foreground" />
                    <span className="flex-1 truncate font-medium">{entity.name}</span>
                    <Badge variant="outline" className="text-[10px]">
                      {entity.type}
                    </Badge>
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </aside>
  );
}

export function QueueWorkbench({ destination }: { destination: ProjectionDestination }) {
  void destination;

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [items, setItems] = useState<QueueItem[]>([]);
  const selected = items.find((item) => item.id === selectedId) ?? null;

  const moveUp = (id: string) => {
    setItems((prev) => {
      const idx = prev.findIndex((item) => item.id === id);
      if (idx <= 0) return prev;
      const next = [...prev];
      [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
      return next;
    });
  };

  const moveDown = (id: string) => {
    setItems((prev) => {
      const idx = prev.findIndex((item) => item.id === id);
      if (idx < 0 || idx >= prev.length - 1) return prev;
      const next = [...prev];
      [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
      return next;
    });
  };

  return (
    <ProjectionShell
      breadcrumb={["My Work", "My Queue"]}
      title="My Queue"
      description="Prioritized work items awaiting your attention."
      entity="work_item"
      projection="board"
      projectionSwitcher={["board", "table"]}
      activeProjection="board"
      savedViews={["All", "Critical & High", "Ready", "Waiting"]}
      selected={
        selected
          ? {
              id: selected.id,
              title: selected.title,
              type: selected.entityType,
              subtitle: `${PRIORITY_META[selected.priority].label} · ${selected.due}`,
            }
          : null
      }
    >
      <div className="-m-6 flex h-[calc(100%+3rem)] overflow-hidden">
        <div className="flex min-w-0 flex-1 flex-col overflow-y-auto">
          <div className="sticky top-0 z-10 grid grid-cols-[32px_1fr_120px_100px_100px_80px] gap-3 border-b border-border bg-card/80 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground backdrop-blur">
            <span />
            <span>Item</span>
            <span>Status</span>
            <span>Priority</span>
            <span>Due</span>
            <span>Est.</span>
          </div>

          {items.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 py-16 text-center">
              <Archive className="h-6 w-6 text-muted-foreground/40" />
              <p className="text-sm text-muted-foreground">No queue items yet</p>
              <p className="max-w-sm text-xs text-muted-foreground/70">
                Your queue is not yet connected for this workspace.
              </p>
            </div>
          ) : (
            items.map((item, idx) => {
              const priorityMeta = PRIORITY_META[item.priority];
              const statusMeta = STATUS_META[item.status];
              const isSelected = selectedId === item.id;

              return (
                <div
                  key={item.id}
                  className={cn(
                    "group grid grid-cols-[32px_1fr_120px_100px_100px_80px] items-center gap-3 border-b border-border px-4 py-3 transition-colors",
                    isSelected ? "bg-accent" : "cursor-pointer hover:bg-muted/40"
                  )}
                  onClick={() => setSelectedId(isSelected ? null : item.id)}
                >
                  <div className="flex flex-col items-center gap-0.5 opacity-0 group-hover:opacity-100">
                    <button
                      className="rounded p-0.5 hover:bg-muted"
                      onClick={(e) => {
                        e.stopPropagation();
                        moveUp(item.id);
                      }}
                      disabled={idx === 0}
                    >
                      <ChevronUp className="h-3 w-3 text-muted-foreground" />
                    </button>
                    <GripVertical className="h-3.5 w-3.5 text-muted-foreground" />
                    <button
                      className="rounded p-0.5 hover:bg-muted"
                      onClick={(e) => {
                        e.stopPropagation();
                        moveDown(item.id);
                      }}
                      disabled={idx === items.length - 1}
                    >
                      <ChevronDown className="h-3 w-3 text-muted-foreground" />
                    </button>
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className={cn("h-2 w-2 flex-shrink-0 rounded-full", priorityMeta.dot)} />
                      <p className="truncate text-sm font-medium">{item.title}</p>
                    </div>
                    <p className="mt-0.5 truncate pl-4 text-xs text-muted-foreground">
                      {item.description}
                    </p>
                  </div>

                  <Badge variant="outline" className={cn("w-fit text-[10px]", statusMeta.className)}>
                    {statusMeta.label}
                  </Badge>

                  <Badge variant="outline" className={cn("w-fit text-[10px]", priorityMeta.className)}>
                    {priorityMeta.label}
                  </Badge>

                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" /> {item.due}
                  </span>

                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Timer className="h-3 w-3" /> {item.estimate}
                  </span>
                </div>
              );
            })
          )}

          <button className="flex items-center gap-2 px-4 py-3 text-sm text-muted-foreground hover:bg-muted/40">
            <Plus className="h-4 w-4" /> Add item
          </button>
        </div>

        {selected && <QueueDetailPanel item={selected} onClose={() => setSelectedId(null)} />}
      </div>
    </ProjectionShell>
  );
}
