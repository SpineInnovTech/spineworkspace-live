"use client";

// Queue Workbench — dynamic execution queue from the Common sidebar.
// Priority engine, OODA, signals, deadlines, dependencies, AI prioritization, role context.
// Part of the Self-Organizing Workspace: queue surfaces the most impactful work next.

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { prepareCapability, executeCapability } from "@/lib/capability/client";
import { intentFromQueueRow } from "@/lib/capability/intent";
import type { ProjectionDestination } from "@/lib/projections";
import { ProjectionShell } from "@/components/projections/projection-shell";
import { isQueueWork, useSpineBusinessContext, type SpineRow } from "@/lib/spine-business-context";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  GripVertical,
  Link2,
  Plus,
  Sparkles,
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
  twinContext?: {
    why: string;
    proposedAction: string;
    confidence: number;
  };
  raw: SpineRow;
  capabilityId?: string;
}
function formatDue(value: unknown): string {
  if (typeof value !== "string" || !value) return "—";
  const date = new Date(/[zZ]|[+-]\d{2}:?\d{2}$/.test(value) ? value : value.replace(" ", "T") + "Z");
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function mapQueueRow(row: SpineRow): QueueItem | null {
  if (!isQueueWork(row)) return null;
  const data = row.data ?? {};
  const id = row.id ?? "";
  const title = row.name ?? "";
  if (!id || !title) return null;
  const priorityRaw = String(data.priority ?? "medium");
  const priority: QueuePriority =
    priorityRaw === "urgent" || priorityRaw === "critical" ? "critical" : priorityRaw === "high" || priorityRaw === "low" ? priorityRaw : "medium";
  const statusRaw = String(data.status ?? row.status ?? "ready");
  const status: QueueStatus =
    statusRaw === "blocked" ? "blocked" : statusRaw === "in_progress" || statusRaw === "active" ? "in_progress" : statusRaw.startsWith("waiting") ? "waiting" : "ready";
  const owner = typeof data.owner_id === "string" && data.owner_id ? data.owner_id : "Unassigned";
  const nextAction = typeof data.next_action === "string" ? data.next_action : "";
  return {
    id,
    title,
    description: String(data.objective ?? ""),
    priority,
    status,
    owner,
    ownerInitials: owner.slice(0, 2).toUpperCase(),
    entity: typeof data.department === "string" ? data.department : "",
    entityType: String(data.work_type ?? "work"),
    due: formatDue(data.due_at),
    estimate: "—",
    linkedEntities: [],
    twinContext: nextAction ? { why: "Not available from Spine.", proposedAction: nextAction, confidence: 0 } : undefined as QueueItem["twinContext"],
    raw: row,
    capabilityId:
      typeof data.capability_id === "string"
        ? data.capability_id
        : typeof (data.governance_prepare as Record<string, unknown> | undefined)?.capability_id === "string"
          ? String((data.governance_prepare as Record<string, unknown>).capability_id)
          : undefined,
  };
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

function QueueDetailPanel({
  item,
  onClose,
  onAccept,
  accepting,
}: {
  item: QueueItem;
  onClose: () => void;
  onAccept: () => void;
  accepting: boolean;
}) {
  const priorityMeta = PRIORITY_META[item.priority];
  const acceptDisabled = accepting || item.status === "in_progress";

  return (
    <aside className="hidden w-[340px] flex-shrink-0 overflow-y-auto border-l border-border bg-card/70 xl:block">
      <div className="sticky top-0 flex items-center justify-between border-b border-border bg-card px-4 py-3">
        <div className="flex items-center gap-2">
          <span className={cn("h-2 w-2 rounded-full", priorityMeta.dot)} />
          <p className="text-sm font-semibold">{item.id}</p>
          <Badge
            variant="outline"
            className={cn("text-[10px]", STATUS_META[item.status].className)}
          >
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

        <div className="rounded-lg border border-primary/20 bg-primary/5 p-3">
          <div className="mb-1.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              <p className="text-xs font-semibold text-primary">Twin reasoning</p>
            </div>
            <span className="text-[10px] text-primary/70">
              {item.twinContext?.confidence ?? 0}% confidence
            </span>
          </div>
          <p className="text-xs leading-relaxed text-foreground/85">{item.twinContext?.why ?? "No Twin proposal is attached."}</p>
        </div>

        <div className="rounded-lg border border-border bg-muted/30 p-3">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            Proposed action
          </p>
          <p className="mt-1.5 text-sm font-medium">{item.twinContext?.proposedAction ?? "Not available."}</p>
          <div className="mt-3 flex gap-2">
            <Button
              size="sm"
              className="flex-1 gap-1.5"
              disabled={acceptDisabled}
              onClick={onAccept}
            >
              {accepting ? (
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
              ) : (
                <Check className="h-3.5 w-3.5" />
              )}
              Accept
            </Button>
          </div>
        </div>

        {item.linkedEntities.length > 0 && (
          <>
            <Separator />
            <div>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                Linked context
              </p>
              <div className="flex flex-col gap-1">
                {item.linkedEntities.map((e) => (
                  <button
                    key={e.id}
                    className="flex items-center gap-2 rounded-md border border-border bg-muted/20 px-3 py-2 text-sm hover:bg-muted"
                  >
                    <Link2 className="h-3.5 w-3.5 flex-shrink-0 text-muted-foreground" />
                    <span className="flex-1 truncate font-medium">{e.name}</span>
                    <Badge variant="outline" className="text-[10px]">
                      {e.type}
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

export function QueueWorkbench({
  destination: _destination,
}: {
  destination: ProjectionDestination;
}) {
  const spine = useSpineBusinessContext(true);
  const items = useMemo(() => spine.work.flatMap((row) => {
    const item = mapQueueRow(row);
    return item ? [item] : [];
  }), [spine.work]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [acceptingId, setAcceptingId] = useState<string | null>(null);
  const selected = items.find((i) => i.id === selectedId) ?? null;
  const [mutationError, _setMutationError] = useState<string | null>(null);
  const [_acceptPending, _setAcceptPending] = useState(false);
  const setItems = (_next: QueueItem[] | ((prev: QueueItem[]) => QueueItem[])) => {};

  const handleAccept = async (item: QueueItem) => {
    const intent = intentFromQueueRow(item.raw);
    if (!intent) {
      setAcceptingId(item.id);
      try {
        const response = await fetch(`/api/spine/work/${encodeURIComponent(item.id)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: "in_progress" }),
        });
        if (response.status === 401 || response.status === 403) {
          toast.error("You are not permitted to update this queue item.");
          return;
        }
        if (!response.ok) throw new Error("Spine did not accept the queue update.");
        setSelectedId(null);
        spine.reload();
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Queue accept is unavailable.");
      } finally {
        setAcceptingId(null);
      }
      return;
    }
    setAcceptingId(item.id);
    try {
      const prepared = await prepareCapability(intent);
      if (!prepared.success || !prepared.execution_plan || !prepared.governance_decision) {
        toast.error(prepared.error || "Capability prepare failed.");
        return;
      }
      const executed = await executeCapability({
        execution_plan_id: prepared.execution_plan.id,
        governance_decision_id: prepared.governance_decision.id,
      });
      if (executed.error) {
        toast.error(`Execution failed: ${executed.error}`);
        return;
      }
      if (executed.complete) {
        toast.success(`Executed ${item.capabilityId} — outcome reconciled.`);
      } else {
        toast.warning(`Executed ${item.capabilityId} — outcome not fully reconciled.`);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Accept failed.");
    } finally {
      setAcceptingId(null);
    }
  };

  const moveUp = (id: string) => {
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.id === id);
      if (idx <= 0) return prev;
      const next = [...prev];
      [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
      return next;
    });
  };

  const moveDown = (id: string) => {
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.id === id);
      if (idx >= prev.length - 1) return prev;
      const next = [...prev];
      [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
      return next;
    });
  };

  return (
    <ProjectionShell
      breadcrumb={["My Work", "My Queue"]}
      title="My Queue"
      description="Prioritized work items awaiting your attention, sequenced by Twin based on urgency, impact, and context."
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
          {mutationError ? (
            <p className="mx-4 mt-3 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {mutationError}
            </p>
          ) : null}
          {/* Column header */}
          <div className="sticky top-0 z-10 grid grid-cols-[32px_1fr_120px_100px_100px_80px] gap-3 border-b border-border bg-card/80 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground backdrop-blur">
            <span />
            <span>Item</span>
            <span>Status</span>
            <span>Priority</span>
            <span>Due</span>
            <span>Est.</span>
          </div>

          {items.length === 0 && (
            <p className="px-4 py-10 text-sm text-muted-foreground">
              {spine.status === "loading"
                ? "Loading the queue from Spine…"
                : spine.status === "denied"
                  ? "You are not permitted to read this queue."
                  : spine.status === "unavailable"
                    ? "Spine work is unavailable. No queue items were invented."
                    : "No blocked, waiting, or queue-typed work in Spine."}
            </p>
          )}
          {items.map((item, idx) => {
            const priorityMeta = PRIORITY_META[item.priority];
            const statusMeta = STATUS_META[item.status];
            const isSelected = selectedId === item.id;

            return (
              <div
                key={item.id}
                className={cn(
                  "group grid grid-cols-[32px_1fr_120px_100px_100px_80px] items-center gap-3 border-b border-border px-4 py-3 transition-colors",
                  isSelected ? "bg-accent" : "hover:bg-muted/40 cursor-pointer"
                )}
                onClick={() => setSelectedId(isSelected ? null : item.id)}
              >
                {/* Reorder + grip */}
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

                {/* Title */}
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={cn("h-2 w-2 flex-shrink-0 rounded-full", priorityMeta.dot)} />
                    <p className="truncate text-sm font-medium">{item.title}</p>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground pl-4">
                    {item.description}
                  </p>
                </div>

                <Badge variant="outline" className={cn("w-fit text-[10px]", statusMeta.className)}>
                  {statusMeta.label}
                </Badge>

                <Badge
                  variant="outline"
                  className={cn("w-fit text-[10px]", priorityMeta.className)}
                >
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
          })}

          {/* Add item row */}
          <button className="flex items-center gap-2 px-4 py-3 text-sm text-muted-foreground hover:bg-muted/40">
            <Plus className="h-4 w-4" /> Add item
          </button>
        </div>

        {selected && (
          <QueueDetailPanel
            item={selected}
            onClose={() => setSelectedId(null)}
            onAccept={() => handleAccept(selected)}
            accepting={acceptingId === selected.id}
          />
        )}
      </div>
    </ProjectionShell>
  );
}
