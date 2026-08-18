"use client";

/**
 * Kanban Board — Drag-and-drop task board for CSM tasks
 * Clean HTML5 native drag-and-drop implementation
 */
import { useState } from "react";
import { Calendar, User, GripVertical } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { type CSMTask, getPriorityColor } from "./csm-data";

type TaskStatus = CSMTask["status"];

interface TaskCardProps {
  task: CSMTask;
  onMove: (taskId: string, newStatus: TaskStatus) => void;
}

function TaskCard({ task }: TaskCardProps) {
  const [isDragging, setIsDragging] = useState(false);
  const priorityColor = getPriorityColor(task.priority);

  return (
    <div
      draggable
      onDragStart={(e) => {
        setIsDragging(true);
        e.dataTransfer.setData("text/plain", JSON.stringify({ id: task.id, status: task.status }));
      }}
      onDragEnd={() => setIsDragging(false)}
      className={cn("cursor-move transition-all hover:shadow-md", isDragging && "opacity-50")}
    >
      <Card className="border-l-4" style={{ borderLeftColor: priorityColor }}>
        <CardContent className="p-3">
          <div className="flex items-start gap-2">
            <GripVertical className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium leading-tight">{task.title}</p>
              <div className="flex items-center gap-2 mt-2">
                <Badge
                  variant="outline"
                  className="text-xs px-1.5 py-0"
                  style={{ borderColor: priorityColor, color: priorityColor }}
                >
                  {task.priority}
                </Badge>
                {task.dueDays !== undefined && (
                  <span
                    className={cn(
                      "text-xs",
                      task.dueDays < 0
                        ? "text-red-500"
                        : task.dueDays === 0
                          ? "text-amber-500"
                          : "text-muted-foreground"
                    )}
                  >
                    {task.dueDays < 0
                      ? `${Math.abs(task.dueDays)}d overdue`
                      : task.dueDays === 0
                        ? "Today"
                        : `${task.dueDays}d left`}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                {task.assignee && (
                  <div className="flex items-center gap-1">
                    <User className="w-3 h-3" />
                    <span className="truncate max-w-[80px]">{task.assignee.name}</span>
                  </div>
                )}
                {task.accountName && (
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    <span className="truncate max-w-[80px]">{task.accountName}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

interface KanbanColumnProps {
  title: string;
  status: TaskStatus;
  tasks: CSMTask[];
  onMove: (taskId: string, newStatus: TaskStatus) => void;
  count: number;
}

function KanbanColumn({ title, status, tasks, onMove, count }: KanbanColumnProps) {
  const [isOver, setIsOver] = useState(false);

  const columnColors: Record<TaskStatus, string> = {
    todo: "bg-slate-100 dark:bg-slate-900",
    "in-progress": "bg-muted/40",
    overdue: "bg-amber-500/5",
    done: "bg-emerald-500/5",
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setIsOver(true);
      }}
      onDragLeave={() => setIsOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsOver(false);
        try {
          const data = JSON.parse(e.dataTransfer.getData("text/plain"));
          if (data && data.id && data.status !== status) {
            onMove(data.id, status);
          }
        } catch {}
      }}
      className={cn(
        "flex flex-col rounded-lg p-3 min-w-[280px] flex-1 transition-colors",
        columnColors[status],
        isOver && "ring-2 ring-primary ring-inset"
      )}
    >
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-sm font-semibold uppercase tracking-wide">{title}</h4>
        <Badge variant="secondary" className="text-xs">
          {count}
        </Badge>
      </div>

      <div className="space-y-2 flex-1 overflow-y-auto min-h-[200px]">
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} onMove={onMove} />
        ))}
      </div>
    </div>
  );
}

interface KanbanBoardProps {
  tasks: CSMTask[];
  onTaskMove: (taskId: string, newStatus: TaskStatus) => void;
}

export function KanbanBoard({ tasks, onTaskMove }: KanbanBoardProps) {
  const columns: { title: string; status: TaskStatus }[] = [
    { title: "To Do", status: "todo" },
    { title: "In Progress", status: "in-progress" },
    { title: "Overdue", status: "overdue" },
    { title: "Done", status: "done" },
  ];

  return (
    <div className="flex gap-4 overflow-x-auto pb-4">
      {columns.map((col) => {
        const colTasks = tasks.filter((t) => t.status === col.status);
        return (
          <KanbanColumn
            key={col.status}
            title={col.title}
            status={col.status}
            tasks={colTasks}
            count={colTasks.length}
            onMove={onTaskMove}
          />
        );
      })}
    </div>
  );
}
