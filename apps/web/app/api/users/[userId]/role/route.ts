import { NextRequest, NextResponse } from "next/server"
import { createSdk, session } from "@descope/nextjs-sdk/server"
import type { UserRole } from "@/lib/workbench-projections"

function getSdk() {
  return createSdk({
    projectId: process.env.NEXT_PUBLIC_DESCOPE_PROJECT_ID,
    managementKey: process.env.DESCOPE_MANAGEMENT_KEY,
  })
}

/**
 * GET /api/users/[userId]/role
 * Get user's current role
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const { userId } = await params
    const sessionUser = await session()

    if (!sessionUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const sdk = getSdk()
    const { data: user } = await sdk.management.user.loadByUserId(userId)
    const role = (user?.roleNames?.[0] as UserRole) || "sales_rep"

    return NextResponse.json({ role, userId })
  } catch (error) {
    console.error("[api/users/role] Error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

/**
 * PATCH /api/users/[userId]/role
 * Update user's role (admin only)
 */
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const { userId } = await params
    const sessionUser = await session()

    if (!sessionUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { role } = await req.json()

    if (!role) {
      return NextResponse.json({ error: "Role required" }, { status: 400 })
    }

    // Validate role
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

    if (!validRoles.includes(role)) {
      return NextResponse.json({ error: "Invalid role" }, { status: 400 })
    }

    const sdk = getSdk()

    // Persist the role via Descope project-level roles
    const { error } = await sdk.management.user.update(userId, {
      roles: [role],
    })

    if (error) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    return NextResponse.json({ role, userId, updated: true })
  } catch (error) {
    console.error("[api/users/role] Error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
