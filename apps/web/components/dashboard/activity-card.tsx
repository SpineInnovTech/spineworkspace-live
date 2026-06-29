import { Clock, CheckSquare, Mail, FileText, Calendar, HardDrive, MoreHorizontal } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import type { Activity } from "@/lib/types/workspace"

interface ActivityCardProps {
  activity: Activity[] | null | undefined
  isLoading?: boolean
}

function formatRelativeTime(dateStr: string) {
  const date = new Date(dateStr)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 60) return `${diffMins} min ago`
  if (diffHours < 24) return `${diffHours} hours ago`
  if (diffDays === 1) return "Yesterday"
  return `${diffDays} days ago`
}

const entityIcons = {
  task: CheckSquare,
  email: Mail,
  document: FileText,
  event: Calendar,
  file: HardDrive,
}

const entityColors = {
  task: "bg-emerald-500/10 text-emerald-500",
  email: "bg-blue-500/10 text-blue-500",
  document: "bg-amber-500/10 text-amber-500",
  event: "bg-primary/10 text-primary",
  file: "bg-violet-500/10 text-violet-500",
}

export function ActivityCard({ activity, isLoading }: ActivityCardProps) {
  const displayActivity = activity ?? []

  return (
    <Card className="bg-card">
      <CardHeader className="pb-3 flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-base flex items-center gap-2">
            <Clock className="h-4 w-4 text-primary" />
            Recent Activity
          </CardTitle>
          <CardDescription>Your latest actions across the system</CardDescription>
        </div>
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent className="space-y-3">
        {isLoading
          ? Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)
          : displayActivity.length === 0
          ? <p className="text-sm text-muted-foreground">No recent activity</p>
          : displayActivity.map((item) => {
              const EntityIcon = entityIcons[item.entity_type as keyof typeof entityIcons]
              const colorClass = entityColors[item.entity_type as keyof typeof entityColors]

              return (
                <div key={item.id} className="flex items-start gap-3">
                  <div className={cn("h-8 w-8 rounded-full flex items-center justify-center", colorClass)}>
                    <EntityIcon className="h-4 w-4" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-card-foreground">
                      {item.action} {item.entity_name}
                    </p>
                    <p className="text-xs text-muted-foreground">{item.entity_type}</p>
                  </div>
                  <span className="text-xs text-muted-foreground">{formatRelativeTime(item.timestamp)}</span>
                </div>
              )
            })}
      </CardContent>
    </Card>
  )
}
