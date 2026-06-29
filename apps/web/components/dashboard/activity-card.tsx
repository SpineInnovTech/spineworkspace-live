import {
  Clock,
  CheckSquare,
  Mail,
  FileText,
  Calendar,
  HardDrive,
  MoreHorizontal,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { Activity } from "@/lib/types/workspace";

interface ActivityCardProps {
  activity: Activity[] | null | undefined;
  isLoading?: boolean;
}

function formatRelativeTime(dateStr: string) {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 60) return `${diffMins} min ago`;
  if (diffHours < 24) return `${diffHours} hours ago`;
  if (diffDays === 1) return "Yesterday";
  return `${diffDays} days ago`;
}

const entityIcons = {
  task: CheckSquare,
  email: Mail,
  document: FileText,
  event: Calendar,
  file: HardDrive,
};

const entityColors = {
  task: "bg-emerald-500/10 text-emerald-500",
  email: "bg-blue-500/10 text-blue-500",
  document: "bg-amber-500/10 text-amber-500",
  event: "bg-primary/10 text-primary",
  file: "bg-violet-500/10 text-violet-500",
};

export function ActivityCard({ activity, isLoading }: ActivityCardProps) {
  const displayActivity = activity ?? [];

  return (
    <Card className="relative overflow-hidden border border-border/50 bg-card h-full">
      <div className="absolute top-0 right-0 w-32 h-32 bg-accent/5 rounded-full -mr-16 -mt-16" />

      <CardHeader className="pb-3 flex flex-row items-start justify-between relative z-10">
        <div>
          <CardTitle className="text-sm font-bold uppercase tracking-wide flex items-center gap-2">
            <Clock className="h-4 w-4 text-primary" />
            Recent Activity
          </CardTitle>
          <CardDescription className="text-xs text-muted-foreground">
            Latest actions across the system
          </CardDescription>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 hover:bg-primary/10 transition-colors"
        >
          <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
        </Button>
      </CardHeader>
      <CardContent className="space-y-3 relative z-10">
        {isLoading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full rounded" />
          ))
        ) : displayActivity.length === 0 ? (
          <p className="text-xs text-muted-foreground italic">No recent activity</p>
        ) : (
          displayActivity.slice(0, 6).map((item) => {
            const EntityIcon = entityIcons[item.entity_type as keyof typeof entityIcons];
            const colorClass = entityColors[item.entity_type as keyof typeof entityColors];

            return (
              <div
                key={item.id}
                className="flex items-start gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors group"
              >
                <div
                  className={cn(
                    "h-9 w-9 rounded-lg flex items-center justify-center flex-shrink-0 transition-all group-hover:scale-110",
                    colorClass
                  )}
                >
                  <EntityIcon className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-foreground leading-snug">
                    {item.action} <span className="font-semibold">{item.entity_name}</span>
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-muted-foreground capitalize">
                      {item.entity_type}
                    </span>
                    <span className="text-xs text-muted-foreground/60">•</span>
                    <span className="text-xs text-muted-foreground">
                      {formatRelativeTime(item.timestamp)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}
