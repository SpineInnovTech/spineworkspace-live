import { AlertTriangle } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import type { Insight } from "@/lib/types/workspace"

interface InsightsCardProps {
  insights: Insight[] | null | undefined
  isLoading?: boolean
  error?: string | null
}

export function InsightsCard({ insights, isLoading, error }: InsightsCardProps) {
  if (isLoading) {
    return (
      <Card className="bg-card">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold">AI Insights</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-4 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className="bg-card">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold">AI Insights</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-xs text-destructive/80 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4" />
            {error}
          </div>
        </CardContent>
      </Card>
    )
  }

  const displayInsights = insights ?? []

  return (
    <Card className="bg-card">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold">AI Insights</CardTitle>
      </CardHeader>
      <CardContent>
        {displayInsights.length === 0 ? (
          <p className="text-sm text-muted-foreground">No insights available</p>
        ) : (
          <ul className="space-y-2">
            {displayInsights.slice(0, 3).map((insight) => (
              <li key={insight.id} className="flex items-start gap-2 text-sm">
                <span
                  className={cn(
                    "h-1.5 w-1.5 rounded-full mt-1 flex-shrink-0",
                    insight.type === "risk" && "bg-destructive",
                    insight.type === "trend" && "bg-foreground",
                    insight.type === "opportunity" && "bg-emerald-500",
                    insight.type === "metric" && "bg-primary"
                  )}
                />
                <span className="text-muted-foreground">{insight.title}</span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
