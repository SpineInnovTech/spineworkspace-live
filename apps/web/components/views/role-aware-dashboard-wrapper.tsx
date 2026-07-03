"use client"

import React from "react"
import { L1Provider } from "@/components/providers/l1-provider"
import { RoleAwareDashboard } from "@/components/views/role-aware-dashboard"
import type { UserRole } from "@/lib/workbench-projections"

interface RoleAwareDashboardWrapperProps {
  userRole: string
}

/**
 * Wrapper component that provides L1 context to RoleAwareDashboard
 * This allows the dashboard to access role-specific L1 projections
 */
export function RoleAwareDashboardWrapper({ userRole }: RoleAwareDashboardWrapperProps) {
  // Validate role, fallback to sales_rep
  const validRoles = [
    "sales_rep",
    "sales_manager",
    "cs_manager",
    "cs_specialist",
    "finance_manager",
    "finance_analyst",
    "support_lead",
    "support_agent",
    "marketing_manager",
    "marketing_analyst",
    "engineering_lead",
    "engineering_manager",
    "ops_manager",
    "ops_analyst",
    "hr_manager",
    "ceo",
  ]

  const role = validRoles.includes(userRole) ? (userRole as UserRole) : ("sales_rep" as UserRole)

  return (
    <L1Provider user_role={role}>
      <RoleAwareDashboard />
    </L1Provider>
  )
}
