import type React from "react"
import { DocsShell } from "@/components/shells/docs-shell"

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return (
    <DocsShell>
      {children}
    </DocsShell>
  )
}
