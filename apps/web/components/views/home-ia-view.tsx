"use client";

/**
 * Home — Business Context overview (ADR-2026-09-24-01).
 *
 * The first surface a user sees. Expresses the canonical hierarchy:
 *   WHAT MATTERS  → Goals / KPIs / Priorities
 *   WHY IT MATTERS → KPI targets / business impact
 *   CURRENT STATE  → Canonical business state
 *   ATTENTION      → Signals / risks / deviations
 *   WORK           → Active Work items
 *
 * Twin is contextual — appears where needed in Work, not as a separate area.
 *
 * Current state: fixture data. Will be replaced with live Spine data when
 * the 5 new Spine Tools (get_goals, get_kpis, get_signals, get_work,
 * get_evidence) are wired.
 */

import { useState, useEffect } from "react";
import {
  Target,
  TrendingUp,
  Activity,
  AlertTriangle,
  FileText,
  CheckCircle2,
  Clock,
  ArrowRight,
  Shield,
  Bot,
  Send,
  RefreshCw,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useDepartment } from "@/components/providers/department-provider";
import {
  FounderDashboard,
  SalesDashboard,
  CSDashboard,
  MarketingDashboard,
  FinanceDashboard,
  OperationsDashboard,
  ProductDashboard,
  EngineeringDashboard,
  AdminDashboard,
} from "@/components/workbench/dashboards";

// ── Fixture data (placeholder until Spine Tools are wired) ─────────────────

interface Goal {
  id: string;
  name: string;
  priority: "critical" | "high" | "medium";
  kpi: string;
  target: string;
  current: string;
  trend: "up" | "down" | "flat";
}

interface Signal {
  id: string;
  severity: "critical" | "warning" | "info";
  title: string;
  description: string;
  linkedEntity: string;
  since: string;
}

interface WorkItem {
  id: string;
  title: string;
  status: "in_progress" | "attention_required" | "blocked" | "resolved";
  entity: string;
  due: string;
  hasProposal: boolean;
}

const GOALS: Goal[] = [
  {
    id: "g1",
    name: "Q3 Revenue Target",
    priority: "critical",
    kpi: "ARR",
    target: "$2.4M",
    current: "$1.8M",
    trend: "up",
  },
  {
    id: "g2",
    name: "Customer Retention",
    priority: "high",
    kpi: "Net Retention Rate",
    target: "> 115%",
    current: "108%",
    trend: "down",
  },
  {
    id: "g3",
    name: "Platform Reliability",
    priority: "high",
    kpi: "Uptime",
    target: "99.9%",
    current: "99.7%",
    trend: "flat",
  },
];

const SIGNALS: Signal[] = [
  {
    id: "s1",
    severity: "critical",
    title: "SLA breach risk — Support queue",
    description: "24 active tickets, target < 20. Escalation needed.",
    linkedEntity: "Customer Support",
    since: "2 hours ago",
  },
  {
    id: "s2",
    severity: "warning",
    title: "Churn risk — CloudMatrix Inc",
    description: "Usage down 34%, health score 51. Renewal in 47 days.",
    linkedEntity: "CloudMatrix Inc",
    since: "Yesterday",
  },
  {
    id: "s3",
    severity: "info",
    title: "Pipeline gap — Q3 board prep",
    description: "$380k gap across 3 at-risk deals before Friday.",
    linkedEntity: "Q3 Pipeline",
    since: "Today",
  },
];

const WORK_ITEMS: WorkItem[] = [
  {
    id: "w1",
    title: "Escalate SLA clause to legal — Acme Corp renewal",
    status: "in_progress",
    entity: "Acme Corp ($480k)",
    due: "Today",
    hasProposal: true,
  },
  {
    id: "w2",
    title: "Approve Tier 1 promotion — Meridian Financial",
    status: "attention_required",
    entity: "Meridian Financial",
    due: "2 hours",
    hasProposal: true,
  },
  {
    id: "w3",
    title: "Send CTO status update — Vertex onboarding",
    status: "in_progress",
    entity: "Vertex Systems",
    due: "Today",
    hasProposal: false,
  },
];

const SEVERITY_META: Record<string, { color: string; icon: typeof AlertTriangle }> = {
  critical: { color: "text-red-600 bg-red-500/10 border-red-500/20", icon: AlertTriangle },
  warning: { color: "text-amber-600 bg-amber-500/10 border-amber-500/20", icon: AlertTriangle },
  info: { color: "text-blue-600 bg-blue-500/10 border-blue-500/20", icon: Activity },
};

const WORK_STATUS_META: Record<string, { label: string; color: string }> = {
  in_progress: { label: "In Progress", color: "text-blue-600 bg-blue-500/10" },
  attention_required: { label: "Attention", color: "text-amber-600 bg-amber-500/10" },
  blocked: { label: "Blocked", color: "text-red-600 bg-red-500/10" },
  resolved: { label: "Resolved", color: "text-emerald-600 bg-emerald-500/10" },
};

// ── Section component ──────────────────────────────────────────────────────

function Section({
  icon: Icon,
  label,
  children,
  className,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("space-y-3", className)}>
      <div className="flex items-center gap-2">
        <Icon className="h-4 w-4 text-muted-foreground" />
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {label}
        </h2>
      </div>
      <div className="pl-6">{children}</div>
    </section>
  );
}

// ── Home view ──────────────────────────────────────────────────────────────

export function HomeIAView() {
  const { department, profile } = useDepartment();
  const currentSlug = department?.slug || profile?.projectionId || "founder";

  // Live Business Context from Spine Tools
  const [liveData, setLiveData] = useState<{
    goals: Goal[];
    signals: Signal[];
    work: WorkItem[];
    source: "spine" | "empty";
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/spine/business-context")
      .then((r) => r.json())
      .then((data: any) => {
        if (cancelled) return;
        const bc = data.businessContext;
        if (bc && data.source === "spine") {
          setLiveData({
            goals: bc.goals?.length ? bc.goals : null,
            signals: bc.signals?.length ? bc.signals : null,
            work: bc.work?.length ? bc.work : null,
            source: "spine",
          });
        }
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  // Use live data when available, fall back to fixtures
  const goals = liveData?.goals ?? GOALS;
  const signals = liveData?.signals ?? SIGNALS;
  const workItems = liveData?.work ?? WORK_ITEMS;

  const [promptInput, setPromptInput] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [messages, setMessages] = useState<
    Array<{ role: "user" | "assistant"; content: string; timestamp: string }>
  >([
    {
      role: "assistant",
      content:
        "Good morning. I've assembled your Business Context: 3 goals tracked, 3 signals require attention, 5 active Work items. The SLA breach in Support is the highest-priority deviation.",
      timestamp: "Just now",
    },
  ]);

  const handleSendPrompt = () => {
    if (!promptInput.trim()) return;
    const userMsg = promptInput.trim();
    setMessages((prev) => [...prev, { role: "user", content: userMsg, timestamp: "Just now" }]);
    setPromptInput("");
    setIsProcessing(true);
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `I've assembled context for "${userMsg}" across the Spine fabric. The relevant Work, signals, and evidence are linked below.`,
          timestamp: "Just now",
        },
      ]);
      setIsProcessing(false);
    }, 800);
  };

  const criticalSignals = signals.filter((s) => s.severity === "critical").length;
  const activeWork = workItems.filter((w) => w.status !== "resolved").length;

  const renderRoleDashboard = () => {
    switch (currentSlug) {
      case "sales":
        return <SalesDashboard />;
      case "cs":
      case "customer-success":
      case "account-success":
        return <CSDashboard />;
      case "marketing":
        return <MarketingDashboard />;
      case "finance":
        return <FinanceDashboard />;
      case "operations":
      case "bizops":
      case "businessops":
        return <OperationsDashboard />;
      case "engineering":
      case "technology":
      case "productengineering":
        return <EngineeringDashboard />;
      case "product":
        return <ProductDashboard />;
      case "admin":
      case "administration":
      case "it-admin":
        return <AdminDashboard />;
      case "founder":
      case "strategy":
      case "executive":
      default:
        return <FounderDashboard />;
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] bg-background overflow-hidden">
      {/* Header */}
      <header className="border-b bg-card px-6 py-4 flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground">
            {department?.name ?? "Executive"} — Business Context
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            {goals.length} goals · {criticalSignals} critical signals · {activeWork} active Work
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            Spine connected
          </span>
        </div>
      </header>

      {/* Main body */}
      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          {/* Role-specific dashboard (preserved) */}
          {renderRoleDashboard()}

          {/* WHAT MATTERS — Goals / KPIs / Priorities */}
          <Section icon={Target} label="What matters">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {goals.map((goal) => (
                <div
                  key={goal.id}
                  className="rounded-lg border bg-card p-4 space-y-2 hover:border-primary/30 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-foreground">{goal.name}</p>
                    <span
                      className={cn(
                        "text-[10px] font-medium rounded-full px-2 py-0.5 border",
                        goal.priority === "critical"
                          ? "bg-red-500/10 text-red-600 border-red-500/20"
                          : "bg-amber-500/10 text-amber-600 border-amber-500/20"
                      )}
                    >
                      {goal.priority}
                    </span>
                  </div>
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground">{goal.kpi}</p>
                      <p className="text-lg font-bold text-foreground">{goal.current}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">Target</p>
                      <p className="text-sm font-medium text-muted-foreground">{goal.target}</p>
                    </div>
                    <TrendingUp
                      className={cn(
                        "h-4 w-4 ml-2",
                        goal.trend === "up"
                          ? "text-emerald-500"
                          : goal.trend === "down"
                            ? "text-red-500 rotate-180"
                            : "text-muted-foreground"
                      )}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Section>

          {/* ATTENTION — Signals / Risks / Deviations */}
          <Section icon={AlertTriangle} label="Attention">
            <div className="space-y-2">
              {signals.map((signal) => {
                const meta = SEVERITY_META[signal.severity];
                const SignalIcon = meta.icon;
                return (
                  <div
                    key={signal.id}
                    className="flex items-start gap-3 rounded-lg border bg-card p-3 hover:border-primary/30 transition-colors cursor-pointer"
                  >
                    <div className="mt-0.5">
                      <SignalIcon className={cn("h-4 w-4", meta.color.split(" ")[0])} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-foreground">{signal.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{signal.description}</p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <span className="text-[10px] text-muted-foreground">
                          {signal.linkedEntity}
                        </span>
                        <span className="text-[10px] text-muted-foreground">·</span>
                        <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                          <Clock className="h-2.5 w-2.5" />
                          {signal.since}
                        </span>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 text-muted-foreground/40 shrink-0 mt-0.5" />
                  </div>
                );
              })}
            </div>
          </Section>

          {/* WORK — Active Work items */}
          <Section icon={FileText} label="Work">
            <div className="space-y-2">
              {workItems.map((item) => {
                const statusMeta = WORK_STATUS_META[item.status];
                return (
                  <div
                    key={item.id}
                    className="flex items-start gap-3 rounded-lg border bg-card p-3 hover:border-primary/30 transition-colors cursor-pointer"
                  >
                    <div className="mt-0.5">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-foreground">{item.title}</p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <span
                          className={cn(
                            "text-[10px] font-medium rounded-full px-2 py-0.5",
                            statusMeta.color
                          )}
                        >
                          {statusMeta.label}
                        </span>
                        <span className="text-[10px] text-muted-foreground">{item.entity}</span>
                        <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                          <Clock className="h-2.5 w-2.5" />
                          {item.due}
                        </span>
                        {item.hasProposal && (
                          <span className="text-[10px] text-primary flex items-center gap-1">
                            <Bot className="h-2.5 w-2.5" />
                            Twin proposal
                          </span>
                        )}
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 text-muted-foreground/40 shrink-0 mt-0.5" />
                  </div>
                );
              })}
            </div>
          </Section>
        </div>

        {/* Contextual Twin panel */}
        <aside className="w-96 border-l bg-card flex flex-col shrink-0">
          <div className="p-4 border-b flex items-center gap-2 bg-muted/20">
            <Bot className="h-4 w-4 text-primary" />
            <span className="font-semibold text-sm">Twin</span>
            <span className="text-[10px] text-muted-foreground ml-auto">Contextual</span>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 text-xs">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={cn(
                  "p-3 rounded-lg leading-relaxed",
                  msg.role === "assistant"
                    ? "bg-muted/60 text-foreground border"
                    : "bg-primary text-primary-foreground ml-4"
                )}
              >
                <p>{msg.content}</p>
                <span
                  className={cn(
                    "text-[9px] block mt-1",
                    msg.role === "assistant"
                      ? "text-muted-foreground"
                      : "text-primary-foreground/70"
                  )}
                >
                  {msg.timestamp}
                </span>
              </div>
            ))}
            {isProcessing && (
              <div className="p-3 rounded-lg bg-muted/40 border text-muted-foreground flex items-center gap-2">
                <RefreshCw className="h-3 w-3 animate-spin text-primary" />
                <span>Assembling context…</span>
              </div>
            )}
          </div>

          <div className="p-3 border-t bg-card">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={promptInput}
                onChange={(e) => setPromptInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSendPrompt()}
                placeholder="Ask about your Business Context…"
                className="flex-1 bg-muted/50 border rounded-md px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary"
              />
              <button
                type="button"
                onClick={handleSendPrompt}
                className="h-8 w-8 shrink-0 inline-flex items-center justify-center rounded-md bg-primary text-primary-foreground hover:bg-primary/90"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
