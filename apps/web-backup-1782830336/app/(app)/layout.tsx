import type React from "react"
import { getSession } from "@/lib/clerk-auth"
import { AppShell } from "@/components/app-shell"
import { GatewayProvider } from "@/components/gateway-provider"

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getSession()
  const _userEmail = session?.user?.email || "demo@integratewise.online"
  const _userName = session?.user?.name || "Demo User"

  return (
    <GatewayProvider>
      <AppShell>
        {children}
      </AppShell>
    </GatewayProvider>
  )
}
