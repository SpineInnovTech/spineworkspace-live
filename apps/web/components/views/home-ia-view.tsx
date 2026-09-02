"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  CheckCircle2,
  Clock,
  AlertCircle,
  Zap,
  TrendingUp,
  Sparkles,
  Send,
  Bot,
  Brain,
  ShieldCheck,
  Activity,
  Layers,
  ArrowRight,
  RefreshCw,
  FolderOpen,
  LayoutGrid,
  FileText,
  SlidersHorizontal,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface DailyBriefItem {
  id: string;
  type: "task" | "approval" | "signal" | "event";
  title: string;
  description?: string;
  status?: "pending" | "urgent" | "completed";
  dueDate?: string;
  linkedEntity?: {
    type: string;
    name: string;
  };
  impactScore?: number;
}

interface ActionProposal {
  id: string;
  title: string;
  role: string;
  confidence: number;
  governanceLevel: "automatic" | "hitl_required" | "strictly_governed";
  actionType: string;
  status: "pending" | "approved" | "executing" | "completed";
}

interface HomeIAViewProps {
  userId?: string;
}

export function HomeIAView({ userId }: HomeIAViewProps) {
  const [activeTab, setActiveTab] = useState<"brief" | "canvas" | "agents" | "governance">("brief");
  const [promptInput, setPromptInput] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [messages, setMessages] = useState<
    Array<{ role: "user" | "assistant"; content: string; timestamp: string }>
  >([
    {
      role: "assistant",
      content:
        "Good morning! I've completed the overnight Signal Sweep across all 18 projection domains. 3 urgent approvals and 1 renewal risk require your review.",
      timestamp: "Just now",
    },
  ]);

  const [briefItems] = useState<DailyBriefItem[]>([
    {
      id: "1",
      type: "approval",
      title: "Approve quarterly budget allocation & hiring plan",
      description:
        "Finance requested approval for Q3 budget distribution and engineering expansion",
      status: "urgent",
      linkedEntity: { type: "Department", name: "Engineering / Finance" },
      impactScore: 94,
    },
    {
      id: "2",
      type: "task",
      title: "Review client proposal for Project Sphinx Implementation",
      status: "pending",
      dueDate: "Today, 4:00 PM",
      linkedEntity: { type: "Deal", name: "Sphinx Enterprise ($180k ARR)" },
      impactScore: 88,
    },
    {
      id: "3",
      type: "signal",
      title: "SLA breach detected in Customer Support Queue",
      description: "High-priority queue exceeding threshold: 24 active tickets (target < 20)",
      status: "urgent",
      linkedEntity: { type: "Team", name: "Customer Support" },
      impactScore: 91,
    },
    {
      id: "4",
      type: "event",
      title: "Cross-functional Strategy Session on Q4 Roadmap",
      dueDate: "2:00 PM today",
      linkedEntity: { type: "Team", name: "Product & Engineering" },
      impactScore: 75,
    },
  ]);

  const [actionProposals, setActionProposals] = useState<ActionProposal[]>([
    {
      id: "prop-1",
      title: "Draft and dispatch SLA escalation notice to Support Leads",
      role: "Support Lead Agent",
      confidence: 0.96,
      governanceLevel: "hitl_required",
      actionType: "dispatch_notification",
      status: "pending",
    },
    {
      id: "prop-2",
      title: "Sync verified deal stage milestones to HubSpot and Stripe",
      role: "RevOps Agent",
      confidence: 0.98,
      governanceLevel: "automatic",
      actionType: "sync_connectors",
      status: "pending",
    },
    {
      id: "prop-3",
      title: "Promote synthesized customer feedback to Product Sprint Backlog",
      role: "Product Agent",
      confidence: 0.92,
      governanceLevel: "hitl_required",
      actionType: "create_backlog_item",
      status: "pending",
    },
  ]);

  const [kpis] = useState([
    {
      label: "Active Pipeline ARR",
      value: "$4.2M",
      trend: "up",
      color: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    },
    {
      label: "Pending Approvals",
      value: "3",
      trend: "up",
      color: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    },
    {
      label: "Active Agents & Tools",
      value: "39 Active",
      trend: "neutral",
      color: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    },
    {
      label: "Spine Context Health",
      value: "99.8%",
      trend: "up",
      color: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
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
          content: `I've assembled the context for "${userMsg}" across the Spine fabric. I've formulated a proposal to execute this task with full HITL governance verification.`,
          timestamp: "Just now",
        },
      ]);
      setIsProcessing(false);
    }, 800);
  };

  const handleApproveProposal = (id: string) => {
    setActionProposals((prev) => prev.map((p) => (p.id === id ? { ...p, status: "approved" } : p)));
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] bg-background overflow-hidden">
      {/* OWUI Top Command & Context Assembly Header */}
      <header className="border-b bg-card px-6 py-4 flex flex-wrap items-center justify-between gap-4 shrink-0">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">Agentic Workspace</h1>
            <Badge
              variant="outline"
              className="bg-primary/10 text-primary border-primary/20 flex items-center gap-1.5 py-0.5"
            >
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              Cognitive Twin Live
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Universal OODA Command Center • 18 Department Projections Synchronized
          </p>
        </div>

        {/* View Switcher Tabs */}
        <div className="flex items-center gap-1 bg-muted/60 p-1 rounded-lg border text-xs font-medium">
          <button
            onClick={() => setActiveTab("brief")}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-all",
              activeTab === "brief"
                ? "bg-background text-foreground shadow-sm font-semibold"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Activity className="h-3.5 w-3.5" />
            Daily Brief
          </button>
          <button
            onClick={() => setActiveTab("canvas")}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-all",
              activeTab === "canvas"
                ? "bg-background text-foreground shadow-sm font-semibold"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            Interactive Canvas
          </button>
          <button
            onClick={() => setActiveTab("governance")}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-all",
              activeTab === "governance"
                ? "bg-background text-foreground shadow-sm font-semibold"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            HITL Governance
          </button>
        </div>
      </header>

      {/* Main Workspace Body */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left / Center Work Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* KPI Radar Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {kpis.map((kpi) => (
              <Card key={kpi.label} className="bg-card border shadow-none">
                <CardContent className="pt-4 pb-3">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground font-medium">{kpi.label}</span>
                      <span
                        className={cn("text-xs font-semibold px-2 py-0.5 rounded-full", kpi.color)}
                      >
                        {kpi.value}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {activeTab === "brief" && (
            <div className="space-y-6">
              {/* Daily Brief & Priority Stream */}
              <Card className="shadow-none">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <Zap className="h-4 w-4 text-amber-500" />
                      Twin Priority Execution Queue
                    </span>
                    <Badge variant="secondary" className="text-xs">
                      {briefItems.length} Actions
                    </Badge>
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Assembled from overnight Signal Sweeps and cross-department telemetry
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {briefItems.map((item) => (
                    <div
                      key={item.id}
                      className={cn(
                        "p-3.5 rounded-lg border transition-all hover:border-primary/40",
                        item.status === "urgent"
                          ? "bg-red-500/5 border-red-500/20"
                          : "bg-muted/30 border-muted"
                      )}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center gap-2">
                            <h3 className="font-medium text-sm text-foreground">{item.title}</h3>
                            {item.status && (
                              <Badge
                                variant="outline"
                                className={cn(
                                  "text-[10px] px-1.5 py-0 uppercase font-semibold",
                                  item.status === "urgent"
                                    ? "bg-red-500/10 text-red-600 border-red-200"
                                    : "bg-amber-500/10 text-amber-600 border-amber-200"
                                )}
                              >
                                {item.status}
                              </Badge>
                            )}
                          </div>
                          {item.description && (
                            <p className="text-xs text-muted-foreground">{item.description}</p>
                          )}
                          {item.linkedEntity && (
                            <div className="text-[11px] text-muted-foreground pt-1 flex items-center gap-2">
                              <span className="font-medium text-foreground/80">
                                {item.linkedEntity.type}:
                              </span>
                              <span>{item.linkedEntity.name}</span>
                              {item.impactScore && (
                                <span className="ml-auto text-primary font-semibold">
                                  Impact: {item.impactScore}/100
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Governed Action Proposals */}
              <Card className="shadow-none border-primary/20 bg-primary/[0.01]">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-emerald-600" />
                    Human-in-the-Loop Action Proposals
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Autonomous agents have drafted these actions. No state is mutated without
                    explicit approval.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {actionProposals.map((prop) => (
                    <div
                      key={prop.id}
                      className="p-3.5 rounded-lg border bg-card flex items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-foreground">
                            {prop.title}
                          </span>
                          <Badge variant="secondary" className="text-[10px]">
                            {prop.role}
                          </Badge>
                        </div>
                        <p className="text-[11px] text-muted-foreground">
                          Confidence: {(prop.confidence * 100).toFixed(0)}% • Level:{" "}
                          {prop.governanceLevel}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {prop.status === "approved" ? (
                          <Badge className="bg-emerald-600 text-white text-xs">
                            Approved & Queued
                          </Badge>
                        ) : (
                          <Button
                            size="sm"
                            onClick={() => handleApproveProposal(prop.id)}
                            className="h-8 text-xs font-medium"
                          >
                            Approve & Execute
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "canvas" && (
            <Card className="shadow-none h-[420px] flex flex-col items-center justify-center text-center p-8 border-dashed">
              <Layers className="h-12 w-12 text-muted-foreground/40 mb-3" />
              <h3 className="text-base font-semibold text-foreground">Interactive Domain Canvas</h3>
              <p className="text-xs text-muted-foreground max-w-md mt-1 mb-4">
                Dynamic live canvas rendering multi-touch attribution, financial waterfalls, sprint
                kanban, and SLA breach timelines streamed via SSE.
              </p>
              <Button variant="outline" size="sm" className="text-xs">
                Open Fullscreen Department Canvas
              </Button>
            </Card>
          )}

          {activeTab === "governance" && (
            <Card className="shadow-none">
              <CardHeader>
                <CardTitle className="text-base">Governance Audit & Execution Policy</CardTitle>
                <CardDescription className="text-xs">
                  Rule R5 Enforced: Confidence never grants authority. All mutative actions pass
                  through @integratewise/govern.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-xs text-muted-foreground">
                <div className="p-3 bg-muted/40 rounded border flex items-center justify-between">
                  <span>
                    Policy Snapshot: <code>policy-v2-production</code>
                  </span>
                  <Badge variant="outline" className="text-emerald-600 border-emerald-300">
                    Active
                  </Badge>
                </div>
                <div className="p-3 bg-muted/40 rounded border flex items-center justify-between">
                  <span>Connector Access Level: Host-Controlled Read/Write Projections</span>
                  <Badge variant="outline">Strict</Badge>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right Rail: OWUI Agentic Copilot Chat */}
        <aside className="w-96 border-l bg-card flex flex-col shrink-0">
          <div className="p-4 border-b flex items-center justify-between bg-muted/20">
            <div className="flex items-center gap-2">
              <Bot className="h-4 w-4 text-primary" />
              <span className="font-semibold text-sm">Cognitive Twin Assistant</span>
            </div>
            <Badge variant="secondary" className="text-[10px]">
              OODA Loop Active
            </Badge>
          </div>

          {/* Chat Stream Area */}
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
                <span>Assembling Spine context & evaluating governance policies...</span>
              </div>
            )}
          </div>

          {/* Chat Input Bar */}
          <div className="p-3 border-t bg-card">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={promptInput}
                onChange={(e) => setPromptInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSendPrompt()}
                placeholder="Ask your Twin or command an action..."
                className="flex-1 bg-muted/50 border rounded-md px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary"
              />
              <Button size="icon" className="h-8 w-8 shrink-0" onClick={handleSendPrompt}>
                <Send className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
