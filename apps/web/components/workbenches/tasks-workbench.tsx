"use client";

// Tasks Workbench — universal execution queue from the Common sidebar.
// Manual, AI-generated, workflow, connector, scheduled, recurring tasks with dependencies and SLA.
// Part of the Self-Organizing Workspace: tasks surface from Spine projections.

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import type { ProjectionDestination } from "@/lib/projections";
import type { TaskUiStatus } from "@/lib/spine-work-status";
import { ProjectionShell } from "@/components/projections/projection-shell";
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  Check,
  ChevronRight,
  Circle,
  Filter,
  Flag,
  Link2,
  MoreHorizontal,
  Plus,
  Sparkles,
  User,
  X,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

type TaskStatus = TaskUiStatus;
type TaskPriority = "critical" | "high" | "medium" | "low";

interface TaskItem {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  owner: string;
  ownerInitials: string;
  due: string;
  entity: string;
  entityType: string;
  tags: string[];
  linkedEntities: { id: string; name: string; type: string }[];
  blockingTasks?: string[];
  twinContext?: {
    situation: string;
    proposedAction: string;
    confidence: number;
    nextStep: string;
  };
}

type SpineWorkRow = {
  id?: string;
  name?: string;
  status?: string;
  data?: Record<string, unknown>;
};

export function mapWorkToTask(row: SpineWorkRow): TaskItem | null {
  const data = row.data ?? {};
  const id = row.id ?? "";
  const title = row.name ?? "";
  if (!id || !title) return null;
  const workType = String(data.work_type ?? "");
  // Approvals, deadlines, and other non-task work stay on their own surfaces.
  if (workType && !/task|work|todo/i.test(workType)) return null;
  const priorityRaw = String(data.priority ?? "medium");
  const priority: TaskPriority =
    priorityRaw === "urgent" || priorityRaw === "critical"
      ? "critical"
      : priorityRaw === "high" || priorityRaw === "low"
        ? priorityRaw
        : "medium";
  const statusRaw = String(data.status ?? row.status ?? "todo");
  const status: TaskStatus =
    statusRaw === "in_progress" || statusRaw === "active"
      ? "in_progress"
      : statusRaw === "blocked"
        ? "blocked"
        : statusRaw === "review" || statusRaw === "waiting_approval"
          ? "review"
          : statusRaw === "done" || statusRaw === "completed" || statusRaw === "closed"
            ? "done"
            : "todo";
  const dueIso = typeof data.due_at === "string" ? data.due_at : undefined;
  const dueDate = dueIso
    ? new Date(/[zZ]|[+-]\d{2}:?\d{2}$/.test(dueIso) ? dueIso : dueIso.replace(" ", "T") + "Z")
    : null;
  const owner = typeof data.owner_id === "string" && data.owner_id ? data.owner_id : "Unassigned";
  const related = Array.isArray(data.related_entity_ids) ? data.related_entity_ids : [];
  const nextAction = typeof data.next_action === "string" ? data.next_action : "";
  return {
    id,
    title,
    description: String(data.objective ?? data.description ?? ""),
    status,
    priority,
    owner,
    ownerInitials: owner.slice(0, 2).toUpperCase(),
    due: dueDate && !Number.isNaN(dueDate.getTime())
      ? dueDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })
      : "—",
    entity: typeof data.department === "string" ? data.department : "",
    entityType: workType || "work",
    tags: workType ? [workType] : [],
    linkedEntities: related.flatMap((entry) => {
      const idValue =
        typeof entry === "string"
          ? entry
          : entry && typeof entry === "object"
            ? String((entry as Record<string, unknown>).id ?? "")
            : "";
      return idValue ? [{ id: idValue, name: idValue, type: "entity" }] : [];
    }),
    twinContext: nextAction
      ? {
          situation: "Not available from Spine.",
          proposedAction: nextAction,
          confidence: 0,
          nextStep: nextAction,
        }
      : undefined,
  };
}

// ─── Status & Priority Meta ───────────────────────────────────────────────────

const STATUS_META: Record<TaskStatus, { label: string; color: string; dot: string }> = {
  todo: { label: "To Do", color: "text-muted-foreground", dot: "bg-muted-foreground/40" },
  in_progress: { label: "In Progress", color: "text-blue-400", dot: "bg-blue-400" },
  review: { label: "Review", color: "text-amber-400", dot: "bg-amber-400" },
  blocked: { label: "Blocked", color: "text-red-400", dot: "bg-red-400" },
  done: { label: "Done", color: "text-emerald-400", dot: "bg-emerald-400" },
};

const PRIORITY_META: Record<TaskPriority, { label: string; className: string }> = {
  critical: { label: "Critical", className: "bg-red-500/15 text-red-400 border-red-500/20" },
  high: { label: "High", className: "bg-amber-500/15 text-amber-400 border-amber-500/20" },
  medium: { label: "Medium", className: "bg-blue-500/15 text-blue-400 border-blue-500/20" },
  low: { label: "Low", className: "bg-muted text-muted-foreground border-border" },
};

const STATUS_ORDER: TaskStatus[] = ["in_progress", "todo", "review", "blocked", "done"];
const BOARD_COLUMNS: { status: TaskStatus; label: string }[] = [
  { status: "todo", label: "To Do" },
  { status: "in_progress", label: "In Progress" },
  { status: "review", label: "Review" },
  { status: "blocked", label: "Blocked" },
  { status: "done", label: "Done" },
];

// ─── Task Row (Table view) ────────────────────────────────────────────────────

function TaskRow({
  task,
  selected,
  onSelect,
  onStatusChange,
}: {
  task: TaskItem;
  selected: boolean;
  onSelect: () => void;
  onStatusChange: (id: string, status: TaskStatus) => void;
}) {
  const statusMeta = STATUS_META[task.status];
  const priorityMeta = PRIORITY_META[task.priority];

  return (
    <tr
      onClick={onSelect}
      className={cn(
        "group cursor-pointer border-b border-border transition-colors",
        selected ? "bg-accent" : "hover:bg-muted/40"
      )}
    >
      {/* Done toggle */}
      <td className="w-10 pl-4 pr-2 py-2.5">
        <button
          onClick={(e) => {
            e.stopPropagation();
            void onStatusChange(task.id, task.status === "done" ? "todo" : "done");
          }}
          className={cn(
            "flex h-4 w-4 items-center justify-center rounded border transition-colors",
            task.status === "done"
              ? "border-emerald-500 bg-emerald-500"
              : "border-muted-foreground/30 hover:border-primary"
          )}
        >
          {task.status === "done" && <Check className="h-2.5 w-2.5 text-white" />}
        </button>
      </td>

      {/* Title */}
      <td className="py-2.5 pr-4 min-w-0">
        <div className="min-w-0">
          <p
            className={cn(
              "truncate text-sm font-medium",
              task.status === "done" && "line-through text-muted-foreground"
            )}
          >
            {task.title}
          </p>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">{task.entity}</p>
        </div>
      </td>

      {/* Status */}
      <td className="py-2.5 pr-4 w-32">
        <div className="flex items-center gap-1.5">
          <span className={cn("h-1.5 w-1.5 rounded-full flex-shrink-0", statusMeta.dot)} />
          <span className={cn("text-xs", statusMeta.color)}>{statusMeta.label}</span>
        </div>
      </td>

      {/* Priority */}
      <td className="py-2.5 pr-4 w-28">
        <Badge variant="outline" className={cn("text-[10px] px-1.5 py-0", priorityMeta.className)}>
          {priorityMeta.label}
        </Badge>
      </td>

      {/* Owner */}
      <td className="py-2.5 pr-4 w-36">
        <div className="flex items-center gap-1.5">
          <div className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-muted text-[10px] font-bold">
            {task.ownerInitials}
          </div>
          <span className="text-xs text-muted-foreground">{task.owner.split(" ")[0]}</span>
        </div>
      </td>

      {/* Due */}
      <td className="py-2.5 pr-4 w-28">
        <span
          className={cn(
            "text-xs",
            task.due === "Today" || task.due.includes("Today")
              ? "text-red-400 font-medium"
              : "text-muted-foreground"
          )}
        >
          {task.due}
        </span>
      </td>

      {/* Tags */}
      <td className="py-2.5 pr-4 w-40">
        <div className="flex items-center gap-1">
          {task.tags.slice(0, 1).map((tag) => (
            <Badge key={tag} variant="outline" className="px-1.5 py-0 text-[10px]">
              {tag}
            </Badge>
          ))}
          {task.tags.length > 1 && (
            <span className="text-[10px] text-muted-foreground">+{task.tags.length - 1}</span>
          )}
        </div>
      </td>

      {/* Actions */}
      <td className="py-2.5 pr-4 w-10">
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6 opacity-0 group-hover:opacity-100"
          onClick={(e) => e.stopPropagation()}
        >
          <MoreHorizontal className="h-3.5 w-3.5" />
        </Button>
      </td>
    </tr>
  );
}

// ─── Board Card ───────────────────────────────────────────────────────────────

function BoardCard({
  task,
  selected,
  onSelect,
}: {
  task: TaskItem;
  selected: boolean;
  onSelect: () => void;
}) {
  const priorityMeta = PRIORITY_META[task.priority];

  return (
    <button
      onClick={onSelect}
      className={cn(
        "group w-full rounded-lg border border-border p-3 text-left transition-colors",
        selected ? "bg-accent border-primary/40" : "bg-card hover:bg-muted/50"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium leading-snug">{task.title}</p>
        <Badge
          variant="outline"
          className={cn("flex-shrink-0 px-1.5 py-0 text-[10px]", priorityMeta.className)}
        >
          {priorityMeta.label}
        </Badge>
      </div>
      {task.blockingTasks && task.blockingTasks.length > 0 && (
        <div className="mt-1.5 flex items-center gap-1 text-[10px] text-red-400">
          <AlertCircle className="h-3 w-3" />
          Blocking {task.blockingTasks.length} task
        </div>
      )}
      <div className="mt-2 flex items-center gap-2">
        <div className="flex h-4 w-4 items-center justify-center rounded-full bg-muted text-[9px] font-bold">
          {task.ownerInitials}
        </div>
        <span className="text-[10px] text-muted-foreground">{task.entity}</span>
        <div className="ml-auto flex-shrink-0">
          <span
            className={cn(
              "text-[10px]",
              task.due === "Today" || task.due.includes("Today")
                ? "text-red-400 font-medium"
                : "text-muted-foreground"
            )}
          >
            {task.due}
          </span>
        </div>
      </div>
    </button>
  );
}

// ─── Task Detail Panel ────────────────────────────────────────────────────────

function TaskDetailPanel({
  task,
  onClose,
  onStatusChange,
}: {
  task: TaskItem;
  onClose: () => void;
  onStatusChange: (id: string, status: TaskStatus) => void;
}) {
  const statusMeta = STATUS_META[task.status];
  const priorityMeta = PRIORITY_META[task.priority];

  const STATUS_CYCLE: TaskStatus[] = ["todo", "in_progress", "review", "done"];

  return (
    <div className="flex h-full flex-col bg-card">
      {/* Header */}
      <div className="flex flex-shrink-0 items-start justify-between gap-3 border-b border-border px-5 py-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5">
              <span className={cn("h-2 w-2 rounded-full flex-shrink-0", statusMeta.dot)} />
              <span className={cn("text-xs font-medium", statusMeta.color)}>
                {statusMeta.label}
              </span>
            </div>
            <Badge variant="outline" className={cn("text-[10px]", priorityMeta.className)}>
              <Flag className="mr-1 h-2.5 w-2.5" />
              {priorityMeta.label}
            </Badge>
          </div>
          <h2 className="mt-1.5 text-base font-semibold leading-snug text-foreground">
            {task.title}
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {task.entity} · {task.entityType}
          </p>
        </div>
        <Button variant="ghost" size="icon" className="h-7 w-7 flex-shrink-0" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      {/* Action bar */}
      <div className="flex flex-shrink-0 flex-wrap items-center gap-1 border-b border-border px-4 py-2">
        {STATUS_CYCLE.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => void onStatusChange(task.id, s)}
            className={cn(
              "flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors",
              task.status === s
                ? "bg-accent text-accent-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <span className={cn("h-1.5 w-1.5 rounded-full", STATUS_META[s].dot)} />
            {STATUS_META[s].label}
          </button>
        ))}
        <div className="ml-auto">
          <Button variant="ghost" size="icon" className="h-7 w-7">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-0 overflow-y-auto">
        {/* Twin Co-worker strip */}
        {task.twinContext ? (
        <div className="mx-4 mt-4 rounded-lg border border-primary/25 bg-primary/5 p-3">
          <div className="flex items-start gap-2">
            <div className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded bg-primary/20">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-foreground">Next action</p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                {task.twinContext.nextStep}
              </p>
            </div>
          </div>
        </div>
        ) : (
          <p className="mx-4 mt-4 text-xs text-muted-foreground">No Twin proposal is attached to this task.</p>
        )}

        {/* Description */}
        <div className="mx-4 mt-3 rounded-lg border border-border bg-background p-4">
          <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            Description
          </p>
          <p className="text-sm leading-relaxed text-foreground/90">{task.description}</p>
        </div>

        {/* Next step */}
        <div className="mx-4 mt-3 rounded-lg border border-border bg-background p-3">
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            Suggested next step
          </p>
          <p className="text-xs leading-relaxed text-foreground/80">{task.twinContext?.nextStep ?? "Not available."}</p>
        </div>

        {/* Meta grid */}
        <div className="mx-4 mt-3 grid grid-cols-2 gap-2">
          <div className="rounded-lg border border-border bg-background p-3">
            <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
              Owner
            </p>
            <div className="flex items-center gap-1.5">
              <div className="flex h-5 w-5 items-center justify-center rounded-full bg-muted text-[10px] font-bold">
                {task.ownerInitials}
              </div>
              <span className="text-sm">{task.owner}</span>
            </div>
          </div>
          <div className="rounded-lg border border-border bg-background p-3">
            <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
              Due
            </p>
            <div className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
              <span
                className={cn(
                  "text-sm",
                  (task.due === "Today" || task.due.includes("Today")) && "text-red-400 font-medium"
                )}
              >
                {task.due}
              </span>
            </div>
          </div>
        </div>

        {/* Tags */}
        {task.tags.length > 0 && (
          <div className="mx-4 mt-3">
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              Tags
            </p>
            <div className="flex flex-wrap gap-1.5">
              {task.tags.map((tag) => (
                <Badge key={tag} variant="outline" className="text-xs">
                  {tag}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Linked entities */}
        {task.linkedEntities.length > 0 && (
          <div className="mx-4 mt-3">
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              Linked records
            </p>
            <div className="flex flex-col gap-1">
              {task.linkedEntities.map((ent) => (
                <button
                  key={ent.id}
                  className="flex items-center justify-between rounded-md border border-border px-3 py-2 text-left text-sm hover:bg-muted"
                >
                  <span className="flex items-center gap-2">
                    <Link2 className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="font-medium">{ent.name}</span>
                  </span>
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    {ent.type}
                    <ChevronRight className="h-3.5 w-3.5" />
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="h-4" />
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function TasksWorkbench({
  destination,
  initialView = "table",
}: {
  destination: ProjectionDestination;
  /** Tasks Cards is a view of Tasks (board), not separate navigation. */
  initialView?: "table" | "board";
}) {
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [loadState, setLoadState] = useState<"loading" | "ready" | "empty" | "denied" | "unavailable">("loading");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [view, setView] = useState<"table" | "board">(initialView);
  const [filter, setFilter] = useState<"all" | "mine" | "today" | "blocked">("all");
  const [mutationError, setMutationError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const [creatingTask, setCreatingTask] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/spine/business-context?mine=true")
      .then(async (response) => {
        if (response.status === 401 || response.status === 403) {
          if (!cancelled) setLoadState("denied");
          return null;
        }
        if (!response.ok) throw new Error(String(response.status));
        return response.json() as Promise<{
          businessContext?: { work?: SpineWorkRow[] };
          degraded?: boolean;
        }>;
      })
      .then((data) => {
        if (cancelled || data === null) return;
        if (!data || data.degraded) {
          setTasks([]);
          setLoadState("unavailable");
          return;
        }
        const mapped = (data.businessContext?.work ?? []).flatMap((row) => {
          const task = mapWorkToTask(row);
          return task ? [task] : [];
        });
        setTasks(mapped);
        setLoadState(mapped.length === 0 ? "empty" : "ready");
      })
      .catch(() => {
        if (!cancelled) {
          setTasks([]);
          setLoadState("unavailable");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [reloadToken]);

  const selectedTask = tasks.find((t) => t.id === selectedId) ?? null;

  const filteredTasks = tasks.filter((t) => {
    if (filter === "blocked") return t.status === "blocked";
    if (filter === "today") {
      const today = new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" });
      return t.due === today;
    }
    return true;
  });

  const createTask = async () => {
    const title = newTaskTitle.trim();
    if (!title) return;
    setMutationError(null);
    setCreatingTask(true);
    try {
      const res = await fetch("/api/spine/work", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, status: "todo" }),
      });
      if (res.status === 403) {
        setMutationError("You are not permitted to create tasks.");
        return;
      }
      if (!res.ok) {
        setMutationError("Spine did not accept the new task.");
        return;
      }
      setNewTaskTitle("");
      setReloadToken((t) => t + 1);
    } catch {
      setMutationError("Task create is unavailable.");
    } finally {
      setCreatingTask(false);
    }
  };

  const changeStatus = async (id: string, status: TaskStatus) => {
    setMutationError(null);
    const previous = tasks;
    setTasks((curr) => curr.map((t) => (t.id === id ? { ...t, status } : t)));
    try {
      const res = await fetch(`/api/spine/work/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.status === 403) {
        setTasks(previous);
        setMutationError("You are not permitted to update this task.");
        return;
      }
      if (!res.ok) {
        setTasks(previous);
        setMutationError("Spine did not accept the work update.");
        return;
      }
    } catch {
      setTasks(previous);
      setMutationError("Spine work update is unavailable.");
    }
  };

  const FILTERS: { key: typeof filter; label: string }[] = [
    { key: "all", label: "All tasks" },
    { key: "mine", label: "My tasks" },
    { key: "today", label: "Due today" },
    { key: "blocked", label: "Blocked" },
  ];

  const todoCount = tasks.filter((t) => t.status === "todo").length;
  const blockedCount = tasks.filter((t) => t.status === "blocked").length;
  const dueToday = tasks.filter((t) => t.due === "Today" || t.due.includes("Today")).length;

  return (
    <ProjectionShell
      breadcrumb={["My Work", "Tasks"]}
      title="Tasks"
      description="Your task list, enriched with account context and Twin Co-worker recommendations."
      entity="task"
      projection="table"
      projectionSwitcher={["table", "board"]}
      activeProjection={view}
      onProjectionChange={(p) => setView(p as "table" | "board")}
      savedViews={["All tasks", "My tasks", "Due today", "Blocked"]}
      selected={
        selectedTask
          ? {
              id: selectedTask.id,
              title: selectedTask.title,
              type: "task",
              subtitle: `${selectedTask.entity} · ${PRIORITY_META[selectedTask.priority].label}`,
            }
          : null
      }
    >
      <div className="-m-6 flex h-[calc(100%+3rem)] overflow-hidden">
        {/* Main content */}
        <div className="flex min-w-0 flex-1 flex-col">
          {mutationError ? (
            <p className="border-b border-destructive/30 bg-destructive/5 px-6 py-2 text-xs text-destructive">
              {mutationError}
            </p>
          ) : null}
          {/* Stats + filter bar */}
          <div className="flex flex-shrink-0 items-center justify-between gap-4 border-b border-border px-6 py-3">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-semibold">{tasks.length}</span>
                <span className="text-xs text-muted-foreground">total</span>
              </div>
              {dueToday > 0 && (
                <div className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-red-400" />
                  <span className="text-sm font-semibold text-red-400">{dueToday}</span>
                  <span className="text-xs text-muted-foreground">due today</span>
                </div>
              )}
              {blockedCount > 0 && (
                <div className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                  <span className="text-sm font-semibold">{blockedCount}</span>
                  <span className="text-xs text-muted-foreground">blocked</span>
                </div>
              )}
              {todoCount > 0 && (
                <div className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/40" />
                  <span className="text-sm font-semibold">{todoCount}</span>
                  <span className="text-xs text-muted-foreground">to do</span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-1">
              {FILTERS.map((f) => (
                <button
                  key={f.key}
                  onClick={() => setFilter(f.key)}
                  className={cn(
                    "whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                    filter === f.key
                      ? "bg-accent text-accent-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  {f.label}
                </button>
              ))}
              <Button variant="ghost" size="icon" className="h-7 w-7">
                <Filter className="h-3.5 w-3.5 text-muted-foreground" />
              </Button>
              <div className="ml-2 flex items-center gap-1.5">
                <input
                  aria-label="New task title"
                  className="h-8 w-44 rounded-md border border-border bg-background px-2 text-xs"
                  placeholder="Task title…"
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") void createTask();
                  }}
                />
                <Button
                  size="sm"
                  className="gap-1.5 text-xs"
                  disabled={creatingTask || !newTaskTitle.trim()}
                  onClick={() => void createTask()}
                >
                  <Plus className="h-3.5 w-3.5" />
                  New task
                </Button>
              </div>
            </div>
          </div>

          {/* Table view */}
          {view === "table" && (
            <div className="flex-1 overflow-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="w-10 pl-4 pr-2 py-2.5" />
                    <th className="py-2.5 pr-4 text-left text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                      Task
                    </th>
                    <th className="py-2.5 pr-4 text-left text-[11px] font-semibold uppercase tracking-wide text-muted-foreground w-32">
                      Status
                    </th>
                    <th className="py-2.5 pr-4 text-left text-[11px] font-semibold uppercase tracking-wide text-muted-foreground w-28">
                      Priority
                    </th>
                    <th className="py-2.5 pr-4 text-left text-[11px] font-semibold uppercase tracking-wide text-muted-foreground w-36">
                      Owner
                    </th>
                    <th className="py-2.5 pr-4 text-left text-[11px] font-semibold uppercase tracking-wide text-muted-foreground w-28">
                      Due
                    </th>
                    <th className="py-2.5 pr-4 text-left text-[11px] font-semibold uppercase tracking-wide text-muted-foreground w-40">
                      Tags
                    </th>
                    <th className="w-10" />
                  </tr>
                </thead>
                <tbody>
                  {filteredTasks.map((task) => (
                    <TaskRow
                      key={task.id}
                      task={task}
                      selected={selectedId === task.id}
                      onSelect={() => setSelectedId(selectedId === task.id ? null : task.id)}
                      onStatusChange={changeStatus}
                    />
                  ))}
                  {filteredTasks.length === 0 && (
                    <tr>
                      <td colSpan={8} className="py-16 text-center text-sm text-muted-foreground">
                        {loadState === "loading"
                          ? "Loading tasks from Spine…"
                          : loadState === "denied"
                            ? "You are not permitted to read these tasks."
                            : loadState === "unavailable"
                              ? "Spine work is unavailable. No tasks were invented."
                              : "No tasks in Spine for this filter."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* Board view */}
          {view === "board" && (
            <div className="flex flex-1 gap-4 overflow-x-auto p-6">
              {BOARD_COLUMNS.map((col) => {
                const colTasks = filteredTasks.filter((t) => t.status === col.status);
                const meta = STATUS_META[col.status];
                return (
                  <div key={col.status} className="flex w-64 flex-shrink-0 flex-col">
                    <div className="mb-3 flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className={cn("h-2 w-2 rounded-full", meta.dot)} />
                        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                          {col.label}
                        </h3>
                        <span className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground">
                          {colTasks.length}
                        </span>
                      </div>
                      <Button variant="ghost" size="icon" className="h-6 w-6">
                        <Plus className="h-3.5 w-3.5 text-muted-foreground" />
                      </Button>
                    </div>
                    <div className="flex flex-1 flex-col gap-2">
                      {colTasks.map((task) => (
                        <BoardCard
                          key={task.id}
                          task={task}
                          selected={selectedId === task.id}
                          onSelect={() => setSelectedId(selectedId === task.id ? null : task.id)}
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Task detail panel (slides in on selection) */}
        {selectedTask && (
          <div className="w-[380px] flex-shrink-0 border-l border-border overflow-hidden">
            <TaskDetailPanel
              task={selectedTask}
              onClose={() => setSelectedId(null)}
              onStatusChange={changeStatus}
            />
          </div>
        )}
      </div>
    </ProjectionShell>
  );
}
