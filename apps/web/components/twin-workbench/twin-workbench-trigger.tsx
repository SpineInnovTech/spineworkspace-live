"use client"

/**
 * TwinWorkbenchTrigger
 *
 * Self-contained trigger button + TwinWorkbench sheet.
 * Any application projection shell can drop this in — it manages its own open state.
 */

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Bot } from "lucide-react"
import { TwinWorkbench } from "./twin-workbench"
import type { Department, Industry } from "@/lib/shared/types"

interface TwinWorkbenchTriggerProps {
  department?: Department
  industry?: Industry
  /** Compact icon-only mode for use in narrow sidebars */
  compact?: boolean
}

export function TwinWorkbenchTrigger({
  department = "OPERATIONS",
  industry = "SAAS",
  compact = false,
}: TwinWorkbenchTriggerProps) {
  const [open, setOpen] = useState(false)

  return (
    <>
      {compact ? (
        <button
          onClick={() => setOpen(true)}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/8 transition-colors"
          title="Twin Workbench"
          aria-label="Open Twin Workbench"
        >
          <Bot className="w-4 h-4" />
        </button>
      ) : (
        <Button
          variant="outline"
          size="sm"
          className="gap-2 h-8 text-xs font-medium border-primary/20 text-primary hover:bg-primary/8 hover:border-primary/40"
          onClick={() => setOpen(true)}
        >
          <Bot className="w-3.5 h-3.5" />
          Twin Workbench
        </Button>
      )}
      <TwinWorkbench
        open={open}
        onOpenChange={setOpen}
        defaultDepartment={department}
        defaultIndustry={industry}
      />
    </>
  )
}
