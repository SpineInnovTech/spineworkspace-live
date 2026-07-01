"use client"

import type { ReactNode } from "react"
import { ECOSYSTEM_SECTIONS } from "@/lib/ecosystem/configs"
import { CrossAppNav } from "./cross-app-nav"

interface EcosystemShellProps {
  children: ReactNode
  section: string
}

export function EcosystemShell({ children, section }: EcosystemShellProps) {
  const config = ECOSYSTEM_SECTIONS[section]

  return (
    <div className="flex h-[calc(100vh-4rem)]">
      {config?.showSidebar !== false && (
        <CrossAppNav activeSection={section} />
      )}
      <div className="flex flex-1 flex-col overflow-hidden">
        {children}
      </div>
    </div>
  )
}
