"use client";

import { useHydrateProjection } from "@/components/core/hydration/use-hydrate-projection";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Filter, Download, ArrowRight, Target, DollarSign, Users } from "lucide-react";

const stages = [
  { name: "Discovery", amount: "$1.2M", count: 24, color: "border-blue-500" },
  { name: "Qualified", amount: "$3.4M", count: 18, color: "border-indigo-500" },
  { name: "Proposal", amount: "$5.1M", count: 12, color: "border-purple-500" },
  { name: "Negotiation", amount: "$2.8M", count: 5, color: "border-amber-500" },
  { name: "Closed Won", amount: "$8.5M", count: 42, color: "border-emerald-500" },
];

const deals = [
  {
    id: "OPP-4091",
    name: "GlobalRetail - Q4 Expansion",
    company: "GlobalRetail",
    amount: "$450,000",
    stage: "Proposal",
    owner: "Sarah J.",
    probability: "60%",
    closeDate: "Nov 15",
  },
  {
    id: "OPP-4102",
    name: "TechFlow Enterprise License",
    company: "TechFlow",
    amount: "$120,000",
    stage: "Negotiation",
    owner: "Alex K.",
    probability: "90%",
    closeDate: "Oct 30",
  },
  {
    id: "OPP-4115",
    name: "Acme Corp - Initial Rollout",
    company: "Acme Corp",
    amount: "$85,000",
    stage: "Qualified",
    owner: "Mike T.",
    probability: "40%",
    closeDate: "Dec 01",
  },
];

export function PipelineView() {
  return (
    <div className="flex h-full flex-col overflow-hidden bg-background">
      <div className="flex items-center justify-between border-b px-6 py-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Sales Pipeline</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Track deal stages, forecast revenue, and manage sales capacity.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline">
            <Filter className="mr-2 h-4 w-4" /> Filters
          </Button>
          <Button>
            <Target className="mr-2 h-4 w-4" /> New Opportunity
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6 space-y-6">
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
                      <div className="text-xs text-muted-foreground">
                        {deal.company} • {deal.id}
                      </div>
                    </td>
                    <td className="px-6 py-4 font-bold text-foreground">{deal.amount}</td>
                    <td className="px-6 py-4">
                      <Badge variant="secondary">{deal.stage}</Badge>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-muted rounded-full h-1.5 overflow-hidden">
                          <div
                            className="bg-primary h-full"
                            style={{ width: deal.probability }}
                          ></div>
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
  );
}
