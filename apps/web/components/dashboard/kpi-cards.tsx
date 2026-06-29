import { TrendingUp } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import type { WorkspaceMetrics } from "@/lib/types/workspace"

interface KPICardsProps {
  metrics: WorkspaceMetrics | null | undefined
  taskCount: number
  healthScore: number
}

export function KPICards({ metrics, taskCount, healthScore }: KPICardsProps) {
  const kpiCards = [
    {
      title: "Total Revenue",
      value: metrics?.total_revenue ? `₹${(metrics.total_revenue / 100000).toFixed(1)}L` : "—",
      icon: TrendingUp,
    },
    {
      title: "Active Clients",
      value: metrics?.active_customers?.toString() || "—",
      icon: TrendingUp,
    },
    {
      title: "Pending Tasks",
      value: taskCount.toString(),
      icon: TrendingUp,
    },
    {
      title: "Health Score",
      value: `${healthScore}%`,
      icon: TrendingUp,
    },
  ]

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {kpiCards.map((kpi) => (
        <Card key={kpi.title} className="bg-secondary border-2 border-primary/30 text-secondary-foreground">
          <CardContent className="p-5">
            <p className="text-sm text-secondary-foreground/70 mb-1">{kpi.title}</p>
            <p className="text-3xl font-bold">{kpi.value}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
