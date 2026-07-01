/**
 * POST /api/v1/onboarding/complete
 * 
 * Completes onboarding and returns redirect to workspace.
 * 
 * Input: { userId, selectedRole, selectedConnectors }
 * Output: { success, redirectTo, mcpToken }
 */

import { NextRequest, NextResponse } from "next/server"
import { session } from "@descope/nextjs-sdk/server"

interface CompleteOnboardingRequest {
  selectedRole: string
  selectedConnectors: string[]
}

interface CompleteOnboardingResponse {
  success: boolean
  redirectTo?: string
  mcpToken?: string
  error?: string
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    const authInfo = await session()
    const userId = authInfo?.token.sub

    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const body: CompleteOnboardingRequest = await req.json()

    // Validate input
    if (!body.selectedRole) {
      return NextResponse.json(
        { error: "selectedRole required" },
        { status: 400 }
      )
    }

    // TODO: Call gateway onboarding service to persist selections
    // TODO: Generate MCP token (15 min expiry)
    // TODO: Update Clerk metadata with role

    // Get domain mapping for role (from existing workbench-projections)
    const roleDomainMap: Record<string, { domain: string; view: string }> = {
      sales_rep: { domain: "salesops", view: "pipeline" },
      sales_manager: { domain: "salesops", view: "team-pipeline" },
      cs_manager: { domain: "account-success", view: "health-dashboard" },
      ceo: { domain: "integratewise-apac", view: "executive" },
      // ... rest of roles
    }

    const domainMapping = roleDomainMap[body.selectedRole] || {
      domain: "personal",
      view: "dashboard",
    }

    const response: CompleteOnboardingResponse = {
      success: true,
      redirectTo: `/workspace/${domainMapping.domain}/${domainMapping.view}`,
      mcpToken: "TODO-generate-token", // Placeholder
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error("[api/onboarding/complete] Error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
