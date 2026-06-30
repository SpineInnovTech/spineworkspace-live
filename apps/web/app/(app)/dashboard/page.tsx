import { getSession } from "@/lib/clerk-auth"
import { redirect } from "next/navigation"
import { RoleAwareDashboardWrapper } from "@/components/views/role-aware-dashboard-wrapper"

export const dynamic = "force-dynamic"

export const metadata = {
  title: "Dashboard | IntegrateWise OS",
  description: "Role-aware unified workspace dashboard with L1 projection",
}

export default async function DashboardPage() {
  const session = await getSession()

  if (!session) {
    redirect("/auth/login")
  }

  // Get user's role from session (or default to "sales_rep" for demo)
  const userRole = session.user?.role || "sales_rep"

  return <RoleAwareDashboardWrapper userRole={userRole} />
}
