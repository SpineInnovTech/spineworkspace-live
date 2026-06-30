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
    const u = session.user as { name?: string; email?: string; user_metadata?: { full_name?: string } }
    return {
      name: u.user_metadata?.full_name || u.name || "User",
      email: u.email || "user@integratewise.com",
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
