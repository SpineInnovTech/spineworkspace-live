/**
 * Sales Domain Views — Pipeline, Deals, Quotes, Forecasting
 * Cherry-picked from IntegrateWise Business Operations Design
 */
import { useState, useMemo } from "react";
import {
  DollarSign,
  Users,
  FileText,
  TrendingUp,
  Calendar,
  Search,
  Filter,
  Plus,
  ArrowRight,
  Download,
  ChevronDown,
  BarChart3,
  PieChart,
  Target,
  CheckCircle,
  Clock,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart as RePieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../../ui/card";
import { Badge } from "../../ui/badge";
import { Button } from "../../ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../ui/tabs";
import { cn } from "../../ui/utils";

// Mock data
const pipelineData = [
  { stage: "Prospect", count: 45, value: 1250000, color: "#3b82f6" },
  { stage: "Qualify", count: 28, value: 890000, color: "#8b5cf6" },
  { stage: "Proposal", count: 18, value: 650000, color: "#f59e0b" },
  { stage: "Negotiate", count: 12, value: 420000, color: "#ec4899" },
  { stage: "Closed Won", count: 8, value: 380000, color: "#22c55e" },
];

const dealsData = [
  {
    id: "d1",
    name: "Acme Corp Enterprise Deal",
    account: "Acme Corp",
    value: 250000,
    stage: "negotiate",
    probability: 85,
    closeDate: "2026-03-15",
    owner: "Sarah Kim",
  },
  {
    id: "d2",
    name: "TechStart Pro License",
    account: "TechStart Inc",
    value: 45000,
    stage: "proposal",
    probability: 70,
    closeDate: "2026-02-28",
    owner: "Mike Chen",
  },
  {
    id: "d3",
    name: "Global Industries Renewal",
    account: "Global Industries",
    value: 280000,
    stage: "qualify",
    probability: 50,
    closeDate: "2026-04-01",
    owner: "Sarah Kim",
  },
  {
    id: "d4",
    name: "StartupXYZ First Purchase",
    account: "StartupXYZ",
    value: 25000,
    stage: "prospect",
    probability: 30,
    closeDate: "2026-03-30",
    owner: "Ana Rodriguez",
  },
  {
    id: "d5",
    name: "Nexlify Expansion",
    account: "Nexlify",
    value: 80000,
    stage: "closed-won",
    probability: 100,
    closeDate: "2026-02-20",
    owner: "Sarah Kim",
  },
];

const quotesData = [
  {
    id: "q1",
    name: "Q-2026-001",
    account: "Acme Corp",
    amount: 250000,
    status: "sent",
    expiry: "2026-03-01",
    created: "2026-02-15",
  },
  {
    id: "q2",
    name: "Q-2026-002",
    account: "TechStart Inc",
    amount: 45000,
    status: "accepted",
    expiry: "2026-02-28",
    created: "2026-02-10",
  },
  {
    id: "q3",
    name: "Q-2026-003",
    account: "Global Industries",
    amount: 280000,
    status: "draft",
    expiry: "2026-03-15",
    created: "2026-02-18",
  },
  {
    id: "q4",
    name: "Q-2026-004",
    account: "StartupXYZ",
    amount: 25000,
    status: "sent",
    expiry: "2026-03-05",
    created: "2026-02-16",
  },
];

const forecastData = [
  { month: "Jan", committed: 320000, bestCase: 450000, pipeline: 680000 },
  { month: "Feb", committed: 380000, bestCase: 520000, pipeline: 750000 },
  { month: "Mar", committed: 290000, bestCase: 480000, pipeline: 820000 },
  { month: "Apr", committed: 350000, bestCase: 510000, pipeline: 790000 },
  { month: "May", committed: 410000, bestCase: 580000, pipeline: 910000 },
  { month: "Jun", committed: 380000, bestCase: 550000, pipeline: 880000 },
];

const stageConfig: Record<string, { label: string; color: string }> = {
  prospect: { label: "Prospect", color: "#3b82f6" },
  qualify: { label: "Qualify", color: "#8b5cf6" },
  proposal: { label: "Proposal", color: "#f59e0b" },
  negotiate: { label: "Negotiate", color: "#ec4899" },
  "closed-won": { label: "Closed Won", color: "#22c55e" },
  "closed-lost": { label: "Closed Lost", color: "#ef4444" },
};

const formatCurrency = (val: number) => {
  if (val >= 1000000) return `$${(val / 1000000).toFixed(1)}M`;
  if (val >= 1000) return `$${(val / 1000).toFixed(0)}k`;
  return `$${val}`;
};

/* ═══════════ Sales Pipeline View ═══════════ */
export function SalesPipelineView() {
  const [selectedStage, setSelectedStage] = useState<string | null>(null);

  const totalValue = pipelineData.reduce((s, p) => s + p.value, 0);
  const totalDeals = pipelineData.reduce((s, p) => s + p.count, 0);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">Sales Pipeline</h2>
          <p className="text-sm text-muted-foreground">
            {totalDeals} deals · {formatCurrency(totalValue)} total value
          </p>
        </div>
        <Button>
          <Plus className="w-4 h-4 mr-1" /> Add Deal
        </Button>
      </div>

      {/* Pipeline Funnel */}
      <div className="grid grid-cols-5 gap-4">
        {pipelineData.map((stage, idx) => (
          <Card
            key={stage.stage}
            className={cn(
              "cursor-pointer transition-all",
              selectedStage === stage.stage && "ring-2 ring-primary"
            )}
            onClick={() => setSelectedStage(selectedStage === stage.stage ? null : stage.stage)}
          >
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: stage.color }} />
                <span className="text-xs font-medium uppercase">{stage.stage}</span>
              </div>
              <div className="text-2xl font-bold">{stage.count}</div>
              <div className="text-sm text-muted-foreground">{formatCurrency(stage.value)}</div>
              <div className="mt-2 text-xs text-muted-foreground">
                {idx > 0
                  ? `${Math.round((stage.count / pipelineData[idx - 1].count) * 100)}% conversion`
                  : "Entry stage"}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Pipeline Chart */}
      <Card className="p-4">
        <h3 className="font-semibold mb-4">Pipeline by Stage</h3>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={pipelineData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" tickFormatter={(v) => `$${v / 1000}k`} />
              <YAxis type="category" dataKey="stage" width={80} />
              <Tooltip formatter={(v: number) => formatCurrency(v)} />
              <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                {pipelineData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}

/* ═══════════ Sales Deals View ═══════════ */
export function SalesDealsView() {
  const [filter, setFilter] = useState("all");

  const filtered = useMemo(() => {
    if (filter === "open")
      return dealsData.filter((d) => d.stage !== "closed-won" && d.stage !== "closed-lost");
    if (filter === "won") return dealsData.filter((d) => d.stage === "closed-won");
    if (filter === "lost") return dealsData.filter((d) => d.stage === "closed-lost");
    return dealsData;
  }, [filter]);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">Deals</h2>
          <p className="text-sm text-muted-foreground">Manage your sales opportunities</p>
        </div>
        <Button>
          <Plus className="w-4 h-4 mr-1" /> New Deal
        </Button>
      </div>

      <div className="flex items-center gap-2">
        {["all", "open", "won", "lost"].map((f) => (
          <Button
            key={f}
            variant={filter === f ? "default" : "outline"}
            size="sm"
            onClick={() => setFilter(f)}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </Button>
        ))}
      </div>

      <Card>
        <div className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr_1fr] gap-3 px-4 py-2.5 border-b text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">
          <span>Deal</span>
          <span>Stage</span>
          <span>Value</span>
          <span>Probability</span>
          <span>Owner</span>
          <span>Close Date</span>
        </div>
        {filtered.map((d) => {
          const cfg = stageConfig[d.stage] || {};
          return (
            <div
              key={d.id}
              className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr_1fr] gap-3 px-4 py-3 border-b last:border-0 hover:bg-muted/50 items-center"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium truncate">{d.name}</p>
                <p className="text-[10px] text-muted-foreground">{d.account}</p>
              </div>
              <Badge style={{ backgroundColor: `${cfg.color}20`, color: cfg.color }}>
                {cfg.label || d.stage}
              </Badge>
              <span className="text-sm font-semibold">{formatCurrency(d.value)}</span>
              <span className="text-sm">{d.probability}%</span>
              <span className="text-xs text-muted-foreground">{d.owner}</span>
              <span className="text-xs text-muted-foreground">{d.closeDate}</span>
            </div>
          );
        })}
      </Card>
    </div>
  );
}

/* ═══════════ Sales Quotes View ═══════════ */
export function SalesQuotesView() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">Quotes</h2>
          <p className="text-sm text-muted-foreground">Manage price quotes and proposals</p>
        </div>
        <Button>
          <Plus className="w-4 h-4 mr-1" /> New Quote
        </Button>
      </div>

      <Card>
        <div className="grid grid-cols-[1fr_1.5fr_1fr_1fr_1fr_1fr] gap-3 px-4 py-2.5 border-b text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">
          <span>Quote #</span>
          <span>Account</span>
          <span>Amount</span>
          <span>Status</span>
          <span>Expires</span>
          <span>Created</span>
        </div>
        {quotesData.map((q) => (
          <div
            key={q.id}
            className="grid grid-cols-[1fr_1.5fr_1fr_1fr_1fr_1fr] gap-3 px-4 py-3 border-b last:border-0 hover:bg-muted/50 items-center"
          >
            <span className="text-sm font-medium">{q.name}</span>
            <span className="text-sm text-muted-foreground">{q.account}</span>
            <span className="text-sm font-semibold">{formatCurrency(q.amount)}</span>
            <Badge
              variant={
                q.status === "accepted" ? "default" : q.status === "sent" ? "secondary" : "outline"
              }
              className="capitalize"
            >
              {q.status}
            </Badge>
            <span className="text-xs text-muted-foreground">{q.expiry}</span>
            <span className="text-xs text-muted-foreground">{q.created}</span>
          </div>
        ))}
      </Card>
    </div>
  );
}

/* ═══════════ Sales Forecasting View ═══════════ */
export function SalesForecastingView() {
  const totalCommitted = forecastData.reduce((s, m) => s + m.committed, 0);
  const totalBestCase = forecastData.reduce((s, m) => s + m.bestCase, 0);
  const totalPipeline = forecastData.reduce((s, m) => s + m.pipeline, 0);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">Sales Forecast</h2>
          <p className="text-sm text-muted-foreground">6-month revenue projection</p>
        </div>
        <Button variant="outline">
          <Download className="w-4 h-4 mr-1" /> Export
        </Button>
      </div>

      {/* Forecast Summary */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="p-4">
          <p className="text-xs text-muted-foreground mb-1">Committed</p>
          <p className="text-2xl font-bold text-green-500">{formatCurrency(totalCommitted)}</p>
          <p className="text-xs text-muted-foreground mt-1">85+ probability deals</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground mb-1">Best Case</p>
          <p className="text-2xl font-bold text-blue-500">{formatCurrency(totalBestCase)}</p>
          <p className="text-xs text-muted-foreground mt-1">50+ probability deals</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground mb-1">Total Pipeline</p>
          <p className="text-2xl font-bold text-purple-500">{formatCurrency(totalPipeline)}</p>
          <p className="text-xs text-muted-foreground mt-1">All open opportunities</p>
        </Card>
      </div>

      {/* Forecast Chart */}
      <Card className="p-4">
        <h3 className="font-semibold mb-4">Forecast Trend</h3>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={forecastData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis tickFormatter={(v) => `$${v / 1000}k`} />
              <Tooltip formatter={(v: number) => formatCurrency(v)} />
              <Area
                type="monotone"
                dataKey="committed"
                stackId="1"
                stroke="#22c55e"
                fill="#22c55e"
                fillOpacity={0.6}
              />
              <Area
                type="monotone"
                dataKey="bestCase"
                stackId="1"
                stroke="#3b82f6"
                fill="#3b82f6"
                fillOpacity={0.6}
              />
              <Area
                type="monotone"
                dataKey="pipeline"
                stackId="1"
                stroke="#8b5cf6"
                fill="#8b5cf6"
                fillOpacity={0.3}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}

/* ═══════════ Sales Dashboard ═══════════ */
export function SalesDashboard() {
  const metrics = [
    { title: "Monthly Revenue", value: "$420,000", change: "+12%", trend: "up", icon: DollarSign },
    { title: "Open Deals", value: "78", change: "+5", trend: "up", icon: FileText },
    { title: "Win Rate", value: "38%", change: "+3%", trend: "up", icon: Target },
    { title: "Avg Deal Size", value: "$65,000", change: "+8%", trend: "up", icon: TrendingUp },
  ];

  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">Sales Dashboard</h2>
          <p className="text-sm text-muted-foreground">Overview of sales performance</p>
        </div>
        <Button>
          <Download className="w-4 h-4 mr-1" /> Export Report
        </Button>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m) => {
          const Icon = m.icon;
          return (
            <Card key={m.title}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-muted-foreground">{m.title}</span>
                  <Icon className="w-4 h-4 text-muted-foreground" />
                </div>
                <div className="text-2xl font-bold">{m.value}</div>
                <div className="flex items-center gap-1 mt-1">
                  <TrendingUp
                    className={cn("w-3 h-3", m.trend === "up" ? "text-green-500" : "text-red-500")}
                  />
                  <span className="text-xs text-muted-foreground">{m.change} vs last month</span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-4">
          <h3 className="font-semibold mb-4">Revenue Trend</h3>
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={forecastData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis tickFormatter={(v) => `$${v / 1000}k`} />
                <Tooltip formatter={(v: number) => formatCurrency(v)} />
                <Line type="monotone" dataKey="committed" stroke="#22c55e" strokeWidth={2} />
                <Line type="monotone" dataKey="bestCase" stroke="#3b82f6" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-4">
          <h3 className="font-semibold mb-4">Pipeline Distribution</h3>
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <RePieChart>
                <Pie
                  data={pipelineData}
                  dataKey="value"
                  nameKey="stage"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                >
                  {pipelineData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(v: number) => formatCurrency(v)} />
              </RePieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Recent Deals */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Recent Deals</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {dealsData.slice(0, 3).map((d) => (
              <div
                key={d.id}
                className="flex items-center justify-between p-2 rounded hover:bg-muted/50"
              >
                <div>
                  <p className="text-sm font-medium">{d.name}</p>
                  <p className="text-xs text-muted-foreground">{d.account}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold">{formatCurrency(d.value)}</p>
                  <p className="text-xs text-muted-foreground">{d.probability}% probability</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
