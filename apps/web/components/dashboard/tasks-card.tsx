import { CheckSquare, Plus } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Skeleton } from "@/components/ui/skeleton"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { Task } from "@/lib/types/workspace"

interface TasksCardProps {
  tasks: Task[] | null | undefined
  isLoading?: boolean
}

function formatDate(dateStr: string | null | undefined) {
  if (!dateStr) return ""
  const date = new Date(dateStr)
  const today = new Date()
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)

  if (date.toDateString() === today.toDateString()) return "Today"
  if (date.toDateString() === tomorrow.toDateString()) return "Tomorrow"
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
}

export function TasksCard({ tasks, isLoading }: TasksCardProps) {
  const displayTasks = tasks ?? []
  const pendingCount = displayTasks.filter((t) => t.status !== "completed").length

  return (
    <Card className="bg-card">
      <CardHeader className="pb-3 flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-base flex items-center gap-2">
            <CheckSquare className="h-4 w-4 text-primary" />
            Tasks
          </CardTitle>
          <CardDescription>{pendingCount} pending</CardDescription>
        </div>
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <Plus className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent className="space-y-2">
        {isLoading
          ? Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)
          : displayTasks.length === 0
          ? <p className="text-sm text-muted-foreground">No tasks</p>
          : displayTasks.slice(0, 5).map((task) => (
              <div
                key={task.id}
                className={cn(
                  "flex items-start gap-3 p-3 rounded-lg transition-colors",
                  task.status === "completed" ? "bg-muted/30" : "bg-muted/50 hover:bg-muted"
                )}
              >
                <Checkbox
                  checked={task.status === "completed"}
                  className="mt-0.5"
                  disabled
                />
                <div className="flex-1 min-w-0">
                  <p
                    className={cn(
                      "text-sm font-medium",
                      task.status === "completed" && "line-through text-muted-foreground"
                    )}
                  >
                    {task.title}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge
                      variant="secondary"
                      className={cn(
                        "text-xs",
                        task.priority === "high" && "bg-rose-500/10 text-rose-500",
                        task.priority === "medium" && "bg-amber-500/10 text-amber-500",
                        task.priority === "low" && "bg-emerald-500/10 text-emerald-500"
                      )}
                    >
                      {task.priority}
                    </Badge>
                    <span className="text-xs text-muted-foreground">{formatDate(task.due_date)}</span>
                  </div>
                </div>
              </div>
            ))}
      </CardContent>
    </Card>
  )
}
