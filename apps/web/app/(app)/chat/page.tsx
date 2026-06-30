import { AiWorkspaceShell } from "@/components/ai-workspace/ai-workspace-shell"

export const metadata = {
  title: "AI Workspace | IntegrateWise",
  description: "Your AI-first workspace — Chat, Memory, Actions, and Connected Apps powered by the Adaptive Spine",
}

export const dynamic = "force-dynamic"

async function getUser() {
  try {
    const { getSession } = await import("@/lib/clerk-auth")
    const session = await getSession()
    if (!session) return null
    return {
      name: session.user.user_metadata?.full_name || "User",
      email: session.user.email || "user@integratewise.com",
    }
  } catch {
    return null
  }
}

export default async function ChatPage() {
  const user = await getUser()

  return (
    <AiWorkspaceShell
      user={user ?? { name: "Nirmal", email: "nirmal@integratewise.com" }}
      defaultTheme="dark"
    />
  )
}
