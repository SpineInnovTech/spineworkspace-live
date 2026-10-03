"use client"

import { useMemo } from "react"
import { useHydrateProjection } from "@/components/core/hydration/use-hydrate-projection"
import { shouldRenderView, shouldShowPreview } from "@/lib/projection-state"
import { ProjectionStateView } from "@/components/projections/projection-state-view"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Filter, Target } from "lucide-react"

const STAGE_COLORS: Record<string, string> = {
  discovery: "border-primary",
  qualified: "border-indigo-500",
  proposal: "border-purple-500",
  negotiation: "border-warning",
  "closed won": "border-emerald-500",
  "closed-won": "border-emerald-500",
}

type PipelineStageRow = { name: string; amount: string; count: number; color: string }
type PipelineDealRow = {
  id: string
  name: string
  company: string
  amount: string
  stage: string
  owner: string
  probability: string
  closeDate: string
}

const EMPTY_PIPELINE = { stages: [] as PipelineStageRow[], deals: [] as PipelineDealRow[] }

// ─── View ───────────────────────────────────────────────────────────────────

export function PipelineView() {
  const { data, status } = useHydrateProjection<{
    opportunities?: Array<Record<string, unknown>>
    deals?: Array<Record<string, unknown>>
  }>("sales")

  const isLive = shouldRenderView(status)
  const isPreview = shouldShowPreview(status)

  const { stages, deals } = useMemo(() => {
    if (!isLive) {
      return EMPTY_PIPELINE
    }

    const entities = ((data?.opportunities ?? data?.deals ?? []) as Array<Record<string, unknown>>)

    if (entities.length === 0) {
      return EMPTY_PIPELINE
    }

    const stageMap = new Map<string, { count: number; totalAmount: number }>()
    for (const entity of entities) {
      const stage = String(entity.stage ?? "uncategorized")
      const existing = stageMap.get(stage) ?? { count: 0, totalAmount: 0 }
      const amount = Number(entity.amount ?? 0)
      stageMap.set(stage, { count: existing.count + 1, totalAmount: existing.totalAmount + amount })
    }

    const derivedStages = Array.from(stageMap.entries()).map(([name, { count, totalAmount }]) => ({
      name,
      amount: totalAmount > 0 ? `$${(totalAmount / 1000).toFixed(1)}K` : "—",
      count,
      color: STAGE_COLORS[name.toLowerCase()] ?? "border-gray-500",
    }))

    const derivedDeals = entities.slice(0, 10).map((e) => ({
      id: String(e.source_id ?? e.id),
      name: String(e.name ?? e.deal_name ?? "Untitled"),
      company: String(e.company_name ?? "—"),
      amount: e.amount ? `$${Number(e.amount).toLocaleString()}` : "—",
      stage: String(e.stage ?? "—"),
      owner: String(e.assignee ?? "—"),
      probability: e.probability ? `${e.probability}%` : "—",
      closeDate: String(e.expected_close_date ?? "—"),
    }))

    return { stages: derivedStages, deals: derivedDeals }
  }, [data, isLive])

  // Governed states: show state view instead of fabricated data
  if (!isLive && !isPreview) {
    return <ProjectionStateView state={status.state} message={status.message} />
  }

  return (
    <div className="flex h-full flex-col overflow-hidden bg-background">
      <div className="flex items-center justify-between border-b px-6 py-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Sales Pipeline</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Track deal stages, forecast revenue, and manage sales capacity.
            {status.state === "stale" && <span className="ml-2 text-xs text-warning">({status.message})</span>}
            {status.state === "empty" && <span className="ml-2 text-xs text-muted-foreground">(no opportunities yet)</span>}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline"><Filter className="mr-2 h-4 w-4" /> Filters</Button>
          <Button><Target className="mr-2 h-4 w-4" /> New Opportunity</Button>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6 space-y-6">
        {stages.length === 0 && deals.length === 0 ? (
          <Card className="p-8 text-center text-muted-foreground">
            No pipeline data is available for this projection yet.
          </Card>
        ) : null}
        <div className="flex gap-4 overflow-x-auto pb-4">
          {stages.map((stage) => (
            <Card key={stage.name} className={`min-w-[250px] border-t-4 ${stage.color}`}>
              <CardContent className="p-4">
                <div className="text-sm font-medium text-muted-foreground mb-1">{stage.name}</div>
                <div className="text-2xl font-bold">{stage.amount}</div>
                <div className="text-xs text-muted-foreground mt-1">{stage.count} active deals</div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between border-b pb-4">
            <CardTitle className="text-lg">Key Opportunities in Motion</CardTitle>
          </CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50 text-left text-muted-foreground">
                  <th className="px-6 py-3 font-medium">Opportunity Name</th>
                  <th className="px-6 py-3 font-medium">Amount</th>
                  <th className="px-6 py-3 font-medium">Stage</th>
                  <th className="px-6 py-3 font-medium">Probability</th>
                  <th className="px-6 py-3 font-medium">Close Date</th>
                  <th className="px-6 py-3 font-medium">Owner</th>
                </tr>
              </thead>
              <tbody className="[&_tr]:border-b [&_tr:last-child]:border-0">
                {deals.map((deal) => (
                  <tr key={deal.id} className="hover:bg-muted/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-foreground">{deal.name}</div>
                      <div className="text-xs text-muted-foreground">{deal.company} • {deal.id}</div>
                    </td>
                    <td className="px-6 py-4 font-bold text-foreground">{deal.amount}</td>
                    <td className="px-6 py-4">
                      <Badge variant="secondary">{deal.stage}</Badge>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-muted rounded-full h-1.5 overflow-hidden">
                          <div className="bg-primary h-full" style={{width: deal.probability}}></div>
                        </div>
                        <span className="text-xs font-medium">{deal.probability}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">{deal.closeDate}</td>
                    <td className="px-6 py-4 font-medium">{deal.owner}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  )
}