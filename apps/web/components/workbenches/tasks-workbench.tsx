"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ProjectionDestination } from "@/lib/projections";
import { ProjectionShell } from "@/components/projections/projection-shell";
import {
  Calendar,
  Check,
  ChevronRight,
  Circle,
  Filter,
  Flag,
  Link2,
  MoreHorizontal,
  Plus,
  X,
} from "lucide-react";

type TaskStatus = "todo" | "in_progress" | "review" | "blocked" | "done";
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
}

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

const BOARD_COLUMNS: { status: TaskStatus; label: string }[] = [
  { status: "todo", label: "To Do" },
  { status: "in_progress", label: "In Progress" },
  { status: "review", label: "Review" },
  { status: "blocked", label: "Blocked" },
  { status: "done", label: "Done" },
];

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
      <td className="w-10 py-2.5 pl-4 pr-2">
        <button
          onClick={(event) => {
            event.stopPropagation();
            onStatusChange(task.id, task.status === "done" ? "todo" : "done");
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
      <td className="min-w-0 py-2.5 pr-4">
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
      <td className="w-32 py-2.5 pr-4">
        <div className="flex items-center gap-1.5">
          <span className={cn("h-1.5 w-1.5 flex-shrink-0 rounded-full", statusMeta.dot)} />
          <span className={cn("text-xs", statusMeta.color)}>{statusMeta.label}</span>
        </div>
      </td>
      <td className="w-28 py-2.5 pr-4">
        <Badge variant="outline" className={cn("px-1.5 py-0 text-[10px]", priorityMeta.className)}>
          {priorityMeta.label}
        </Badge>
      </td>
      <td className="w-36 py-2.5 pr-4">
        <div className="flex items-center gap-1.5">
          <div className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-muted text-[10px] font-bold">
            {task.ownerInitials}
          </div>
          <span className="text-xs text-muted-foreground">{task.owner.split(" ")[0]}</span>
        </div>
      </td>
      <td className="w-28 py-2.5 pr-4">
        <span className="text-xs text-muted-foreground">{task.due}</span>
      </td>
      <td className="w-40 py-2.5 pr-4">
        <div className="flex flex-wrap gap-1">
          {task.tags.slice(0, 2).map((tag) => (
            <Badge key={tag} variant="outline" className="text-[10px]">
              {tag}
            </Badge>
          ))}
        </div>
      </td>
      <td className="w-10 pr-4 text-right">
        <ChevronRight className="h-4 w-4 text-muted-foreground/50" />
      </td>
    </tr>
  );
}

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
        "rounded-lg border border-border bg-card p-3 text-left transition-colors hover:border-primary/30",
        selected && "border-primary/40 bg-accent"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium leading-snug">{task.title}</p>
        <Badge variant="outline" className={cn("px-1.5 py-0 text-[10px]", priorityMeta.className)}>
          {priorityMeta.label}
        </Badge>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">{task.entity}</p>
      <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
        <span>{task.due}</span>
        <span>{task.ownerInitials}</span>
      </div>
    </button>
  );
}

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
  const statusCycle: TaskStatus[] = ["todo", "in_progress", "review", "done"];

  return (
    <div className="flex h-full flex-col bg-card">
      <div className="flex flex-shrink-0 items-start justify-between gap-3 border-b border-border px-5 py-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5">
              <span className={cn("h-2 w-2 flex-shrink-0 rounded-full", statusMeta.dot)} />
              <span className={cn("text-xs font-medium", statusMeta.color)}>{statusMeta.label}</span>
            </div>
            <Badge variant="outline" className={cn("text-[10px]", priorityMeta.className)}>
              <Flag className="mr-1 h-2.5 w-2.5" />
              {priorityMeta.label}
            </Badge>
          </div>
          <h2 className="mt-1.5 text-base font-semibold leading-snug text-foreground">{task.title}</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {task.entity} · {task.entityType}
          </p>
        </div>
        <Button variant="ghost" size="icon" className="h-7 w-7 flex-shrink-0" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex flex-shrink-0 flex-wrap items-center gap-1 border-b border-border px-4 py-2">
        {statusCycle.map((status) => (
          <button
            key={status}
            onClick={() => onStatusChange(task.id, status)}
            className={cn(
              "flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors",
              task.status === status
                ? "bg-accent text-accent-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <span className={cn("h-1.5 w-1.5 rounded-full", STATUS_META[status].dot)} />
            {STATUS_META[status].label}
          </button>
        ))}
        <div className="ml-auto">
          <Button variant="ghost" size="icon" className="h-7 w-7">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        <div className="mx-4 mt-4 rounded-lg border border-border bg-background p-4">
          <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            Description
          </p>
          <p className="text-sm leading-relaxed text-foreground/90">{task.description}</p>
        </div>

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
              <span className="text-sm">{task.due}</span>
            </div>
          </div>
        </div>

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

        {task.linkedEntities.length > 0 && (
          <div className="mx-4 mt-3">
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              Linked records
            </p>
            <div className="flex flex-col gap-1">
              {task.linkedEntities.map((entity) => (
                <button
                  key={entity.id}
                  className="flex items-center justify-between rounded-md border border-border px-3 py-2 text-left text-sm hover:bg-muted"
                >
                  <span className="flex items-center gap-2">
                    <Link2 className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="font-medium">{entity.name}</span>
                  </span>
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    {entity.type}
                    <ChevronRight className="h-3.5 w-3.5" />
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {task.blockingTasks && task.blockingTasks.length > 0 && (
          <div className="mx-4 mt-3 rounded-lg border border-border bg-background p-3">
            <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              Blocking tasks
            </p>
            <div className="flex flex-wrap gap-1.5">
              {task.blockingTasks.map((blockingTaskId) => (
                <Badge key={blockingTaskId} variant="outline" className="text-xs">
                  {blockingTaskId}
                </Badge>
              ))}
            </div>
          </div>
        )}

        <div className="h-4" />
      </div>
    </div>
  );
}

export function TasksWorkbench({ destination }: { destination: ProjectionDestination }) {
  void destination;

  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [view, setView] = useState<"table" | "board">("table");
  const [filter, setFilter] = useState<"all" | "mine" | "today" | "blocked">("all");

  const selectedTask = tasks.find((task) => task.id === selectedId) ?? null;

  const filteredTasks = tasks.filter((task) => {
    if (filter === "mine") return task.owner === "Nirmal Prince";
    if (filter === "today") return task.due === "Today" || task.due.includes("Today");
    if (filter === "blocked") return task.status === "blocked";
    return true;
  });

  const changeStatus = (id: string, status: TaskStatus) => {
    setTasks((prev) => prev.map((task) => (task.id === id ? { ...task, status } : task)));
  };

  const filters: { key: typeof filter; label: string }[] = [
    { key: "all", label: "All tasks" },
    { key: "mine", label: "My tasks" },
    { key: "today", label: "Due today" },
    { key: "blocked", label: "Blocked" },
  ];

  const todoCount = tasks.filter((task) => task.status === "todo").length;
  const blockedCount = tasks.filter((task) => task.status === "blocked").length;
  const dueToday = tasks.filter((task) => task.due === "Today" || task.due.includes("Today")).length;

  return (
    <ProjectionShell
      breadcrumb={["My Work", "Tasks"]}
      title="Tasks"
      description="Your task list from connected systems."
      entity="task"
      projection="table"
      projectionSwitcher={["table", "board"]}
      activeProjection={view}
      onProjectionChange={(projection) => setView(projection as "table" | "board")}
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
        <div className="flex min-w-0 flex-1 flex-col">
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
              {filters.map((item) => (
                <button
                  key={item.key}
                  onClick={() => setFilter(item.key)}
                  className={cn(
                    "whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                    filter === item.key
                      ? "bg-accent text-accent-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  {item.label}
                </button>
              ))}
              <Button variant="ghost" size="icon" className="h-7 w-7">
                <Filter className="h-3.5 w-3.5 text-muted-foreground" />
              </Button>
              <Button size="sm" className="ml-2 gap-1.5 text-xs">
                <Plus className="h-3.5 w-3.5" />
                New task
              </Button>
            </div>
          </div>

          {view === "table" && (
            <div className="flex-1 overflow-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="w-10 py-2.5 pl-4 pr-2" />
                    <th className="py-2.5 pr-4 text-left text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                      Task
                    </th>
                    <th className="w-32 py-2.5 pr-4 text-left text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                      Status
                    </th>
                    <th className="w-28 py-2.5 pr-4 text-left text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                      Priority
                    </th>
                    <th className="w-36 py-2.5 pr-4 text-left text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                      Owner
                    </th>
                    <th className="w-28 py-2.5 pr-4 text-left text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                      Due
                    </th>
                    <th className="w-40 py-2.5 pr-4 text-left text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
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
                      <td colSpan={8} className="py-16 text-center">
                        <div className="flex flex-col items-center justify-center gap-2 px-6 text-center">
                          <Circle className="h-6 w-6 text-muted-foreground/40" />
                          <p className="text-sm text-muted-foreground">No tasks yet</p>
                          <p className="max-w-sm text-xs text-muted-foreground/70">
                            Tasks are not yet connected for this workspace.
                          </p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {view === "board" && (
            <div className="flex flex-1 gap-4 overflow-x-auto p-6">
              {filteredTasks.length === 0 ? (
                <div className="flex min-w-full flex-1 items-center justify-center rounded-lg border border-dashed border-border bg-muted/20 px-6 py-16 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <Circle className="h-6 w-6 text-muted-foreground/40" />
                    <p className="text-sm text-muted-foreground">No tasks yet</p>
                    <p className="max-w-sm text-xs text-muted-foreground/70">
                      Tasks are not yet connected for this workspace.
                    </p>
                  </div>
                </div>
              ) : (
                BOARD_COLUMNS.map((column) => {
                  const columnTasks = filteredTasks.filter((task) => task.status === column.status);
                  const meta = STATUS_META[column.status];

                  return (
                    <div key={column.status} className="flex w-64 flex-shrink-0 flex-col">
                      <div className="mb-3 flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <span className={cn("h-2 w-2 rounded-full", meta.dot)} />
                          <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                            {column.label}
                          </h3>
                          <span className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground">
                            {columnTasks.length}
                          </span>
                        </div>
                        <Button variant="ghost" size="icon" className="h-6 w-6">
                          <Plus className="h-3.5 w-3.5 text-muted-foreground" />
                        </Button>
                      </div>
                      <div className="flex flex-1 flex-col gap-2">
                        {columnTasks.map((task) => (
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
                })
              )}
            </div>
          )}
        </div>

        {selectedTask && (
          <div className="hidden w-[380px] flex-shrink-0 border-l border-border xl:block">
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
