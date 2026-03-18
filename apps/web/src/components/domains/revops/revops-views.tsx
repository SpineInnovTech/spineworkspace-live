/**
 * RevOps Domain Views — Revenue Command Center, Forecasting, Lead Lifecycle, Attribution
 * Cherry-picked from Collections Management Platform
 */
import { useState } from "react";
import {
  DollarSign,
  Users,
  TrendingUp,
  Clock,
  Mail,
  MessageSquare,
  Phone,
  Upload,
  FileText,
  ArrowRight,
  BarChart3,
  PieChart,
  Target,
  CheckCircle,
  AlertTriangle,
  Plus,
  Download,
  Filter,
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
  ComposedChart,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../../ui/card";
import { Badge } from "../../ui/badge";
import { Button } from "../../ui/button";
import { Progress } from "../../ui/progress";
import { cn } from "../../ui/utils";

// Mock data
const metrics = [
  {
    title: "Total Outstanding",
    value: "$2,345,678",
    change: "+12.5%",
    trend: "up",
    icon: DollarSign,
  },
  { title: "Active Campaigns", value: "24", change: "+3", trend: "up", icon: Users },
  { title: "Collections Rate", value: "68%", change: "+5.2%", trend: "up", icon: TrendingUp },
  { title: "Avg. Days to Pay", value: "12.3", change: "-2.1", trend: "down", icon: Clock },
];

const channelStats = [
  {
    name: "Email",
    sent: 1250,
    opened: 845,
    responded: 234,
    conversion: 18.7,
    icon: Mail,
    color: "#3b82f6",
  },
  {
    name: "SMS",
    sent: 680,
    opened: 612,
    responded: 156,
    conversion: 22.9,
    icon: MessageSquare,
    color: "#22c55e",
  },
  {
    name: "Voice",
    sent: 320,
    opened: 298,
    responded: 89,
    conversion: 27.8,
    icon: Phone,
    color: "#8b5cf6",
  },
];

const leadLifecycle = [
  { stage: "New Lead", count: 450, percentage: 100, color: "#3b82f6" },
  { stage: "Contacted", count: 380, percentage: 84, color: "#8b5cf6" },
  { stage: "Qualified", count: 290, percentage: 64, color: "#f59e0b" },
  { stage: "Opportunity", count: 180, percentage: 40, color: "#ec4899" },
  { stage: "Customer", count: 85, percentage: 19, color: "#22c55e" },
];

const attributionData = [
  { channel: "Organic Search", leads: 145, opportunities: 45, customers: 18, revenue: 450000 },
  { channel: "Paid Social", leads: 280, opportunities: 78, customers: 32, revenue: 680000 },
  { channel: "Email Campaign", leads: 320, opportunities: 89, customers: 28, revenue: 520000 },
  { channel: "Referral", leads: 85, opportunities: 42, customers: 24, revenue: 720000 },
  { channel: "Events", leads: 120, opportunities: 38, customers: 15, revenue: 380000 },
];

const pipelineForecast = [
  { month: "Jan", target: 500000, actual: 480000, forecast: 520000 },
  { month: "Feb", target: 550000, actual: 520000, forecast: 580000 },
  { month: "Mar", target: 600000, actual: 620000, forecast: 650000 },
  { month: "Apr", target: 580000, actual: 560000, forecast: 600000 },
  { month: "May", target: 650000, actual: null, forecast: 680000 },
  { month: "Jun", target: 700000, actual: null, forecast: 720000 },
];

const recentActivity = [
  {
    action: "Payment received",
    amount: "$1,250",
    customer: "Smith Corp",
    time: "2m ago",
    type: "success",
  },
  { action: "Email sequence completed", customer: "Johnson LLC", time: "15m ago", type: "info" },
  { action: "New import processed", details: "450 records", time: "1h ago", type: "info" },
  { action: "Campaign started", customer: "Anderson Inc", time: "2h ago", type: "success" },
  { action: "Failed payment retry", customer: "Williams Co", time: "3h ago", type: "warning" },
];

const formatCurrency = (val: number) => {
  if (val >= 1000000) return `$${(val / 1000000).toFixed(1)}M`;
  if (val >= 1000) return `$${(val / 1000).toFixed(0)}k`;
  return `$${val}`;
};

/* ═══════════ RevOps Dashboard ═══════════ */
export function RevOpsDashboard() {
  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">Revenue Operations</h2>
          <p className="text-sm text-muted-foreground">
            Collections performance and campaign management
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Download className="w-4 h-4 mr-1" /> Export
          </Button>
          <Button>
            <Plus className="w-4 h-4 mr-1" /> New Campaign
          </Button>
        </div>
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
                <div
                  className={cn(
                    "flex items-center gap-1 text-xs",
                    m.trend === "up" ? "text-green-500" : "text-red-500"
                  )}
                >
                  <TrendingUp className={cn("w-3 h-3", m.trend === "down" && "rotate-180")} />
                  {m.change} from last month
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Channel Performance */}
        <Card className="p-4">
          <CardHeader className="px-0 pt-0">
            <CardTitle className="text-sm">Channel Performance</CardTitle>
          </CardHeader>
          <div className="space-y-4">
            {channelStats.map((ch) => {
              const Icon = ch.icon;
              return (
                <div key={ch.name} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: `${ch.color}15`, color: ch.color }}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">{ch.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {ch.sent.toLocaleString()} sent
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold">{ch.conversion}%</p>
                      <p className="text-xs text-muted-foreground">conversion</p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <div
                      className="h-1.5 rounded-full"
                      style={{
                        width: `${(ch.opened / ch.sent) * 100}%`,
                        backgroundColor: ch.color,
                      }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{ch.opened.toLocaleString()} opened</span>
                    <span>{ch.responded.toLocaleString()} responded</span>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Recent Activity */}
        <Card className="p-4">
          <CardHeader className="px-0 pt-0">
            <CardTitle className="text-sm">Recent Activity</CardTitle>
          </CardHeader>
          <div className="space-y-3">
            {recentActivity.map((a, idx) => (
              <div key={idx} className="flex items-start gap-3 p-2 rounded-lg hover:bg-muted/50">
                <div
                  className={cn(
                    "w-2 h-2 rounded-full mt-1.5",
                    a.type === "success" && "bg-green-500",
                    a.type === "warning" && "bg-amber-500",
                    a.type === "info" && "bg-blue-500"
                  )}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm">{a.action}</p>
                  <p className="text-xs text-muted-foreground">
                    {a.customer}
                    {a.amount && ` · ${a.amount}`}
                    {a.details && ` · ${a.details}`}
                  </p>
                </div>
                <span className="text-xs text-muted-foreground whitespace-nowrap">{a.time}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

/* ═══════════ Revenue Command Center ═══════════ */
export function RevenueCommandCenter() {
  const campaigns = [
    {
      id: 1,
      name: "Q1 Late Payment Recovery",
      status: "active",
      enrolled: 1250,
      progress: 68,
      recovered: 485000,
      target: 720000,
    },
    {
      id: 2,
      name: "Enterprise Renewal Push",
      status: "active",
      enrolled: 450,
      progress: 82,
      recovered: 1200000,
      target: 1450000,
    },
    {
      id: 3,
      name: "SMB Expansion Campaign",
      status: "planning",
      enrolled: 0,
      progress: 0,
      recovered: 0,
      target: 380000,
    },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">Revenue Command Center</h2>
          <p className="text-sm text-muted-foreground">Manage collections campaigns and recovery</p>
        </div>
        <Button>
          <Plus className="w-4 h-4 mr-1" /> New Campaign
        </Button>
      </div>

      {/* Active Campaigns */}
      <div className="space-y-4">
        {campaigns.map((c) => (
          <Card key={c.id} className="p-4">
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold">{c.name}</h3>
                  <Badge variant={c.status === "active" ? "default" : "secondary"}>
                    {c.status}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground mt-1">
                  {c.enrolled.toLocaleString()} accounts enrolled
                </p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold">{formatCurrency(c.recovered)}</p>
                <p className="text-xs text-muted-foreground">
                  of {formatCurrency(c.target)} target
                </p>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Campaign Progress</span>
                <span>{c.progress}%</span>
              </div>
              <Progress value={c.progress} />
            </div>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Button variant="outline" className="h-auto py-4 flex flex-col items-center gap-2">
          <Upload className="w-5 h-5" />
          <span className="text-xs">Import Data</span>
        </Button>
        <Button variant="outline" className="h-auto py-4 flex flex-col items-center gap-2">
          <Mail className="w-5 h-5" />
          <span className="text-xs">Email Sequence</span>
        </Button>
        <Button variant="outline" className="h-auto py-4 flex flex-col items-center gap-2">
          <Phone className="w-5 h-5" />
          <span className="text-xs">Call Campaign</span>
        </Button>
        <Button variant="outline" className="h-auto py-4 flex flex-col items-center gap-2">
          <FileText className="w-5 h-5" />
          <span className="text-xs">Templates</span>
        </Button>
      </div>
    </div>
  );
}

/* ═══════════ Lead Lifecycle View ═══════════ */
export function LeadLifecycleView() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">Lead Lifecycle</h2>
          <p className="text-sm text-muted-foreground">Track leads from capture to customer</p>
        </div>
        <Button variant="outline">
          <Download className="w-4 h-4 mr-1" /> Export Report
        </Button>
      </div>

      {/* Funnel */}
      <Card className="p-4">
        <div className="space-y-4">
          {leadLifecycle.map((stage, idx) => (
            <div key={stage.stage} className="flex items-center gap-4">
              <div className="w-24 text-sm font-medium">{stage.stage}</div>
              <div className="flex-1">
                <div
                  className="h-8 rounded-lg flex items-center px-3"
                  style={{
                    width: `${stage.percentage}%`,
                    backgroundColor: stage.color,
                    minWidth: "60px",
                  }}
                >
                  <span className="text-white text-sm font-semibold">{stage.count}</span>
                </div>
              </div>
              <div className="w-20 text-right">
                <span className="text-sm font-semibold">{stage.percentage}%</span>
              </div>
              {idx > 0 && (
                <div className="w-20 text-right text-xs text-muted-foreground">
                  {Math.round((stage.count / leadLifecycle[idx - 1].count) * 100)}% conv
                </div>
              )}
            </div>
          ))}
        </div>
      </Card>

      {/* Conversion Metrics */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="p-4 text-center">
          <p className="text-xs text-muted-foreground mb-1">Lead-to-Opportunity</p>
          <p className="text-2xl font-bold">40%</p>
          <p className="text-xs text-green-500">+2.3% vs last month</p>
        </Card>
        <Card className="p-4 text-center">
          <p className="text-xs text-muted-foreground mb-1">Opportunity-to-Customer</p>
          <p className="text-2xl font-bold">47%</p>
          <p className="text-xs text-green-500">+1.8% vs last month</p>
        </Card>
        <Card className="p-4 text-center">
          <p className="text-xs text-muted-foreground mb-1">Avg. Lead-to-Close</p>
          <p className="text-2xl font-bold">34 days</p>
          <p className="text-xs text-green-500">-3 days vs last month</p>
        </Card>
      </div>
    </div>
  );
}

/* ═══════════ Attribution Analytics ═══════════ */
export function AttributionAnalyticsView() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">Attribution Analytics</h2>
          <p className="text-sm text-muted-foreground">Channel performance and ROI analysis</p>
        </div>
        <Button variant="outline">
          <Download className="w-4 h-4 mr-1" /> Export
        </Button>
      </div>

      {/* Attribution Table */}
      <Card>
        <div className="grid grid-cols-[1.5fr_1fr_1fr_1fr_1fr] gap-3 px-4 py-2.5 border-b text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">
          <span>Channel</span>
          <span>Leads</span>
          <span>Opportunities</span>
          <span>Customers</span>
          <span>Revenue</span>
        </div>
        {attributionData.map((ch) => (
          <div
            key={ch.channel}
            className="grid grid-cols-[1.5fr_1fr_1fr_1fr_1fr] gap-3 px-4 py-3 border-b last:border-0 hover:bg-muted/50 items-center"
          >
            <span className="text-sm font-medium">{ch.channel}</span>
            <span className="text-sm">{ch.leads.toLocaleString()}</span>
            <span className="text-sm">{ch.opportunities}</span>
            <Badge>{ch.customers}</Badge>
            <span className="text-sm font-semibold">{formatCurrency(ch.revenue)}</span>
          </div>
        ))}
      </Card>

      {/* ROI Chart */}
      <Card className="p-4">
        <h3 className="font-semibold mb-4">Revenue by Channel</h3>
        <div className="h-[250px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={attributionData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="channel" tick={{ fontSize: 10 }} />
              <YAxis tickFormatter={(v) => `$${v / 1000}k`} />
              <Tooltip formatter={(v: number) => formatCurrency(v)} />
              <Bar dataKey="revenue" radius={[4, 4, 0, 0]}>
                {attributionData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={["#3b82f6", "#22c55e", "#8b5cf6", "#f59e0b", "#ec4899"][index % 5]}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}

/* ═══════════ Pipeline Forecasting View ═══════════ */
export function PipelineForecastingView() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">Pipeline Forecasting</h2>
          <p className="text-sm text-muted-foreground">Revenue projections and target tracking</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Filter className="w-4 h-4 mr-1" /> Filter
          </Button>
          <Button>
            <Download className="w-4 h-4 mr-1" /> Export
          </Button>
        </div>
      </div>

      {/* Forecast Chart */}
      <Card className="p-4">
        <h3 className="font-semibold mb-4">6-Month Forecast</h3>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={pipelineForecast}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis tickFormatter={(v) => `$${v / 1000}k`} />
              <Tooltip formatter={(v: number) => (v ? formatCurrency(v) : "—")} />
              <Bar dataKey="target" fill="#e5e7eb" radius={[4, 4, 0, 0]} />
              <Bar dataKey="actual" fill="#22c55e" radius={[4, 4, 0, 0]} />
              <Line
                type="monotone"
                dataKey="forecast"
                stroke="#3b82f6"
                strokeWidth={2}
                strokeDasharray="5 5"
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Summary Stats */}
      <div className="grid grid-cols-4 gap-4">
        <Card className="p-4">
          <p className="text-xs text-muted-foreground mb-1">Q1 Actual</p>
          <p className="text-xl font-bold">$1.62M</p>
          <p className="text-xs text-green-500">102% of target</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground mb-1">Q2 Forecast</p>
          <p className="text-xl font-bold">$1.94M</p>
          <p className="text-xs text-muted-foreground">96% of target</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground mb-1">Pipeline Coverage</p>
          <p className="text-xl font-bold">3.2x</p>
          <p className="text-xs text-green-500">Healthy</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground mb-1">Avg Deal Size</p>
          <p className="text-xl font-bold">$68K</p>
          <p className="text-xs text-green-500">+12% vs Q4</p>
        </Card>
      </div>
    </div>
  );
}
