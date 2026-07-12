import type React from "react"
import { getSession } from "@/lib/clerk-auth"
import { GatewayProvider } from "@/components/gateway-provider"
import { WorkspaceShell } from "@/components/shells/workspace-shell"

export default async function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession()
  const userName = session?.user?.name || "User"
  const userEmail = session?.user?.email || "user@integratewise.online"

  return (
    <GatewayProvider>
      <WorkspaceShell user={{ name: userName, email: userEmail }}>
        {children}
      </WorkspaceShell>
    </GatewayProvider>
  )
}
