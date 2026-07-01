"use client"

import React, { useState, useEffect, useCallback } from "react"
import { L1Context } from "@/lib/l1-l2-context"
import { generateProjectionForRole, getRoleDomainMapping } from "@/lib/workbench-projections"
import type { L1Projection, WorkbenchContext } from "@integratewise/types"
import type { UserRole } from "@/lib/workbench-projections"

interface L1ProviderProps {
  children: React.ReactNode
  user_role: UserRole
}

export function L1Provider({ children, user_role }: L1ProviderProps) {
  const [projection, setProjection] = useState<L1Projection | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Generate projection based on role
  const generateProjection = useCallback(() => {
    try {
      setLoading(true)
      setError(null)
      const generatedProjection = generateProjectionForRole(user_role)
      setProjection(generatedProjection)
      console.log("[v0] Generated L1 projection for role:", user_role, generatedProjection)
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to generate projection"
      setError(message)
      console.error("[v0] L1 projection error:", message)
    } finally {
      setLoading(false)
    }
  }, [user_role])

  // Generate projection on mount or role change
  useEffect(() => {
    generateProjection()
  }, [generateProjection])

  // Create workbench context
  const workbench_context: WorkbenchContext = {
    workbench: projection?.workbench || "operations",
    user_id: "current_user",
    org_id: "current_org",
    active_filters: {},
    time_range: {
      start: new Date(new Date().setDate(new Date().getDate() - 30)),
      end: new Date(),
      label: "month",
    },
    preferences: {
      theme: "light",
      metrics_visible: projection?.metrics.map((m) => m.id) || [],
      layout_preference: projection?.layout || "dashboard",
      default_filters: {},
    },
  }

  // Get domain routing from role
  const domainMapping = getRoleDomainMapping(user_role)

  const contextValue = {
    projection,
    workbench_context,
    loading,
    error,
    refresh: generateProjection,
    // Domain routing
    domain: domainMapping.domain,
    defaultView: domainMapping.defaultView,
    suggestedConnectors: domainMapping.connectors,
  }

  return <L1Context.Provider value={contextValue}>{children}</L1Context.Provider>
}
