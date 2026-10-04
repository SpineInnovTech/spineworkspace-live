"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"

export function SalesWorkbench() {
  return (
    <div className="w-full space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Sales Workbench</h1>
        <p className="text-muted-foreground">
          Pipeline and opportunities render from authorized Spine projections when bound.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {["Open Deals", "Win Rate", "Avg Deal Size", "Sales Cycle"].map((label) => (
          <Card key={label} className="p-4">
            <p className="text-sm text-muted-foreground mb-1">{label}</p>
            <p className="text-2xl font-bold mb-1 text-muted-foreground">—</p>
            <p className="text-xs text-muted-foreground">Awaiting projection data</p>
          </Card>
        ))}
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Active Opportunities</h2>
          <Button size="sm" disabled>
            <Plus className="w-4 h-4 mr-2" />
            New Opportunity
          </Button>
        </div>
        <Card className="p-6 text-center text-muted-foreground">
          No opportunities loaded. Open a sales projection route or connect a CRM capability.
        </Card>
      </div>
    </div>
  )
}
