"use client";

import { useState } from "react";
import { useHydrateProjection } from "@/components/core/hydration/use-hydrate-projection";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Search,
  Filter,
  Plus,
  FileText,
  CheckCircle2,
  Clock,
  AlertCircle,
  TrendingUp,
  Building2,
  User,
  Calendar,
  DollarSign,
  Activity,
  GitBranch,
} from "lucide-react";

export function DealsView() {
  const { data: proj, loading } = useHydrateProjection<any>("salesops");
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("all");

  const stats = [
    { label: "Active Deals", value: "142", trend: "+12", status: "success" },
    { label: "Pipeline Value", value: "$4.2M", trend: "+$400k", status: "success" },
    { label: "Avg Deal Size", value: "$29k", trend: "-$2k", status: "warning" },
    { label: "Win Rate (Q3)", value: "34%", trend: "+2%", status: "success" },
  ];

  const deals = [
    {
      id: "DL-1042",
      name: "Enterprise Platform Rollout",
      company: "Acme Corp",
      value: "$120,000",
      stage: "Negotiation",
      probability: 85,
      owner: "Sarah J.",
      closeDate: "2023-11-15",
      nextAction: "Send revised MSA",
      health: "healthy",
    },
    {
      id: "DL-1045",
      name: "Cloud Migration Phase 1",
      company: "TechFlow",
      value: "$85,000",
      stage: "Proposal",
      probability: 60,
      owner: "Alex K.",
      closeDate: "2023-11-20",
      nextAction: "Technical deep dive",
      health: "at-risk",
    },
    {
      id: "DL-1048",
      name: "Global License Expansion",
      company: "GlobalRetail",
      value: "$450,000",
      stage: "Discovery",
      probability: 25,
      owner: "Sarah J.",
      closeDate: "2023-12-10",
      nextAction: "Identify economic buyer",
      health: "healthy",
    },
    {
      id: "DL-1051",
      name: "Security Audit Tooling",
      company: "FinServe",
      value: "$45,000",
      stage: "Closed Won",
      probability: 100,
      owner: "Mike T.",
      closeDate: "2023-10-25",
      nextAction: "Handover to CS",
      health: "healthy",
    },
    {
      id: "DL-1055",
      name: "Data Warehouse Integration",
      company: "HealthPlus",
      value: "$65,000",
      stage: "Qualified",
      probability: 40,
      owner: "Alex K.",
      closeDate: "2023-11-30",
      nextAction: "Provide reference architecture",
      health: "stalled",
    },
  ];

  return (
    <div className="flex h-full flex-col overflow-hidden bg-background">
      {/* Header */}
      <div className="flex-shrink-0 border-b px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Deal Management</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Track, inspect, and progress opportunities through the sales funnel.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline">
              <FileText className="mr-2 h-4 w-4" /> Export CSV
            </Button>
            <Button>
              <Plus className="mr-2 h-4 w-4" /> New Deal
            </Button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6">
        {/* KPI Row */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4 mb-6">
          {stats.map((stat, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="text-sm font-medium text-muted-foreground">{stat.label}</div>
                <div className="mt-2 flex items-baseline gap-2">
                  <div className="text-3xl font-bold">{stat.value}</div>
                  <div
                    className={`text-xs font-medium ${stat.status === "success" ? "text-emerald-500" : "text-amber-500"}`}
                  >
                    {stat.trend}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Deal Directory */}
          <Card className="lg:col-span-2 flex flex-col min-h-[600px]">
            <CardHeader className="border-b pb-4 flex flex-row items-center justify-between">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <div className="flex items-center justify-between w-full">
                  <TabsList>
                    <TabsTrigger value="all">All Active</TabsTrigger>
                    <TabsTrigger value="closing">Closing This Month</TabsTrigger>
                    <TabsTrigger value="risk">At Risk</TabsTrigger>
                    <TabsTrigger value="won">Recently Won</TabsTrigger>
                  </TabsList>
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search deals..."
                        className="w-[200px] pl-8 h-9"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                      />
                    </div>
                    <Button variant="outline" size="icon" className="h-9 w-9">
                      <Filter className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </Tabs>
            </CardHeader>
            <div className="flex-1 overflow-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/30 text-left text-muted-foreground">
                    <th className="font-medium px-6 py-3">Deal Name</th>
                    <th className="font-medium px-6 py-3">Value</th>
                    <th className="font-medium px-6 py-3">Stage & Probability</th>
                    <th className="font-medium px-6 py-3">Close Date</th>
                    <th className="font-medium px-6 py-3">Owner</th>
                  </tr>
                </thead>
                <tbody className="[&_tr]:border-b [&_tr:last-child]:border-0">
                  {deals.map((deal) => (
                    <tr
                      key={deal.id}
                      className="hover:bg-muted/50 transition-colors group cursor-pointer"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-start gap-3">
                          <div
                            className={`mt-1 h-2 w-2 rounded-full flex-shrink-0 ${
                              deal.health === "healthy"
                                ? "bg-emerald-500"
                                : deal.health === "at-risk"
                                  ? "bg-amber-500"
                                  : "bg-red-500"
                            }`}
                          />
                          <div>
                            <div className="font-semibold text-foreground">{deal.name}</div>
                            <div className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                              <Building2 className="h-3 w-3" /> {deal.company}
                              <span className="mx-1">•</span>
                              <span className="font-mono">{deal.id}</span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-bold">{deal.value}</td>
                      <td className="px-6 py-4">
                        <div className="space-y-1.5">
                          <Badge variant="secondary" className="font-normal">
                            {deal.stage}
                          </Badge>
                          <div className="flex items-center gap-2">
                            <div className="h-1.5 w-24 bg-muted rounded-full overflow-hidden">
                              <div
                                className="h-full bg-primary"
                                style={{ width: `${deal.probability}%` }}
                              />
                            </div>
                            <span className="text-[10px] text-muted-foreground">
                              {deal.probability}%
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-muted-foreground">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5" />
                          {deal.closeDate}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center text-xs font-semibold text-primary">
                            {deal.owner.charAt(0)}
                          </div>
                          <span className="font-medium text-xs">{deal.owner}</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Right Sidebar: Deal Inspection & Twin Insights */}
          <div className="space-y-6 flex flex-col">
            <Card className="flex-shrink-0 border-primary/20 bg-primary/5">
              <CardHeader className="pb-3 border-b border-primary/10">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <Activity className="h-4 w-4 text-primary" />
                  Twin Pipeline Insights
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4 space-y-4">
                <div className="space-y-2">
                  <div className="text-xs font-medium text-amber-600 flex items-center gap-1.5">
                    <AlertCircle className="h-3.5 w-3.5" /> Deal at risk
                  </div>
                  <p className="text-sm">
                    <strong>TechFlow Cloud Migration</strong> has been in Proposal stage for 14
                    days. Competitor mentions detected in recent email.
                  </p>
                  <Button size="sm" variant="outline" className="w-full mt-1 text-xs h-8">
                    Review Engagement
                  </Button>
                </div>
                <div className="border-t border-primary/10 pt-4 space-y-2">
                  <div className="text-xs font-medium text-emerald-600 flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Ready to close
                  </div>
                  <p className="text-sm">
                    <strong>Acme Corp Enterprise</strong> MSA redlines are approved by Legal. Ready
                    for final signature.
                  </p>
                  <Button size="sm" className="w-full mt-1 text-xs h-8">
                    Draft Final Contract
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="flex-1">
              <CardHeader className="border-b pb-3">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <GitBranch className="h-4 w-4" />
                  Recent Deal Activity
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4 p-0">
                <div className="divide-y">
                  {[
                    {
                      deal: "DL-1048",
                      action: "Meeting scheduled: Tech Review",
                      user: "Sarah J.",
                      time: "1h ago",
                    },
                    {
                      deal: "DL-1055",
                      action: "Stage changed: Qualified → Discovery",
                      user: "Alex K.",
                      time: "3h ago",
                    },
                    {
                      deal: "DL-1042",
                      action: "Proposal document generated",
                      user: "Twin",
                      time: "5h ago",
                    },
                    {
                      deal: "DL-1045",
                      action: "Email received from champion",
                      user: "System",
                      time: "1d ago",
                    },
                  ].map((act, i) => (
                    <div key={i} className="p-4 flex gap-3 text-sm">
                      <div className="mt-0.5 h-2 w-2 rounded-full bg-primary flex-shrink-0" />
                      <div>
                        <p className="font-medium">{act.action}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {act.deal} • by {act.user}
                        </p>
                        <p className="text-[10px] text-muted-foreground mt-1">{act.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
