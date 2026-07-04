import { CheckSquare, Plus } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Task } from "@/lib/types/workspace";

interface TasksCardProps {
  tasks: Task[] | null | undefined;
  isLoading?: boolean;
}

function formatDate(dateStr: string | null | undefined) {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  if (date.toDateString() === today.toDateString()) return "Today";
  if (date.toDateString() === tomorrow.toDateString()) return "Tomorrow";
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function TasksCard({ tasks, isLoading }: TasksCardProps) {
  const displayTasks = tasks ?? [];
  const pendingCount = displayTasks.filter((t) => t.status !== "completed").length;

  return (
    <Card className="relative overflow-hidden border border-border/50 bg-card h-full">
      <div className="absolute top-0 right-0 w-28 h-28 bg-primary/5 rounded-full -mr-14 -mt-14" />

      <CardHeader className="pb-3 flex flex-row items-start justify-between relative z-10">
        <div>
          <CardTitle className="text-sm font-bold uppercase tracking-wide flex items-center gap-2">
            <CheckSquare className="h-4 w-4 text-primary" />
            Tasks
          </CardTitle>
          <CardDescription className="text-xs mt-1">
            <span className="font-semibold text-primary">{pendingCount}</span> pending
          </CardDescription>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 hover:bg-primary/10 transition-colors"
        >
          <Plus className="h-4 w-4 text-primary" />
        </Button>
      </CardHeader>
      <CardContent className="space-y-2 relative z-10">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full rounded" />
          ))
        ) : displayTasks.length === 0 ? (
          <p className="text-xs text-muted-foreground italic">No tasks</p>
        ) : (
          displayTasks.slice(0, 5).map((task) => (
            <div
              key={task.id}
              className={cn(
                "flex items-start gap-3 p-3 rounded-lg transition-all border border-transparent group",
                task.status === "completed"
                  ? "bg-success/5 opacity-60"
                  : "bg-muted/50 hover:bg-muted/80 border-muted hover:border-primary/20"
              )}
            >
              <Checkbox
                checked={task.status === "completed"}
                className="mt-0.5"
                disabled
                aria-label={`Task: ${task.title}`}
              />
              <div className="flex-1 min-w-0">
                <p
                  className={cn(
                    "text-xs font-medium leading-snug",
                    task.status === "completed" && "line-through text-muted-foreground"
                  )}
                >
                  {task.title}
                </p>
                <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                  <Badge
                    variant="secondary"
                    className={cn(
                      "text-xs px-1.5 py-0.5",
                      task.priority === "high" &&
                        "bg-destructive/10 text-destructive border border-destructive/20",
                      task.priority === "medium" &&
                        "bg-warning/10 text-warning border border-warning/20",
                      task.priority === "low" &&
                        "bg-success/10 text-success border border-success/20"
                    )}
                  >
                    {task.priority || "normal"}
                  </Badge>
                  <span className="text-xs text-muted-foreground">{formatDate(task.due_date)}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
