import { AiWorkspaceShell } from "@/components/ai-workspace/ai-workspace-shell"

export const metadata = {
  title: "AI Workspace | IntegrateWise",
  description: "Your AI-first workspace — Chat, Memory, Actions, and Connected Apps powered by the Adaptive Spine",
}

export default function ChatPage() {
  return (
    <AiWorkspaceShell
      user={{ name: "Nirmal", email: "nirmal@integratewise.com" }}
      defaultTheme="dark"
    />
  )
}
