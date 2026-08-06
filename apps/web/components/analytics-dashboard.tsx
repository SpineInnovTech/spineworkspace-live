"use client"

import { useMemo } from "react"
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts"
import {
  TrendingUp,
  TrendingDown,
  Users,
  DollarSign,
  Target,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  type ChartConfig,
} from "@/components/ui/chart"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"
import { Progress } from "@/components/ui/progress"
import { AspectRatio } from "@/components/ui/aspect-ratio"
import { useSpineQuery } from "@/lib/mcp-pool/hooks"

const REVENUE_DATA = [
  { month: "Jan", revenue: 45000, target: 40000 },
  { month: "Feb", revenue: 52000, target: 45000 },
  { month: "Mar", revenue: 48000, target: 50000 },
  { month: "Apr", revenue: 61000, target: 55000 },
  { month: "May", revenue: 55000, target: 58000 },
  { month: "Jun", revenue: 67000, target: 60000 },
  { month: "Jul", revenue: 72000, target: 65000 },
  { month: "Aug", revenue: 69000, target: 68000 },
]

const PIPELINE_DATA = [
  { name: "Discovery", value: 12, amount: 240000, fill: "var(--color-discovery)" },
  { name: "Qualification", value: 8, amount: 180000, fill: "var(--color-qualification)" },
  { name: "Proposal", value: 5, amount: 350000, fill: "var(--color-proposal)" },
  { name: "Negotiation", value: 3, amount: 280000, fill: "var(--color-negotiation)" },
  { name: "Closed Won", value: 7, amount: 420000, fill: "var(--color-won)" },
]

const ACTIVITY_DATA = [
  { day: "Mon", emails: 24, calls: 8, meetings: 3 },
  { day: "Tue", emails: 18, calls: 12, meetings: 5 },
  { day: "Wed", emails: 32, calls: 6, meetings: 2 },
  { day: "Thu", emails: 28, calls: 10, meetings: 4 },
  { day: "Fri", emails: 22, calls: 14, meetings: 6 },
]

const CONNECTOR_HEALTH = [
  { name: "HubSpot", health: 98, synced: "2m ago", status: "healthy" },
  { name: "Slack", health: 100, synced: "Just now", status: "healthy" },
  { name: "Gmail", health: 95, synced: "5m ago", status: "healthy" },
  { name: "Asana", health: 72, synced: "1h ago", status: "degraded" },
  { name: "Discord", health: 0, synced: "Never", status: "disconnected" },
]

const revenueConfig: ChartConfig = {
  revenue: { label: "Revenue", color: "oklch(0.65 0.2 260)" },
  target: { label: "Target", color: "oklch(0.7 0.05 260)" },
}

const pipelineConfig: ChartConfig = {
  discovery: { label: "Discovery", color: "oklch(0.7 0.15 220)" },
  qualification: { label: "Qualification", color: "oklch(0.65 0.18 250)" },
  proposal: { label: "Proposal", color: "oklch(0.6 0.2 280)" },
  negotiation: { label: "Negotiation", color: "oklch(0.55 0.18 310)" },
  won: { label: "Closed Won", color: "oklch(0.65 0.2 150)" },
}

const activityConfig: ChartConfig = {
  emails: { label: "Emails", color: "oklch(0.65 0.18 250)" },
  calls: { label: "Calls", color: "oklch(0.65 0.2 150)" },
  meetings: { label: "Meetings", color: "oklch(0.65 0.2 30)" },
}

interface StatCardProps {
  title: string
  value: string
  change: number
  icon: React.ElementType
  description: string
}

function StatCard({ title, value, change, icon: Icon, description }: StatCardProps) {
  const isPositive = change >= 0
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-muted">
          <Icon className="h-4 w-4 text-muted-foreground" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <div className="mt-1 flex items-center gap-1 text-xs">
          <Badge
            variant="secondary"
            className={cn(
              "gap-0.5 px-1.5",
              isPositive
                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                : "bg-red-500/10 text-red-600 dark:text-red-400"
            )}
          >
            {isPositive ? (
              <ArrowUpRight className="h-3 w-3" />
            ) : (
              <ArrowDownRight className="h-3 w-3" />
            )}
            {Math.abs(change)}%
          </Badge>
          <span className="text-muted-foreground">{description}</span>
        </div>
      </CardContent>
    </Card>
  )
}

export function AnalyticsDashboard() {
  const { data: accountsData } = useSpineQuery({ entity: "account", limit: 100 })
  const { data: dealsData } = useSpineQuery({ entity: "deal", limit: 100 })

  const totalPipelineValue = useMemo(
    () => PIPELINE_DATA.reduce((sum, d) => sum + d.amount, 0),
    []
  )

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold">Analytics</h1>
        <p className="text-sm text-muted-foreground">
          Performance overview across your workspace
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Revenue"
          value="$472K"
          change={12.5}
          icon={DollarSign}
          description="vs last month"
        />
        <StatCard
          title="Active Deals"
          value={String(dealsData.total || 28)}
          change={8.2}
          icon={Target}
          description="vs last month"
        />
        <StatCard
          title="Accounts"
          value={String(accountsData.total || 156)}
          change={-2.1}
          icon={Users}
          description="vs last month"
        />
        <StatCard
          title="Win Rate"
          value="68%"
          change={5.3}
          icon={Activity}
          description="vs last quarter"
        />
      </div>

      <Tabs defaultValue="revenue" className="space-y-4">
        <TabsList>
          <TabsTrigger value="revenue">Revenue</TabsTrigger>
          <TabsTrigger value="pipeline">Pipeline</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
        </TabsList>

        <TabsContent value="revenue">
          <Card>
            <CardHeader>
              <CardTitle>Revenue vs Target</CardTitle>
              <CardDescription>Monthly revenue compared to targets</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={revenueConfig} className="h-[300px] w-full">
                <AreaChart data={REVENUE_DATA}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis tickFormatter={(v) => `$${v / 1000}k`} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <ChartLegend content={<ChartLegendContent />} />
                  <Area
                    type="monotone"
                    dataKey="target"
                    stroke="var(--color-target)"
                    fill="var(--color-target)"
                    fillOpacity={0.1}
                    strokeDasharray="5 5"
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="var(--color-revenue)"
                    fill="var(--color-revenue)"
                    fillOpacity={0.2}
                  />
                </AreaChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pipeline">
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Pipeline by Stage</CardTitle>
                <CardDescription>
                  Total pipeline: ${(totalPipelineValue / 1000).toFixed(0)}K
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer config={pipelineConfig} className="h-[300px] w-full">
                  <PieChart>
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Pie
                      data={PIPELINE_DATA}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                    >
                      {PIPELINE_DATA.map((entry) => (
                        <Cell key={entry.name} fill={entry.fill} />
                      ))}
                    </Pie>
                    <ChartLegend content={<ChartLegendContent nameKey="name" />} />
                  </PieChart>
                </ChartContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Stage Breakdown</CardTitle>
                <CardDescription>Deal count and value per stage</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {PIPELINE_DATA.map((stage) => (
                  <div key={stage.name} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">{stage.name}</span>
                      <span className="text-muted-foreground">
                        {stage.value} deals · ${(stage.amount / 1000).toFixed(0)}K
                      </span>
                    </div>
                    <Progress
                      value={(stage.amount / totalPipelineValue) * 100}
                      className="h-2"
                    />
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="activity">
          <Card>
            <CardHeader>
              <CardTitle>Weekly Activity</CardTitle>
              <CardDescription>Communication activity this week</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={activityConfig} className="h-[300px] w-full">
                <BarChart data={ACTIVITY_DATA}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <ChartLegend content={<ChartLegendContent />} />
                  <Bar
                    dataKey="emails"
                    fill="var(--color-emails)"
                    radius={[2, 2, 0, 0]}
                  />
                  <Bar
                    dataKey="calls"
                    fill="var(--color-calls)"
                    radius={[2, 2, 0, 0]}
                  />
                  <Bar
                    dataKey="meetings"
                    fill="var(--color-meetings)"
                    radius={[2, 2, 0, 0]}
                  />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Card>
        <CardHeader>
          <CardTitle>Connector Health</CardTitle>
          <CardDescription>Integration status and sync health</CardDescription>
        </CardHeader>
        <CardContent>
          <Carousel opts={{ align: "start" }} className="w-full">
            <CarouselContent className="-ml-2">
              {CONNECTOR_HEALTH.map((connector) => (
                <CarouselItem key={connector.name} className="basis-1/2 pl-2 lg:basis-1/3">
                  <Card className="border-muted">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">{connector.name}</span>
                        <Badge
                          variant={
                            connector.status === "healthy"
                              ? "default"
                              : connector.status === "degraded"
                                ? "secondary"
                                : "destructive"
                          }
                          className="text-[10px]"
                        >
                          {connector.status}
                        </Badge>
                      </div>
                      <div className="mt-3 space-y-1.5">
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>Health</span>
                          <span>{connector.health}%</span>
                        </div>
                        <Progress value={connector.health} className="h-1.5" />
                      </div>
                      <p className="mt-2 text-[10px] text-muted-foreground">
                        Last sync: {connector.synced}
                      </p>
                    </CardContent>
                  </Card>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious className="-left-4" />
            <CarouselNext className="-right-4" />
          </Carousel>
        </CardContent>
      </Card>
    </div>
  )
}
