import type React from "react"
import { getSession } from "@/lib/clerk-auth"
import { GatewayProvider } from "@/components/gateway-provider"
import { ChatShell } from "@/components/shells/chat-shell"

export default async function ChatLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession()
  const userName = session?.user?.name || "User"
  const userEmail = session?.user?.email || "user@integratewise.online"

  return (
    <GatewayProvider>
      <ChatShell user={{ name: userName, email: userEmail }}>
        {children}
      </ChatShell>
    </GatewayProvider>
  )
}
