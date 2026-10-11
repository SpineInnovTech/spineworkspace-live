"use client";

// My Work Workbench — aggregates tasks, approvals, queue items, and deadlines
// from existing workbench components into a single personal work dashboard.
// This is the "single source of personal work truth" — everything assigned to
// the current user across all functions.
//
// No fixture data — the list renders what canonical Spine Work returns,
// and renders honestly empty when nothing has been reported.

import { useState, useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ProjectionShell } from "@/components/projections/projection-shell";
import type { ProjectionDestination } from "@/lib/projections";
import { useAssembledRoute, readAssembledRows, assembledRouteDenied, assembledRouteDegraded } from "@/lib/workbench/use-assembled-route";
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  ArrowRight,
  Filter,
  Sparkles,
  Link2,
  Calendar,
  Shield,
} from "lucide-react";

type WorkKind = "task" | "approval" | "queue" | "deadline";
type WorkPriority = "critical" | "high" | "medium" | "low";
type WorkStatus = "todo" | "in_progress" | "review" | "blocked" | "waiting";

interface WorkItem {
  id: string;
  kind: WorkKind;
  title: string;
  description: string;
  priority: WorkPriority;
  status: WorkStatus;
  due: string;
  entity: string;
  entityType: string;
  linkedEntities: { id: string; name: string; type: string }[];
}



const KIND_META: Record<WorkKind, { icon: typeof Clock; label: string; color: string }> = {
  task: { icon: CheckCircle2, label: "Task", color: "text-blue-400" },
  approval: { icon: Shield, label: "Approval", color: "text-violet-400" },
  queue: { icon: ArrowRight, label: "Queue", color: "text-orange-400" },
  deadline: { icon: Calendar, label: "Deadline", color: "text-amber-400" },
};

const PRIORITY_META: Record<WorkPriority, { label: string; className: string }> = {
  critical: { label: "Critical", className: "bg-red-500/15 text-red-400 border-red-500/20" },
  high: { label: "High", className: "bg-amber-500/15 text-amber-400 border-amber-500/20" },
  medium: { label: "Medium", className: "bg-muted text-muted-foreground border-border" },
  low: { label: "Low", className: "bg-muted text-muted-foreground border-border" },
};

const STATUS_META: Record<WorkStatus, { label: string; className: string }> = {
  todo: { label: "To do", className: "bg-muted text-muted-foreground" },
  in_progress: { label: "In progress", className: "bg-blue-500/15 text-blue-400" },
  review: { label: "In review", className: "bg-violet-500/15 text-violet-400" },
  blocked: { label: "Blocked", className: "bg-red-500/15 text-red-400" },
  waiting: { label: "Waiting", className: "bg-amber-500/15 text-amber-400" },
};

export function MyWorkWorkbench({ destination: _destination }: { destination: ProjectionDestination }) {
  const [filter, setFilter] = useState<"all" | WorkKind>("all");

  // Live Work from assembled route — owner-scoped via my-work route.
  // Uses direct service bindings via /_workbench/assembled-route for 4-8x
  // faster reads compared to sequential REST calls.
  const { data, loading, error } = useAssembledRoute({
    route: "my-work",
    hydration: "operational",
  });

  // Map assembled route response to WorkItem[] format
  const liveWork = useMemo(() => {
    const work = readAssembledRows(data, "work");
    if (!work.present) return null;

    return work.rows.map((w) => {
      const d = w.data ?? {};
      const wt = String(d.work_type ?? "");
      const st = String(d.status ?? w.status ?? "");
      const pr = String(d.priority ?? "medium");
      const dueIso = typeof d.due_at === "string" ? d.due_at : undefined;
      const dueDate = dueIso
        ? new Date(/[zZ]|[+-]\d{2}:?\d{2}$/.test(dueIso) ? dueIso : dueIso.replace(" ", "T") + "Z")
        : null;
      const related = Array.isArray(d.related_entity_ids)
        ? d.related_entity_ids
            .map((e) =>
              typeof e === "string"
                ? e
                : e && typeof e === "object"
                  ? String((e as Record<string, unknown>).id ?? "")
                  : "",
            )
            .filter(Boolean)
        : [];

      return {
        id: String(w.id ?? ""),
        kind: /approval|review/.test(wt) || st === "waiting_approval"
          ? ("approval" as const)
          : /queue/.test(wt)
            ? ("queue" as const)
            : wt === "deadline" || /renewal|milestone/.test(wt)
              ? ("deadline" as const)
              : ("task" as const),
        title: String(w.name ?? "Work"),
        description: String(d.objective ?? d.next_action ?? ""),
        priority: pr === "urgent" ? ("critical" as const) : (["high", "medium", "low"].includes(pr) ? pr : "medium"),
        status: st === "in_progress" || st === "active" ? ("in_progress" as const)
          : st === "blocked" ? ("blocked" as const)
          : st === "review" || st === "waiting_approval" ? ("review" as const)
          : st.startsWith("waiting") ? ("waiting" as const)
          : ("todo" as const),
        due: dueDate && !Number.isNaN(dueDate.getTime())
          ? dueDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })
          : "—",
        entity: "",
        entityType: wt,
        linkedEntities: related.map((id) => ({ id, name: id, type: "entity" })),
      } as WorkItem;
    });
  }, [data]);

  const loadState = useMemo<"loading" | "ready" | "empty" | "denied" | "unavailable">(() => {
    if (loading) return "loading";
    if (assembledRouteDenied(error, data)) return "denied";
    const work = readAssembledRows(data, "work");
    if (error || work.status === "unavailable") return "unavailable";
    // A 200 with degraded and no readable work is unavailable. Degraded with
    // ready rows still renders those rows.
    if (assembledRouteDegraded(data) && !work.present) return "unavailable";
    if (!work.present || work.rows.length === 0) return "empty";
    return "ready";
  }, [loading, error, data]);

  const workItems = liveWork ?? [];

  const filtered = filter === "all" ? workItems : workItems.filter((i) => i.kind === filter);
  const criticalCount = workItems.filter((i) => i.priority === "critical").length;
  const approvalsCount = workItems.filter((i) => i.kind === "approval").length;

  const FILTERS: { key: typeof filter; label: string }[] = [
    { key: "all", label: `All · ${workItems.length}` },
    { key: "task", label: "Tasks" },
    { key: "approval", label: `Approvals · ${approvalsCount}` },
    { key: "queue", label: "Queue" },
    { key: "deadline", label: "Deadlines" },
  ];

  return (
    <ProjectionShell
      breadcrumb={["My Work"]}
      title="My Work"
      description="The projection entry for this role, department, and industry. Assigned work stays here; domain views open from My Work in the sidebar."
      entity="work_item"
      projection="feed"
      projectionSwitcher={["feed", "table"]}
      activeProjection="feed"
      savedViews={["Today", "This week", "By project", "Waiting on others"]}
      selected={null}
    >
      <div className="space-y-4">
        {/* Summary strip */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2">
            <AlertTriangle className="h-4 w-4 text-red-400" />
            <span className="text-sm font-medium">{criticalCount} critical</span>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2">
            <Shield className="h-4 w-4 text-violet-400" />
            <span className="text-sm font-medium">{approvalsCount} approvals pending</span>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">{workItems.length} total items</span>
          </div>
        </div>

        {/* Filter bar */}
        <div className="flex items-center gap-1 overflow-x-auto">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={cn(
                "whitespace-nowrap rounded-md px-2.5 py-1 text-sm transition-colors",
                filter === f.key
                  ? "bg-accent font-medium text-accent-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              {f.label}
            </button>
          ))}
          <div className="ml-auto">
            <Button variant="ghost" size="sm" className="gap-1.5 text-xs">
              <Filter className="h-3.5 w-3.5" />
              Filter
            </Button>
          </div>
        </div>

          {/* Work items list */}
        <div className="space-y-2">
          {/* Global state keys off the complete queue: loading, denied,
              unavailable, or a genuinely empty queue. A filter miss on a
              non-empty queue falls through to the category-specific message below. */}
          {(loadState !== "ready" || workItems.length === 0) &&
            filtered.length === 0 && (
              <p className="py-8 text-center text-sm text-muted-foreground">
                {loadState === "loading"
                  ? "Loading work…"
                  : loadState === "denied"
                    ? "You are not permitted to read these work items."
                    : loadState === "unavailable"
                      ? "Work projection unavailable — the canonical read did not complete."
                      : "No open work reported."}
              </p>
            )}
          {filtered.map((item) => {
            const kindMeta = KIND_META[item.kind];
            const KindIcon = kindMeta.icon;
            const priMeta = PRIORITY_META[item.priority];
            const stMeta = STATUS_META[item.status];
            return (
              <div
                key={item.id}
                className="flex items-start gap-3 rounded-lg border border-border bg-card p-4 hover:border-primary/30 transition-colors cursor-pointer"
              >
                <div className="mt-0.5 flex-shrink-0">
                  <KindIcon className={cn("h-4 w-4", kindMeta.color)} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground">{item.title}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">{item.description}</p>
                    </div>
                    <span className="flex-shrink-0 flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {item.due}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-1.5 flex-wrap">
                    <Badge
                      variant="outline"
                      className={cn("px-1.5 py-0 text-[10px]", priMeta.className)}
                    >
                      {priMeta.label}
                    </Badge>
                    <Badge
                      variant="outline"
                      className={cn("px-1.5 py-0 text-[10px]", stMeta.className)}
                    >
                      {stMeta.label}
                    </Badge>
                    <Badge variant="outline" className="px-1.5 py-0 text-[10px]">
                      {kindMeta.label}
                    </Badge>
                    {item.linkedEntities.slice(0, 2).map((ent) => (
                      <span
                        key={ent.id}
                        className="flex items-center gap-1 text-[10px] text-muted-foreground"
                      >
                        <Link2 className="h-2.5 w-2.5" />
                        {ent.name}
                      </span>
                    ))}
                  </div>
                </div>
                <ArrowRight className="mt-1 h-4 w-4 flex-shrink-0 text-muted-foreground/40" />
              </div>
            );
          })}

          {filtered.length === 0 && workItems.length > 0 && (
            <div className="flex flex-col items-center justify-center gap-3 py-16">
              <CheckCircle2 className="h-8 w-8 text-muted-foreground/40" />
              <p className="text-sm text-muted-foreground">No items in this category</p>
            </div>
          )}
        </div>
      </div>
    </ProjectionShell>
  );
}
