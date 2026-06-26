import { getSession } from "@/lib/clerk-auth"
import { redirect } from "next/navigation"
import { ChatShellView } from "@/components/views/chat-shell-view"

export const metadata = {
  title: "Chat | IntegrateWise OS",
  description: "Context-aware AI chat with your Spine data",
}

export const dynamic = "force-dynamic"

export default async function ChatPage() {
  const session = await getSession()

  if (!session) {
    redirect("/auth/login")
  }

  return (
    <ChatShellView
      user={{
        name: session.user.user_metadata?.full_name || "User",
        email: session.user.email || "user@integratewise.com",
      }}
    />
  )
}
