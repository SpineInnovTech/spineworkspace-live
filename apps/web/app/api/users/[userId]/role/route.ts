import { NextRequest, NextResponse } from "next/server"
import { stackServerApp } from "@/stack/server"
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
    const sessionUser = await stackServerApp.getUser()

    if (!sessionUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = await stackServerApp.getUser(params.userId)
    const role =
      ((user?.serverMetadata?.role ??
        user?.clientReadOnlyMetadata?.role) as UserRole) || "sales_rep"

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
    const sessionUser = await stackServerApp.getUser()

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

    const user = await stackServerApp.getUser(params.userId)

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // Persist the role in Stack server metadata
    await user.update({
      serverMetadata: {
        ...(user.serverMetadata ?? {}),
        role,
      },
    })

    return NextResponse.json({ role, userId: params.userId, updated: true })
  } catch (error) {
    console.error("[api/users/role] Error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
