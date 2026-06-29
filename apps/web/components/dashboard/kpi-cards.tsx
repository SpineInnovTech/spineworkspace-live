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
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 w-full">
      {kpiCards.map((kpi) => {
        const IconComponent = kpi.icon;
        return (
          <Card 
            key={kpi.title} 
            className="relative overflow-hidden border border-border/50 bg-card hover:shadow-md transition-all duration-200 group"
          >
            {/* Gradient accent */}
            <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full -mr-12 -mt-12 group-hover:bg-primary/10 transition-colors" />
            
            <CardContent className="p-4 relative z-10">
              <div className="flex items-start justify-between mb-3">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  {kpi.title}
                </p>
                <div className="p-2 bg-primary/10 rounded-md group-hover:bg-primary/15 transition-colors">
                  <IconComponent className="h-3.5 w-3.5 text-primary" />
                </div>
              </div>
              
              <p className="text-2xl font-bold tracking-tight text-foreground">
                {kpi.value}
              </p>
              
              <p className="text-xs text-success/80 font-medium mt-2 inline-flex items-center gap-1">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-success/60" />
                On track
              </p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  )
}
