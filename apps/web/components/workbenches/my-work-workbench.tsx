"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ProjectionShell } from "@/components/projections/projection-shell";
import type { ProjectionDestination } from "@/lib/projections";
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  ArrowRight,
  Filter,
  Link2,
  Calendar,
  Shield,
  Inbox,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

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

interface SpineItem {
  id: string;
  name?: string;
  status?: string;
  data?: Record<string, unknown>;
  updated_at?: string;
}

function text(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function mapWorkKind(item: SpineItem): WorkKind {
  const data = item.data ?? {};
  const raw = (
    text(data.kind) ??
    text(data.type) ??
    text(data.category) ??
    text(data.work_type) ??
    "task"
  ).toLowerCase();

  if (raw.includes("approval") || raw.includes("review")) return "approval";
  if (raw.includes("queue")) return "queue";
  if (raw.includes("deadline")) return "deadline";
  return "task";
}

function mapWorkPriority(item: SpineItem): WorkPriority {
  const data = item.data ?? {};
  const raw = (text(data.priority) ?? text(data.severity) ?? "medium").toLowerCase();

  if (raw === "critical") return "critical";
  if (raw === "high") return "high";
  if (raw === "low") return "low";
  return "medium";
}

function mapWorkStatus(item: SpineItem): WorkStatus {
  const data = item.data ?? {};
  const raw = (text(data.status) ?? item.status ?? "").toLowerCase();

  if (raw.includes("blocked") || raw.includes("failed")) return "blocked";
  if (raw.includes("review") || raw.includes("approval")) return "review";
  if (raw.includes("wait")) return "waiting";
  if (raw.includes("progress") || raw.includes("active") || raw.includes("running")) {
    return "in_progress";
  }
  return "todo";
}

function mapLinkedEntities(item: SpineItem): WorkItem["linkedEntities"] {
  const data = item.data ?? {};
  const linked = data.linked_entities;

  if (!Array.isArray(linked)) return [];

  return linked.flatMap((entity) => {
    if (!entity || typeof entity !== "object") return [];
    const record = entity as Record<string, unknown>;
    const id = text(record.id);
    const name = text(record.name);
    const type = text(record.type);

    if (!id || !name || !type) return [];
    return [{ id, name, type }];
  });
}

function mapWorkItem(item: SpineItem): WorkItem {
  const data = item.data ?? {};

  return {
    id: item.id,
    kind: mapWorkKind(item),
    title: text(item.name) ?? "Work item",
    description:
      text(data.description) ?? text(data.summary) ?? text(data.detail) ?? "No description yet.",
    priority: mapWorkPriority(item),
    status: mapWorkStatus(item),
    due: text(data.due) ?? text(data.due_date) ?? text(data.dueDate) ?? "—",
    entity: text(data.entity) ?? text(data.entity_name) ?? text(data.account) ?? "—",
    entityType: text(data.entity_type) ?? text(data.record_type) ?? "Record",
    linkedEntities: mapLinkedEntities(item),
  };
}

const KIND_META: Record<WorkKind, { icon: LucideIcon; label: string; color: string }> = {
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

export function MyWorkWorkbench({ destination }: { destination: ProjectionDestination }) {
  void destination;

  const [filter, setFilter] = useState<"all" | WorkKind>("all");
  const [workItems, setWorkItems] = useState<WorkItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    fetch("/api/spine/business-context", { cache: "no-store" })
      .then((response) => response.json())
      .then((data: { businessContext?: { work?: SpineItem[] } } | null) => {
        if (cancelled) return;
        const work = data?.businessContext?.work;
        setWorkItems(Array.isArray(work) ? work.map(mapWorkItem) : []);
      })
      .catch(() => {
        if (!cancelled) setWorkItems([]);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = filter === "all" ? workItems : workItems.filter((item) => item.kind === filter);
  const criticalCount = workItems.filter((item) => item.priority === "critical").length;
  const approvalsCount = workItems.filter((item) => item.kind === "approval").length;

  const filters: { key: typeof filter; label: string }[] = [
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
      description="Everything assigned to you across connected work surfaces."
      entity="work_item"
      projection="feed"
      projectionSwitcher={["feed", "table"]}
      activeProjection="feed"
      savedViews={["Today", "This week", "By project", "Waiting on others"]}
      selected={null}
    >
      <div className="space-y-4">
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
            <Inbox className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">{workItems.length} total items</span>
          </div>
        </div>

        <div className="flex items-center gap-1 overflow-x-auto">
          {filters.map((item) => (
            <button
              key={item.key}
              onClick={() => setFilter(item.key)}
              className={cn(
                "whitespace-nowrap rounded-md px-2.5 py-1 text-sm transition-colors",
                filter === item.key
                  ? "bg-accent font-medium text-accent-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              {item.label}
            </button>
          ))}
          <div className="ml-auto">
            <Button variant="ghost" size="sm" className="gap-1.5 text-xs">
              <Filter className="h-3.5 w-3.5" />
              Filter
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center gap-2 py-16 text-center">
            <Clock className="h-6 w-6 animate-pulse text-muted-foreground/40" />
            <p className="text-sm text-muted-foreground">Loading work…</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 py-16 text-center">
            <CheckCircle2 className="h-6 w-6 text-muted-foreground/40" />
            <p className="text-sm text-muted-foreground">No work items yet</p>
            <p className="max-w-sm text-xs text-muted-foreground/70">
              This work feed is not yet connected for this workspace.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map((item) => {
              const kindMeta = KIND_META[item.kind];
              const KindIcon = kindMeta.icon;
              const priorityMeta = PRIORITY_META[item.priority];
              const statusMeta = STATUS_META[item.status];

              return (
                <div
                  key={item.id}
                  className="cursor-pointer rounded-lg border border-border bg-card p-4 transition-colors hover:border-primary/30"
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex-shrink-0">
                      <KindIcon className={cn("h-4 w-4", kindMeta.color)} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-foreground">{item.title}</p>
                          <p className="mt-0.5 text-xs text-muted-foreground">{item.description}</p>
                        </div>
                        <span className="flex flex-shrink-0 items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          {item.due}
                        </span>
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        <Badge variant="outline" className={cn("px-1.5 py-0 text-[10px]", priorityMeta.className)}>
                          {priorityMeta.label}
                        </Badge>
                        <Badge variant="outline" className={cn("px-1.5 py-0 text-[10px]", statusMeta.className)}>
                          {statusMeta.label}
                        </Badge>
                        <Badge variant="outline" className="px-1.5 py-0 text-[10px]">
                          {kindMeta.label}
                        </Badge>
                        {item.linkedEntities.slice(0, 2).map((entity) => (
                          <span
                            key={entity.id}
                            className="flex items-center gap-1 text-[10px] text-muted-foreground"
                          >
                            <Link2 className="h-2.5 w-2.5" />
                            {entity.name}
                          </span>
                        ))}
                      </div>
                    </div>
                    <ArrowRight className="mt-1 h-4 w-4 flex-shrink-0 text-muted-foreground/40" />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </ProjectionShell>
  );
}
