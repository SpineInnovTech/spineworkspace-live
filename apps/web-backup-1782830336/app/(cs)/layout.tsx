import type React from "react"
import { getSession } from "@/lib/clerk-auth"
import { GatewayProvider } from "@/components/gateway-provider"
import { CSShell } from "@/components/shells/cs-shell"

export default async function CSLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession()
  const userName = session?.user?.name || "CS User"
  const userEmail = session?.user?.email || "cs@integratewise.online"

  return (
    <GatewayProvider>
      <CSShell user={{ name: userName, email: userEmail }}>
        {children}
      </CSShell>
    </GatewayProvider>
  )
}
