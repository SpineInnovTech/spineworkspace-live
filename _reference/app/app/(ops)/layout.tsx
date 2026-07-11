import type React from "react"
import { getSession } from "@/lib/clerk-auth"
import { GatewayProvider } from "@/components/gateway-provider"
import { OpsShell } from "@/components/shells/ops-shell"

export default async function OpsLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession()
  const userName = session?.user?.name || "User"
  const userEmail = session?.user?.email || "user@integratewise.online"

  return (
    <GatewayProvider>
      <OpsShell user={{ name: userName, email: userEmail }}>
        {children}
      </OpsShell>
    </GatewayProvider>
  )
}
