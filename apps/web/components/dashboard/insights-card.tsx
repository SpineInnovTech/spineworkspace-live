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
    <Card className="relative overflow-hidden border border-border/50 bg-card hover:shadow-md transition-shadow">
      <div className="absolute top-0 right-0 w-24 h-24 bg-accent/5 rounded-full -mr-12 -mt-12" />
      
      <CardHeader className="pb-3 relative z-10">
        <CardTitle className="text-sm font-bold uppercase tracking-wide text-foreground">
          AI Insights
        </CardTitle>
      </CardHeader>
      <CardContent className="relative z-10">
        {displayInsights.length === 0 ? (
          <p className="text-xs text-muted-foreground italic">No insights available yet</p>
        ) : (
          <ul className="space-y-3">
            {displayInsights.slice(0, 4).map((insight) => (
              <li key={insight.id} className="flex items-start gap-3 group">
                <div
                  className={cn(
                    "h-2 w-2 rounded-full mt-1.5 flex-shrink-0 transition-all group-hover:scale-125",
                    insight.type === "risk" && "bg-destructive",
                    insight.type === "trend" && "bg-primary",
                    insight.type === "opportunity" && "bg-success",
                    insight.type === "metric" && "bg-accent"
                  )}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-foreground leading-relaxed">
                    {insight.title}
                  </p>
                  {insight.description && (
                    <p className="text-xs text-muted-foreground mt-1">
                      {insight.description}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
