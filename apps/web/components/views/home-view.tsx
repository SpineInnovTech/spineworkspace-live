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
    <div className="p-6 space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {dashboard?.fetched_at ? `Updated ${new Date(dashboard.fetched_at).toLocaleTimeString()}` : "Loading..."}
        </p>
      </div>

      {/* Top Row: Health Score + AI Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <HealthCard score={healthScore} isLoading={isLoading} error={error} />
        <InsightsCard insights={insights} isLoading={isLoading} error={error} />
      </div>

      {/* KPI Cards */}
      <KPICards metrics={metrics} taskCount={tasks.length} healthScore={healthScore} />

      {/* Three-column layout: Tasks, Calendar, Email */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <TasksCard tasks={tasks} isLoading={isLoading} />
        {/* Calendar and Email placeholders - will be added as presentation components */}
      </div>

      {/* Recent Activity */}
      <ActivityCard activity={activity} isLoading={isLoading} />
    </div>
  )
}
