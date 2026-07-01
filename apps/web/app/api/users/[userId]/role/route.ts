import { auth } from "@clerk/nextjs/server"
import { clerkClient } from "@clerk/nextjs/server"
import { NextRequest, NextResponse } from "next/server"
import type { UserRole } from "@/lib/workbench-projections"

/**
 * GET /api/users/[userId]/role
 * Get user's current role
 */
export async function GET(
  req: NextRequest,
  { params }: { params: { userId: string } }
) {
  try {
    const { userId: sessionUserId } = await auth()

    if (!sessionUserId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = await clerkClient.users.getUser(params.userId)
    const role = (user.publicMetadata?.role as UserRole) || "sales_rep"

    return NextResponse.json({ role, userId: params.userId })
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
  { params }: { params: { userId: string } }
) {
  try {
    const { userId: sessionUserId } = await auth()

    if (!sessionUserId) {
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

    // Update user's public metadata
    await clerkClient.users.updateUser(params.userId, {
      publicMetadata: {
        role,
      },
    })

    return NextResponse.json({ role, userId: params.userId, updated: true })
  } catch (error) {
    console.error("[api/users/role] Error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
