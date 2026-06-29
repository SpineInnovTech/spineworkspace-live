import { CheckCircle, AlertTriangle } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

interface HealthCardProps {
  score: number | null | undefined
  isLoading?: boolean
  error?: string | null
}

export function HealthCard({ score, isLoading, error }: HealthCardProps) {
  if (isLoading) {
    return (
      <Card className="bg-secondary text-secondary-foreground">
        <CardContent className="p-6 flex items-center gap-6">
          <Skeleton className="w-1 h-16 rounded-full" />
          <div className="flex-1">
            <Skeleton className="h-4 w-20 mb-2" />
            <Skeleton className="h-12 w-24" />
          </div>
          <Skeleton className="h-12 w-12 rounded-full" />
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className="bg-secondary text-secondary-foreground">
        <CardContent className="p-6 flex items-center gap-6">
          <AlertTriangle className="h-8 w-8 text-destructive flex-shrink-0" />
          <div className="flex-1">
            <p className="text-sm text-secondary-foreground/70">Error Loading</p>
            <p className="text-xs text-destructive/80">{error}</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  const healthScore = score ?? 0
  const isHealthy = healthScore >= 70

  return (
    <Card className="bg-secondary text-secondary-foreground">
      <CardContent className="p-6 flex items-center gap-6">
        <div className="flex items-center gap-3">
          <div className="w-1 h-16 bg-primary rounded-full" />
          <div>
            <p className="text-sm text-secondary-foreground/70">Health Score</p>
            <p className="text-5xl font-bold">{healthScore}/100</p>
          </div>
        </div>
        <div
          className={cn(
            "h-12 w-12 rounded-full border-4 flex items-center justify-center ml-auto",
            isHealthy ? "border-primary" : "border-amber-500"
          )}
        >
          {isHealthy ? (
            <CheckCircle className="h-6 w-6 text-primary" />
          ) : (
            <AlertTriangle className="h-6 w-6 text-amber-500" />
          )}
        </div>
      </CardContent>
    </Card>
  )
}
