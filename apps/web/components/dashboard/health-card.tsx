import { CheckCircle, AlertTriangle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface HealthCardProps {
  score: number | null | undefined;
  isLoading?: boolean;
  error?: string | null;
}

export function HealthCard({ score, isLoading, error }: HealthCardProps) {
  if (isLoading) {
    return (
      <Card className="border border-border/50 bg-card">
        <CardContent className="p-6 flex items-center gap-6">
          <Skeleton className="w-1 h-20 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-10 w-32" />
          </div>
          <Skeleton className="h-16 w-16 rounded-full" />
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="border border-destructive/20 bg-destructive/5">
        <CardContent className="p-6 flex items-center gap-4">
          <AlertTriangle className="h-8 w-8 text-destructive flex-shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-medium text-foreground">Error Loading</p>
            <p className="text-xs text-muted-foreground">{error}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const healthScore = score ?? 0;
  const isHealthy = healthScore >= 70;
  const healthStatus =
    healthScore >= 80 ? "Excellent" : healthScore >= 60 ? "Good" : "Needs Attention";
  const healthColor =
    healthScore >= 80
      ? "text-health-excellent"
      : healthScore >= 60
        ? "text-health-good"
        : "text-health-fair";

  return (
    <Card className="relative overflow-hidden border border-border/50 bg-gradient-to-br from-card to-card/95">
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16" />

      <CardContent className="p-6 relative z-10">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
              Workspace Health
            </p>
            <div className="flex items-baseline gap-2">
              <p className={cn("text-4xl font-bold tracking-tight", healthColor)}>{healthScore}</p>
              <p className="text-sm text-muted-foreground">/100</p>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Status: <span className={cn("font-semibold", healthColor)}>{healthStatus}</span>
            </p>
          </div>

          <div
            className={cn(
              "h-20 w-20 rounded-full border-4 flex items-center justify-center",
              isHealthy
                ? "border-health-excellent bg-health-excellent/5"
                : "border-health-fair bg-health-fair/5"
            )}
          >
            {isHealthy ? (
              <CheckCircle className="h-10 w-10 text-health-excellent" />
            ) : (
              <AlertTriangle className="h-10 w-10 text-health-fair" />
            )}
          </div>
        </div>

        {/* Progress bar */}
        <div className="mt-4 h-2 bg-muted rounded-full overflow-hidden">
          <div
            className={cn(
              "h-full rounded-full transition-all duration-500",
              healthScore >= 80
                ? "bg-health-excellent"
                : healthScore >= 60
                  ? "bg-health-good"
                  : "bg-health-fair"
            )}
            style={{ width: `${healthScore}%` }}
          />
        </div>
      </CardContent>
    </Card>
  );
}
