"use client";

import React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ArrowRight,
  DollarSign,
  Users,
  ShieldAlert,
  Zap,
  Activity,
  Calendar,
  Layers,
  Sparkles,
} from "lucide-react";

interface KpiMetric {
  label: string;
  value: string;
  target?: string;
  change: string;
  trend: "up" | "down" | "neutral";
  isPositive: boolean;
}

interface AlertSignal {
  id: string;
  title: string;
  description: string;
  severity: "urgent" | "warning" | "info";
  time: string;
}

interface PriorityTask {
  id: string;
  title: string;
  dueDate: string;
  status: "pending" | "in_progress" | "review";
  assignedTo?: string;
}

function MetricCard({ metric }: { metric: KpiMetric }) {
  return (
    <Card className="p-4 bg-card border-border/80 shadow-xs hover:border-border transition-colors">
      <div className="flex items-center justify-between pb-1">
        <span className="text-xs font-medium text-muted-foreground">{metric.label}</span>
        <div
          className={`flex items-center gap-0.5 text-xs font-semibold ${
            metric.isPositive ? "text-emerald-500" : "text-amber-500"
          }`}
        >
          {metric.trend === "up" ? (
            <TrendingUp className="w-3.5 h-3.5" />
          ) : metric.trend === "down" ? (
            <TrendingDown className="w-3.5 h-3.5" />
          ) : null}
          {metric.change}
        </div>
      </div>
      <div className="text-2xl font-bold tracking-tight text-foreground">{metric.value}</div>
      {metric.target && (
        <div className="text-[11px] text-muted-foreground/80 mt-1">Target: {metric.target}</div>
      )}
    </Card>
  );
}

function AlertsSection({ alerts }: { alerts: AlertSignal[] }) {
  return (
    <Card className="border-border/80 bg-card">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            Signals & At-Risk Alerts
          </CardTitle>
          <Badge variant="secondary" className="text-[11px]">
            {alerts.length} Active
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-2.5">
        {alerts.map((alert) => (
          <div
            key={alert.id}
            className="flex items-start justify-between p-2.5 rounded-lg border border-border/60 bg-muted/20 hover:bg-muted/40 transition-colors text-xs"
          >
            <div className="space-y-0.5 pr-2">
              <div className="font-medium text-foreground flex items-center gap-1.5">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    alert.severity === "urgent"
                      ? "bg-rose-500 animate-pulse"
                      : alert.severity === "warning"
                        ? "bg-amber-500"
                        : "bg-blue-500"
                  }`}
                />
                {alert.title}
              </div>
              <p className="text-muted-foreground text-[11px] leading-relaxed">
                {alert.description}
              </p>
            </div>
            <span className="text-[10px] text-muted-foreground flex-shrink-0">{alert.time}</span>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

function TasksSection({ tasks }: { tasks: PriorityTask[] }) {
  return (
    <Card className="border-border/80 bg-card">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-primary" />
            Priority Operational Tasks
          </CardTitle>
          <Badge variant="outline" className="text-[11px]">
            {tasks.length} Queued
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-2.5">
        {tasks.map((task) => (
          <div
            key={task.id}
            className="flex items-center justify-between p-2.5 rounded-lg border border-border/60 bg-muted/20 hover:bg-muted/40 transition-colors text-xs"
          >
            <div className="font-medium text-foreground truncate pr-2">{task.title}</div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {task.dueDate}
              </span>
              <Badge
                variant={task.status === "in_progress" ? "default" : "secondary"}
                className="text-[10px] uppercase font-mono px-1.5 py-0"
              >
                {task.status.replace("_", " ")}
              </Badge>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

// 1. Founder Dashboard (Strategic Command Center)
export function FounderDashboard() {
  const kpis: KpiMetric[] = [
    {
      label: "MRR",
      value: "$182.5K",
      target: "$200K",
      change: "+8.4%",
      trend: "up",
      isPositive: true,
    },
    {
      label: "ARR",
      value: "$2.19M",
      target: "$2.4M",
      change: "+12.1%",
      trend: "up",
      isPositive: true,
    },
    {
      label: "Net Burn",
      value: "$42.0K/mo",
      target: "<$50K",
      change: "-4.2%",
      trend: "down",
      isPositive: true,
    },
    {
      label: "Runway",
      value: "18.4 mos",
      target: "18+ mos",
      change: "+1.2 mos",
      trend: "up",
      isPositive: true,
    },
    {
      label: "Team Size",
      value: "24",
      target: "26 FTE",
      change: "+2 hiring",
      trend: "up",
      isPositive: true,
    },
    {
      label: "NPS Score",
      value: "64",
      target: "60+",
      change: "+4 pts",
      trend: "up",
      isPositive: true,
    },
  ];

  const alerts: AlertSignal[] = [
    {
      id: "f-1",
      title: "Series A Extension term sheet review",
      description: "Lead investor requested revised financial projection model before Friday.",
      severity: "urgent",
      time: "10m ago",
    },
    {
      id: "f-2",
      title: "Key Account Churn Risk: Acme Corp ($120k ARR)",
      description: "CSM reported health score drop to 54 due to delayed API feature release.",
      severity: "warning",
      time: "1h ago",
    },
    {
      id: "f-3",
      title: "Engineering hiring milestone",
      description: "Principal Distributed Systems Engineer offer out with 48h deadline.",
      severity: "info",
      time: "3h ago",
    },
  ];

  const tasks: PriorityTask[] = [
    {
      id: "ft-1",
      title: "Board of Directors Q3 Strategy Deck",
      dueDate: "Tomorrow, 2:00 PM",
      status: "in_progress",
    },
    {
      id: "ft-2",
      title: "Executive Sign-off: Engineering Compensation Bands",
      dueDate: "Sep 8",
      status: "pending",
    },
    {
      id: "ft-3",
      title: "Partnership Agreement with Cloudflare",
      dueDate: "Sep 10",
      status: "review",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b pb-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Executive Command Center</h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Real-time strategic overview, live SaaS metrics, and cross-domain health.
          </p>
        </div>
        <Badge variant="outline" className="text-xs gap-1.5 py-1">
          <Sparkles className="w-3.5 h-3.5 text-primary" />
          Twin Continuity: 98%
        </Badge>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {kpis.map((kpi) => (
          <MetricCard key={kpi.label} metric={kpi} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <AlertsSection alerts={alerts} />
        <TasksSection tasks={tasks} />
      </div>
    </div>
  );
}

// 2. Sales Dashboard (Pipeline Command Center)
export function SalesDashboard() {
  const kpis: KpiMetric[] = [
    {
      label: "Pipeline Value",
      value: "$1.42M",
      target: "$1.5M",
      change: "+18.2%",
      trend: "up",
      isPositive: true,
    },
    {
      label: "Win Rate",
      value: "34.2%",
      target: "30.0%",
      change: "+2.4%",
      trend: "up",
      isPositive: true,
    },
    {
      label: "Avg Deal Size",
      value: "$48.5K",
      target: "$45.0K",
      change: "+7.8%",
      trend: "up",
      isPositive: true,
    },
    {
      label: "Sales Cycle",
      value: "32 days",
      target: "35 days",
      change: "-3 days",
      trend: "down",
      isPositive: true,
    },
    {
      label: "Quota Attainment",
      value: "92.0%",
      target: "100%",
      change: "+6.0%",
      trend: "up",
      isPositive: true,
    },
    {
      label: "Closing This Week",
      value: "$185K",
      target: "$150K",
      change: "4 deals",
      trend: "up",
      isPositive: true,
    },
  ];

  const alerts: AlertSignal[] = [
    {
      id: "s-1",
      title: "Apex Global deal stalled in negotiation ($95K ARR)",
      description: "No rep touchpoint for 11 days. Competitor discount rumored in procurement.",
      severity: "urgent",
      time: "25m ago",
    },
    {
      id: "s-2",
      title: "Contract Redline received from Initech ($60K ARR)",
      description: "Legal rider submitted regarding 99.9% uptime SLA clause.",
      severity: "warning",
      time: "2h ago",
    },
  ];

  const tasks: PriorityTask[] = [
    {
      id: "st-1",
      title: "Executive Follow-up: Apex Global Procurement",
      dueDate: "Today, 4:30 PM",
      status: "in_progress",
    },
    {
      id: "st-2",
      title: "Deliver Custom Demo for Stark Industries",
      dueDate: "Tomorrow, 10:00 AM",
      status: "pending",
    },
    {
      id: "st-3",
      title: "Quarterly Pipeline Review with SDR Team",
      dueDate: "Sep 9",
      status: "pending",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b pb-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Sales Pipeline Command</h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Active revenue pipeline, deal velocity, and quota pacing.
          </p>
        </div>
        <Button size="sm" className="text-xs h-8">
          + New Opportunity
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {kpis.map((kpi) => (
          <MetricCard key={kpi.label} metric={kpi} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <AlertsSection alerts={alerts} />
        <TasksSection tasks={tasks} />
      </div>
    </div>
  );
}

// 3. Customer Success Dashboard (Account Health Center)
export function CSDashboard() {
  const kpis: KpiMetric[] = [
    {
      label: "Net Revenue Retention",
      value: "116.0%",
      target: "115%",
      change: "+2.1%",
      trend: "up",
      isPositive: true,
    },
    {
      label: "Gross Retention",
      value: "95.4%",
      target: "95%",
      change: "+0.4%",
      trend: "up",
      isPositive: true,
    },
    {
      label: "Avg Health Score",
      value: "82/100",
      target: "80+",
      change: "+3 pts",
      trend: "up",
      isPositive: true,
    },
    {
      label: "CSAT Score",
      value: "4.85 / 5",
      target: "4.8",
      change: "+0.1",
      trend: "up",
      isPositive: true,
    },
    {
      label: "Time to Value",
      value: "16 days",
      target: "21 days",
      change: "-5 days",
      trend: "down",
      isPositive: true,
    },
    {
      label: "Renewal Pipeline",
      value: "$640K",
      target: "$600K",
      change: "12 accts",
      trend: "up",
      isPositive: true,
    },
  ];

  const alerts: AlertSignal[] = [
    {
      id: "cs-1",
      title: "Acme Corp product usage drop (-24%)",
      description: "Active seat count declined over last 14 days. Q4 renewal at risk.",
      severity: "urgent",
      time: "40m ago",
    },
    {
      id: "cs-2",
      title: "Expansion Signal: Delta Logistics reached 98% tier capacity",
      description: "Customer requested pricing for 50 additional operator licenses.",
      severity: "info",
      time: "3h ago",
    },
  ];

  const tasks: PriorityTask[] = [
    {
      id: "cst-1",
      title: "Conduct QBR with Umbrella Corp VP Engineering",
      dueDate: "Today, 3:00 PM",
      status: "in_progress",
    },
    {
      id: "cst-2",
      title: "Review Health Remediation Plan for Acme Corp",
      dueDate: "Tomorrow, 11:00 AM",
      status: "pending",
    },
    {
      id: "cst-3",
      title: "Prepare Renewal Proposal for Cyberdyne ($85K)",
      dueDate: "Sep 9",
      status: "pending",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b pb-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Customer Success & Retention Hub</h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Portfolio health scores, renewal pipeline, and customer sentiment signals.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {kpis.map((kpi) => (
          <MetricCard key={kpi.label} metric={kpi} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <AlertsSection alerts={alerts} />
        <TasksSection tasks={tasks} />
      </div>
    </div>
  );
}

// 4. Marketing Dashboard (Campaign Command Center)
export function MarketingDashboard() {
  const kpis: KpiMetric[] = [
    {
      label: "MQLs (This Mo)",
      value: "428",
      target: "400",
      change: "+14.2%",
      trend: "up",
      isPositive: true,
    },
    {
      label: "Blended CAC",
      value: "$1,620",
      target: "<$1,800",
      change: "-8.4%",
      trend: "down",
      isPositive: true,
    },
    {
      label: "Customer LTV",
      value: "$15.4K",
      target: "$14K",
      change: "+10.0%",
      trend: "up",
      isPositive: true,
    },
    {
      label: "Campaign ROI",
      value: "3.8x",
      target: "3.0x",
      change: "+0.6x",
      trend: "up",
      isPositive: true,
    },
    {
      label: "Brand Sentiment",
      value: "88%",
      target: "85%",
      change: "+3.0%",
      trend: "up",
      isPositive: true,
    },
    {
      label: "Web Traffic",
      value: "68.4K",
      target: "60K",
      change: "+18.0%",
      trend: "up",
      isPositive: true,
    },
  ];

  const alerts: AlertSignal[] = [
    {
      id: "m-1",
      title: "Paid Search CPL spike in EMEA Campaign",
      description: "Cost per lead increased 38% following bidding keyword algorithm update.",
      severity: "warning",
      time: "1h ago",
    },
    {
      id: "m-2",
      title: "Viral spike: Enterprise AI Whitepaper shared by Gartner Analyst",
      description: "Inbound organic downloads +210% over the last 24 hours.",
      severity: "info",
      time: "4h ago",
    },
  ];

  const tasks: PriorityTask[] = [
    {
      id: "mt-1",
      title: "Launch Product Feature Announcement Campaign",
      dueDate: "Tomorrow, 9:00 AM",
      status: "in_progress",
    },
    {
      id: "mt-2",
      title: "Approve Content Calendar for Next Month",
      dueDate: "Sep 8",
      status: "pending",
    },
    {
      id: "mt-3",
      title: "Review SaaStr Conference Sponsorship Opportunity",
      dueDate: "Sep 12",
      status: "review",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b pb-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Marketing & Demand Generation</h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Acquisition pipeline, CAC efficiency, content reach, and brand health.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {kpis.map((kpi) => (
          <MetricCard key={kpi.label} metric={kpi} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <AlertsSection alerts={alerts} />
        <TasksSection tasks={tasks} />
      </div>
    </div>
  );
}

// 5. Finance Dashboard (Financial Operations Center)
export function FinanceDashboard() {
  const kpis: KpiMetric[] = [
    {
      label: "Cash Balance",
      value: "$3.24M",
      target: "$3.0M",
      change: "+$28K",
      trend: "up",
      isPositive: true,
    },
    {
      label: "Net Cash Flow",
      value: "+$34.0K",
      target: "Positive",
      change: "+14.0%",
      trend: "up",
      isPositive: true,
    },
    {
      label: "Monthly Burn",
      value: "$42.0K",
      target: "<$50K",
      change: "-4.2%",
      trend: "down",
      isPositive: true,
    },
    {
      label: "YoY Growth",
      value: "+34.0%",
      target: "30%",
      change: "+4.0%",
      trend: "up",
      isPositive: true,
    },
    {
      label: "Gross Margin",
      value: "78.2%",
      target: "75%",
      change: "+1.8%",
      trend: "up",
      isPositive: true,
    },
    {
      label: "DSO",
      value: "36 days",
      target: "<45 days",
      change: "-4 days",
      trend: "down",
      isPositive: true,
    },
  ];

  const alerts: AlertSignal[] = [
    {
      id: "fi-1",
      title: "Overdue Receivables: 2 Enterprise Invoices > 30 Days",
      description: "Globex ($32,000) and Wayne Enterprises ($16,000) overdue past payment terms.",
      severity: "urgent",
      time: "2h ago",
    },
    {
      id: "fi-2",
      title: "Infrastructure Cost Anomaly: Cloudflare R2 Bandwidth +28%",
      description: "Spine sync volume spike observed over the weekend.",
      severity: "warning",
      time: "5h ago",
    },
  ];

  const tasks: PriorityTask[] = [
    {
      id: "fit-1",
      title: "Approve Vendor Batch Payment ($62,400)",
      dueDate: "Today, 5:00 PM",
      status: "pending",
    },
    {
      id: "fit-2",
      title: "Send Payment Reminder to Globex Accounts Payable",
      dueDate: "Tomorrow, 10:00 AM",
      status: "in_progress",
    },
    {
      id: "fit-3",
      title: "Monthly Bank & Credit Card Reconciliation",
      dueDate: "Sep 10",
      status: "pending",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b pb-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Financial Operations & Cash Flow</h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Runway monitoring, billing operations, collections, and margin analysis.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {kpis.map((kpi) => (
          <MetricCard key={kpi.label} metric={kpi} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <AlertsSection alerts={alerts} />
        <TasksSection tasks={tasks} />
      </div>
    </div>
  );
}

// 6. Operations Dashboard (Operations Command Center)
export function OperationsDashboard() {
  const kpis: KpiMetric[] = [
    {
      label: "Process Efficiency",
      value: "92.4%",
      target: "90%",
      change: "+2.4%",
      trend: "up",
      isPositive: true,
    },
    {
      label: "Team Utilization",
      value: "84.0%",
      target: "80-85%",
      change: "+1.2%",
      trend: "up",
      isPositive: true,
    },
    {
      label: "Open Bottlenecks",
      value: "2",
      target: "0",
      change: "-1 solved",
      trend: "down",
      isPositive: true,
    },
    {
      label: "Project Health",
      value: "8.8 / 10",
      target: "8.0+",
      change: "+0.3",
      trend: "up",
      isPositive: true,
    },
    {
      label: "On-Time Delivery",
      value: "96.0%",
      target: "95%",
      change: "+2.0%",
      trend: "up",
      isPositive: true,
    },
    {
      label: "Cost Per Run",
      value: "$0.42",
      target: "<$0.50",
      change: "-$0.06",
      trend: "down",
      isPositive: true,
    },
  ];

  const alerts: AlertSignal[] = [
    {
      id: "op-1",
      title: "Onboarding bottleneck: manual compliance verify takes 48h",
      description: "Customer Success handoff delayed for 3 newly signed accounts.",
      severity: "warning",
      time: "1h ago",
    },
  ];

  const tasks: PriorityTask[] = [
    {
      id: "opt-1",
      title: "Automate CRM-to-Billing Sync Workflow via Hermes",
      dueDate: "Tomorrow, 4:00 PM",
      status: "in_progress",
    },
    {
      id: "opt-2",
      title: "Review Cross-Department Capacity Allocation",
      dueDate: "Sep 8",
      status: "pending",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b pb-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Business Operations Hub</h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Cross-functional process velocity, throughput bottlenecks, and automation.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {kpis.map((kpi) => (
          <MetricCard key={kpi.label} metric={kpi} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <AlertsSection alerts={alerts} />
        <TasksSection tasks={tasks} />
      </div>
    </div>
  );
}

// 7. Product Dashboard (Product Strategy & Adoption)
export function ProductDashboard() {
  const kpis: KpiMetric[] = [
    {
      label: "Active Users (MAU)",
      value: "12.4K",
      target: "12K",
      change: "+14.0%",
      trend: "up",
      isPositive: true,
    },
    {
      label: "Feature Adoption",
      value: "64.2%",
      target: "60%",
      change: "+5.1%",
      trend: "up",
      isPositive: true,
    },
    {
      label: "Roadmap Pace",
      value: "91.0%",
      target: "90%",
      change: "+3.0%",
      trend: "up",
      isPositive: true,
    },
    {
      label: "Release Velocity",
      value: "14 / mo",
      target: "12",
      change: "+2 features",
      trend: "up",
      isPositive: true,
    },
    {
      label: "Day 30 Retention",
      value: "82.0%",
      target: "80%",
      change: "+2.5%",
      trend: "up",
      isPositive: true,
    },
    {
      label: "Open Bugs",
      value: "14",
      target: "<20",
      change: "-4 closed",
      trend: "down",
      isPositive: true,
    },
  ];

  const alerts: AlertSignal[] = [
    {
      id: "pr-1",
      title: "Feature feedback anomaly: Canvas Zoom shortcut confusion",
      description: "Support received 8 tickets regarding touchpad gesture collision.",
      severity: "warning",
      time: "3h ago",
    },
  ];

  const tasks: PriorityTask[] = [
    {
      id: "prt-1",
      title: "Finalize PRD: Multi-Tenant RBAC Governance Matrix",
      dueDate: "Today, 6:00 PM",
      status: "in_progress",
    },
    {
      id: "prt-2",
      title: "Review User Testing Video Sessions for Sprint 28",
      dueDate: "Tomorrow, 2:00 PM",
      status: "pending",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b pb-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Product Strategy & Engagement</h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Feature telemetry, cohort retention, product roadmap, and customer feedback.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {kpis.map((kpi) => (
          <MetricCard key={kpi.label} metric={kpi} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <AlertsSection alerts={alerts} />
        <TasksSection tasks={tasks} />
      </div>
    </div>
  );
}

// 8. Engineering Dashboard (Engineering Command Center)
export function EngineeringDashboard() {
  const kpis: KpiMetric[] = [
    {
      label: "Deploy Frequency",
      value: "5.4 / day",
      target: "4.0+",
      change: "+1.2/day",
      trend: "up",
      isPositive: true,
    },
    {
      label: "MTTR",
      value: "18 mins",
      target: "<30m",
      change: "-6 mins",
      trend: "down",
      isPositive: true,
    },
    {
      label: "Change Fail Rate",
      value: "1.4%",
      target: "<2.0%",
      change: "-0.6%",
      trend: "down",
      isPositive: true,
    },
    {
      label: "System Uptime",
      value: "99.98%",
      target: "99.95%",
      change: "Healthy",
      trend: "up",
      isPositive: true,
    },
    {
      label: "Tech Debt Index",
      value: "14%",
      target: "<15%",
      change: "-2%",
      trend: "down",
      isPositive: true,
    },
    {
      label: "Open PRs",
      value: "8",
      target: "<10",
      change: "6 reviewed",
      trend: "neutral",
      isPositive: true,
    },
  ];

  const alerts: AlertSignal[] = [
    {
      id: "eng-1",
      title: "Edge Worker P99 latency anomaly (340ms on Spine query)",
      description: "Neon connection pool saturated during morning sync window. Hyperdrive enabled.",
      severity: "warning",
      time: "15m ago",
    },
  ];

  const tasks: PriorityTask[] = [
    {
      id: "engt-1",
      title: "Review PR #241: Multi-Domain Business Context Enrichment",
      dueDate: "Today, 4:00 PM",
      status: "review",
    },
    {
      id: "engt-2",
      title: "Deploy Database Migration 087 to Production Cluster",
      dueDate: "Tomorrow, 8:00 AM",
      status: "pending",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b pb-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Engineering Health & Delivery</h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            DORA metrics, system reliability, CI/CD pipeline, and technical debt index.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {kpis.map((kpi) => (
          <MetricCard key={kpi.label} metric={kpi} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <AlertsSection alerts={alerts} />
        <TasksSection tasks={tasks} />
      </div>
    </div>
  );
}

// 9. Admin Dashboard (System Administration & Security)
export function AdminDashboard() {
  const kpis: KpiMetric[] = [
    {
      label: "Active Users",
      value: "84",
      target: "100",
      change: "+6 this wk",
      trend: "up",
      isPositive: true,
    },
    {
      label: "Connectors Active",
      value: "12 / 14",
      target: "14",
      change: "2 pending",
      trend: "neutral",
      isPositive: true,
    },
    {
      label: "API Requests",
      value: "1.24M",
      target: "Normal",
      change: "+8.2%",
      trend: "up",
      isPositive: true,
    },
    {
      label: "Pending Approvals",
      value: "3",
      target: "0",
      change: "Action req",
      trend: "down",
      isPositive: false,
    },
    {
      label: "System Error Rate",
      value: "0.02%",
      target: "<0.1%",
      change: "-0.01%",
      trend: "down",
      isPositive: true,
    },
    {
      label: "Security Posture",
      value: "98/100",
      target: "95+",
      change: "Compliant",
      trend: "up",
      isPositive: true,
    },
  ];

  const alerts: AlertSignal[] = [
    {
      id: "adm-1",
      title: "HubSpot OAuth token expiring in 48 hours",
      description: "Workspace connector requires administrator re-authorization before Friday.",
      severity: "warning",
      time: "2h ago",
    },
  ];

  const tasks: PriorityTask[] = [
    {
      id: "admt-1",
      title: "Review & Approve Pending Governance Proposals",
      dueDate: "Today, 5:00 PM",
      status: "pending",
    },
    {
      id: "admt-2",
      title: "Quarterly Access Audit & Contractor Permissions Review",
      dueDate: "Sep 15",
      status: "pending",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b pb-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Platform Administration & Governance</h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Tenant provisioning, connected integrations, governance controls, and audit logs.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {kpis.map((kpi) => (
          <MetricCard key={kpi.label} metric={kpi} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <AlertsSection alerts={alerts} />
        <TasksSection tasks={tasks} />
      </div>
    </div>
  );
}
