"use client"

import { useCallback } from "react"
import { useRouter } from "next/navigation"
import { useL1Projection } from "@/lib/l1-l2-context"
import { getActionRoute, getActionNavigationUrl } from "@/lib/l1-domain-wiring"
import type { QuickActionProjection } from "@integratewise/types"

/**
 * Hook for handling L1 quick action routing
 * Automatically routes to the correct domain view based on the action
 */
export function useL1ActionRouting() {
  const router = useRouter()
  const { projection } = useL1Projection()

  const handleActionClick = useCallback(
    async (action: QuickActionProjection) => {
      console.log("[v0] Action clicked:", action.id, action.action)

      try {
        // Get route for this action
        const route = getActionRoute(action.action)

        if (!route) {
          console.warn("[v0] No route found for action:", action.action)
          return
        }

        // Build navigation URL
        const url = getActionNavigationUrl(action)
        console.log("[v0] Navigating to:", url)

        // Navigate
        router.push(url)
      } catch (error) {
        console.error("[v0] Action routing error:", error)
      }
    },
    [router]
  )

  return {
    handleActionClick,
    projection,
  }
}
