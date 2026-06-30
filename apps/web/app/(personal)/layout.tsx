import type React from "react"
import { getSession } from "@/lib/clerk-auth"
import { GatewayProvider } from "@/components/gateway-provider"
import { PersonalShell } from "@/components/shells/personal-shell"

export default async function PersonalLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession()
  const userName = session?.user?.name || "User"
  const userEmail = session?.user?.email || "user@integratewise.online"

  return (
    <GatewayProvider>
      <PersonalShell user={{ name: userName, email: userEmail }}>
        {children}
      </PersonalShell>
    </GatewayProvider>
  )
}
