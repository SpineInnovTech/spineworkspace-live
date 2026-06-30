import type React from "react"
import { getSession } from "@/lib/clerk-auth"
import { GatewayProvider } from "@/components/gateway-provider"
import { BusinessShell } from "@/components/shells/business-shell"

export default async function BusinessLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession()
  const userName = session?.user?.name || "Business User"
  const userEmail = session?.user?.email || "business@integratewise.online"

  return (
    <GatewayProvider>
      <BusinessShell user={{ name: userName, email: userEmail }}>
        {children}
      </BusinessShell>
    </GatewayProvider>
  )
}
