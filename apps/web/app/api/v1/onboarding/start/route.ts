/**
 * POST /api/v1/onboarding/start
 * 
 * Initiates onboarding wizard.
 * Called after OAuth callback to check if user is new and start wizard.
 * 
 * Input: { userId, email, name, tenantId }
 * Output: { isNewUser, wizardConfig, redirectTo }
 */

import { NextRequest, NextResponse } from "next/server"
import { session } from "@descope/nextjs-sdk/server"

interface StartOnboardingRequest {
  email: string
  name: string
}

interface StartOnboardingResponse {
  isNewUser: boolean
  wizardConfig?: any
  redirectTo?: string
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

    const body: StartOnboardingRequest = await req.json()

    // TODO: Call gateway onboarding service
    // For now, return stub response
    const response: StartOnboardingResponse = {
      isNewUser: true,
      wizardConfig: {
        step: 1,
        roles: [],
        connectors: [],
      },
      redirectTo: "/onboarding?step=1",
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error("[api/onboarding/start] Error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
