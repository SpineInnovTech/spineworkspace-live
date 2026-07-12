/**
 * The AI Workspace (chat route) is a full-screen shell that manages
 * its own sidebar and navigation. It must NOT be wrapped by the parent
 * AppShell, so this layout renders children without any shell wrapper.
 */
export default function ChatLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
