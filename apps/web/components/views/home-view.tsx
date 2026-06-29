"use client"

import { useState, useEffect } from "react"
import { getGateway } from "@/lib"
import type { WorkspaceDashboard } from "@/lib/types/workspace"
import { HealthCard, InsightsCard, TasksCard, KPICards, ActivityCard } from "@/components/dashboard"

/**
 * HomeView - Continuity Bridge Constitution
 * 
 * Core Principles:
 * 1. Single backend request: sdk.workspace.dashboard()
 * 2. All children are presentation components (receive props, never fetch)
 * 3. No business logic in components
 * 4. All state comes from Gateway SDK
 */
export function HomeView() {
  const [dashboard, setDashboard] = useState<WorkspaceDashboard | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Load dashboard via Gateway SDK (ONE REQUEST)
  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setIsLoading(true)
        setError(null)
        const gateway = getGateway()
        const data = await gateway.workspace.dashboard()
        setDashboard(data)
        console.log("[v0] Dashboard loaded:", data)
      } catch (err) {
        console.log("[v0] Failed to load dashboard:", err)
        setError(err instanceof Error ? err.message : "Failed to load dashboard")
      } finally {
        setIsLoading(false)
      }
    }

    loadDashboard()
  }, [])

  // Safely extract data from dashboard
  const healthScore = dashboard?.health_score ?? 0
  const metrics = dashboard?.metrics
  const tasks = dashboard?.tasks ?? []
  const insights = dashboard?.insights ?? []
  const activity = dashboard?.activity ?? []

  return (
    <main className="flex-1 overflow-auto bg-gradient-to-b from-background to-background/95">
      <div className="p-8 max-w-7xl mx-auto space-y-8">
        {/* Page Header */}
        <div className="flex items-end justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              Workspace Dashboard
            </h1>
            <p className="text-sm text-muted-foreground mt-2">
              {isLoading ? "Loading your workspace..." : dashboard?.fetched_at ? `Last updated ${new Date(dashboard.fetched_at).toLocaleTimeString()}` : ""}
            </p>
          </div>
          {error && (
            <div className="px-4 py-2 bg-destructive/10 border border-destructive/20 rounded-lg">
              <p className="text-xs font-medium text-destructive">{error}</p>
            </div>
          )}
        </div>

        {/* KPI Cards - Always show first */}
        <section className="space-y-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Key Metrics</p>
          <KPICards metrics={metrics} taskCount={tasks.length} healthScore={healthScore} />
        </section>

        {/* Health + Insights - Side by side */}
        <section className="space-y-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Workspace Health</p>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <HealthCard score={healthScore} isLoading={isLoading} error={error} />
            <InsightsCard insights={insights} isLoading={isLoading} error={error} />
          </div>
        </section>

        {/* Tasks + Activity */}
        <section className="space-y-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Engagement</p>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1">
              <TasksCard tasks={tasks} isLoading={isLoading} />
            </div>
            <div className="lg:col-span-2">
              <ActivityCard activity={activity} isLoading={isLoading} />
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}
