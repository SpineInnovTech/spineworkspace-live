import { getSession } from "@/lib/clerk-auth"
import { redirect } from "next/navigation"
import { HomeView } from "@/components/views/home-view"

export const dynamic = "force-dynamic"

export const metadata = {
  title: "Dashboard | IntegrateWise OS",
  description: "Unified workspace dashboard",
}

export default async function DashboardPage() {
  const session = await getSession()

  if (!session) {
    redirect("/auth/login")
  }

  return <HomeView />
}
