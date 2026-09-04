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
  const { department, profile } = useDepartment();
  const currentSlug = department?.slug || profile?.projectionId || "founder";

  const [activeTab, setActiveTab] = useState<"brief" | "canvas" | "governance">("brief");
  const [promptInput, setPromptInput] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [messages, setMessages] = useState<
    Array<{ role: "user" | "assistant"; content: string; timestamp: string }>
  >([
    {
      role: "assistant",
      content:
        "Good morning! I've completed the overnight Signal Sweep across all operational domains. Live KPIs, governance proposals, and priority tasks are synchronized with Spine.",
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
      title: "Generate Q3 Financial Runway Forecast from QuickBooks Sync",
      role: "Finance Agent",
      confidence: 0.98,
      governanceLevel: "automatic",
      actionType: "generate_report",
      status: "approved",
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
      {/* OWUI Top Command & Context Assembly Header */}
      <header className="border-b bg-card px-6 py-4 flex flex-wrap items-center justify-between gap-4 shrink-0">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              {department?.name ?? "Executive"} Command Hub
            </h1>
            <Badge
              variant="outline"
              className="bg-primary/10 text-primary border-primary/20 flex items-center gap-1.5 py-0.5"
            >
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              Cognitive Twin Live
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Role Brief & Operations • Unified Spine Sync
          </p>
        </div>

        {/* View Switcher Tabs */}
        <div className="flex items-center gap-1 bg-muted/60 p-1 rounded-lg border text-xs font-medium">
          <button
            onClick={() => setActiveTab("brief")}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-md transition",
              activeTab === "brief"
                ? "bg-background text-foreground shadow-sm font-semibold"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Command Center
          </button>
          <button
            onClick={() => setActiveTab("canvas")}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-md transition",
              activeTab === "canvas"
                ? "bg-background text-foreground shadow-sm font-semibold"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Layers className="h-3.5 w-3.5" />
            Planning Canvas
          </button>
          <button
            onClick={() => setActiveTab("governance")}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-md transition",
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
          {activeTab === "brief" && (
            <div className="space-y-6">
              {/* Domain Specific Command Center */}
              {renderRoleDashboard()}

              {/* Governed Action Proposals */}
              <Card className="shadow-none border-primary/20 bg-primary/[0.01]">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-primary" />
                    Agentic Proposals (Governed by HITL)
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Autonomous proposals formulated by specialized role agents awaiting approval
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {actionProposals.map((prop) => (
                    <div
                      key={prop.id}
                      className="p-3 rounded-lg border bg-card flex items-center justify-between gap-4 text-xs"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-foreground">{prop.title}</span>
                          <Badge variant="outline" className="text-[10px]">
                            {prop.role}
                          </Badge>
                        </div>
                        <div className="text-[11px] text-muted-foreground flex items-center gap-3">
                          <span>Confidence: {(prop.confidence * 100).toFixed(0)}%</span>
                          <span>•</span>
                          <span className="capitalize">
                            {prop.governanceLevel.replace("_", " ")}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {prop.status === "approved" ? (
                          <Badge className="bg-emerald-500/15 text-emerald-600 border-emerald-500/20 text-[10px]">
                            Approved
                          </Badge>
                        ) : (
                          <Button
                            size="sm"
                            className="text-xs h-7 gap-1"
                            onClick={() => handleApproveProposal(prop.id)}
                          >
                            <CheckCircle2 className="h-3 w-3" />
                            Approve Action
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
