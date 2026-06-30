"use client"

import { useState } from "react"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"

interface TwinWorkbenchSheetProps {
  trigger?: React.ReactNode
}

export function TwinWorkbenchSheet({ trigger }: TwinWorkbenchSheetProps) {
  const [open, setOpen] = useState(false)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        {trigger ?? (
          <Button variant="outline" size="sm">
            Open Workbench
          </Button>
        )}
      </SheetTrigger>
      <SheetContent side="right" className="w-[480px] sm:w-[600px]">
        <SheetHeader>
          <SheetTitle>Cognitive Twin Workbench</SheetTitle>
        </SheetHeader>
        <div className="mt-6 flex flex-1 flex-col gap-4">
          <p className="text-sm text-muted-foreground">
            Your AI twin workspace for analyzing, reasoning, and drafting across all sections.
          </p>
        </div>
      </SheetContent>
    </Sheet>
  )
}
