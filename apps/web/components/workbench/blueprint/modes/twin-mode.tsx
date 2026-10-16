"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Bot,
  Brain,
  CheckCircle2,
  Sparkles,
  FileText,
  ShieldCheck,
  RotateCw,
  FileCode,
  MessageSquare,
  Cpu,
  Network,
  Layers,
  Database,
  Send,
  Plus,
  Paperclip,
  Workflow,
  Globe,
  Radio,
  Zap,
  CornerDownLeft,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { TwinWorkSurface } from "@/components/workbench/surfaces/twin-work-surface";
import { TwinWorkbench } from "@/components/workbench/twin-workbench";
import { HostEnvironmentsView } from "@/components/platform/host-environments-view";
import { AgentRuntimeWiringPanel } from "@/components/iw/views/agent-runtime-wiring-panel";
import { RealAiModelsView } from "@/components/iw/views/ai-models-view";
import { CapabilityManagerPanel } from "@/components/platform/capability-manager-panel";
import { McpPoolPanel } from "@/components/platform/mcp-pool-panel";
import { PLATFORM_VIEWS } from "@/components/iw/views/platform";
import {
  createDefaultWorkSession,
  executeAndReconcileIntervention,
  resolveAccountRecord,
  resolveTenantConnectedEstate,
  type ReconciledExecutionReceipt,
} from "../tenant-work-continuity";

export interface TwinModeProps {
  selectedAccount?: string;
  tenantId?: string;
  reconciledReceipt?: ReconciledExecutionReceipt | null;
  onExecuteAndReconcile?: () => void;
  onOpenCanvas?: () => void;
  initialSubTab?: TwinWorkbenchTabId;
  className?: string;
}

export type TwinWorkbenchTabId =
  | "active-work"
  | "openwebui-chat"
  | "sessions-projects"
  | "agent-fleet"
  | "plans-goals"
  | "host-estate"
  | "artifacts-canvas"
  | "memory-continuity"
  | "capabilities-mcp"
  | "ai-models";

const TWIN_WORKBENCH_TABS: Array<{
  id: TwinWorkbenchTabId;
  label: string;
  icon: typeof Bot;
  badge?: string;
}> = [
  { id: "active-work", label: "Workbench", icon: Workflow, badge: "Live" },
  { id: "openwebui-chat", label: "Chat", icon: MessageSquare, badge: "Kimi-K3 / Hosts" },
  { id: "sessions-projects", label: "Sessions & Projects", icon: Layers, badge: "17 Caps" },
  { id: "agent-fleet", label: "Agents", icon: Cpu, badge: "13 Domains" },
  { id: "plans-goals", label: "Plans & Goals", icon: Brain, badge: "OODA" },
  { id: "host-estate", label: "Context & Knowledge", icon: Globe, badge: "10 Apps" },
  { id: "artifacts-canvas", label: "Artifacts & Canvas", icon: FileCode, badge: "4 Docs" },
  { id: "memory-continuity", label: "Memory & Continuity", icon: Database },
  { id: "capabilities-mcp", label: "Approvals & Execution", icon: ShieldCheck },
  { id: "ai-models", label: "Settings", icon: Radio },
];

interface PlanStep {
  id: string;
  title: string;
  status: "completed" | "in_progress" | "pending";
}

const STEPS: PlanStep[] = [
  { id: "s1", title: "Context collected from CRM, documents and tickets", status: "completed" },
  { id: "s2", title: "Renewal risks analyzed", status: "completed" },
  { id: "s3", title: "Expansion opportunities identified", status: "completed" },
  { id: "s4", title: "Preparing intervention plan", status: "in_progress" },
  { id: "s5", title: "Awaiting your review and approval", status: "pending" },
];

const ARTIFACTS = [
  { id: "art-1", title: "Renewal Analysis", pages: "12 pages", status: "Final", type: "pdf" },
  { id: "art-2", title: "Risk Assessment", pages: "6 pages", status: "Final", type: "pdf" },
  { id: "art-3", title: "Intervention Plan", pages: "Draft", status: "Review Required", type: "doc" },
  { id: "art-4", title: "Executive Summary", pages: "Draft", status: "Draft", type: "doc" },
];

const AGENT_ACTIVITIES = [
  {
    agent: "Context Assembly Agent",
    action: "Collected account context from CRM & tickets",
    time: "2m ago",
    status: "done",
  },
  {
    agent: "Account Success Agent",
    action: "Analyzed customer health score & usage drop",
    time: "5m ago",
    status: "done",
  },
  {
    agent: "Knowledge Agent",
    action: "Retrieved contract documents & Clause 14.2",
    time: "8m ago",
    status: "done",
  },
  {
    agent: "Evaluation Agent",
    action: "Validated SLA compliance & expansion capacity",
    time: "12m ago",
    status: "done",
  },
];

const HOST_MODELS = [
  {
    id: "moonshotai/kimi-k3",
    name: "Kimi-K3 (Workers AI Gateway)",
    host: "Cloudflare AI",
    badge: "reasoning_effort: max",
  },
  {
    id: "chatgpt-host-plugin",
    name: "ChatGPT (Host-Controlled Plugin)",
    host: "ChatGPT",
    badge: "Host Verified",
  },
  {
    id: "claude-3-5-sonnet-mcp",
    name: "Claude 3.5 Sonnet (MCP Host)",
    host: "Claude",
    badge: "200K Context",
  },
  {
    id: "perplexity-sonar-pro",
    name: "Perplexity Sonar Pro (Research Host)",
    host: "Perplexity",
    badge: "Deep Search",
  },
];

const TEN_CONNECTED_APPS = [
  { name: "Salesforce CRM", host: "Spine Network", bridge: "Direct + A2A" },
  { name: "Gmail / Workspace", host: "ChatGPT & Spine", bridge: "Host-Exposed" },
  { name: "Slack Enterprise", host: "Spine Network", bridge: "A2A Bridged" },
  { name: "Jira Cloud", host: "Claude & Spine", bridge: "A2A Bridged" },
  { name: "GitHub Enterprise", host: "ChatGPT / Cursor", bridge: "Host-Exposed" },
  { name: "Stripe Billing", host: "Spine Network", bridge: "A2A Bridged" },
  { name: "NetSuite ERP", host: "Spine Network", bridge: "A2A Bridged" },
  { name: "Zendesk Support", host: "Spine Network", bridge: "A2A Bridged" },
  { name: "HubSpot Marketing", host: "Perplexity & Spine", bridge: "A2A Bridged" },
  { name: "Notion & Coda", host: "Claude & Spine", bridge: "Host-Exposed" },
];

interface ChatTurn {
  id: string;
  role: "user" | "twin";
  author: string;
  model?: string;
  reasoningEffort?: "standard" | "high" | "max";
  reasoningTrace?: string;
  tools?: Array<{ name: string; status: "completed" | "running" }>;
  content: string;
  proposal?: {
    title: string;
    capability: string;
    status: string;
  };
}

const INITIAL_CHAT_TURNS: ChatTurn[] = [
  {
    id: "turn-1",
    role: "user",
    author: "You",
    content:
      "Check Acme Corp's renewal contract in Legal and cross-reference with their open Zendesk tickets and Stripe billing status. If ChatGPT isn't directly connected to NetSuite or Zendesk, bridge through Spine.",
  },
  {
    id: "turn-2",
    role: "twin",
    author: "Spine Twin",
    model: "moonshotai/kimi-k3",
    reasoningEffort: "max",
    reasoningTrace:
      "1. Resolving host capabilities: ChatGPT host has Gmail + GitHub bound. 2. Invoking Agent-to-Agent (A2A) bridge via Spine Fabric for Salesforce, Zendesk, Stripe, and Legal R2 Vault. 3. Synthesizing Operational Memory -> Canonical Spine projection.",
    tools: [
      { name: "env.AI.run('moonshotai/kimi-k3', { reasoning_effort: 'max' })", status: "completed" },
      { name: "A2A Bridge: ChatGPT ↔ Spine Fabric ↔ Legal R2 Vault (Clause 14.2)", status: "completed" },
      { name: "A2A Bridge: Spine Fabric ↔ Zendesk & Stripe Telemetry", status: "completed" },
    ],
    content:
      "I have bridged across all connected environments via the Spine Fabric:\n\n• **Salesforce & Stripe**: $1.2M ARR, 0 overdue invoices, renewal window at 45 days.\n• **Legal Contract (Clause 14.2)**: Requires EU data residency attestation (`eu-central-1`) prior to 24-month signature.\n• **Zendesk Support**: 1 open P2 ticket (#1049) linked to SSO provisioning, resolved in staging.\n\nWould you like me to dispatch the governed 24-month renewal addendum and notify Sarah Chen?",
    proposal: {
      title: "Execute 24-Month Renewal Addendum & EU Residency Attestation",
      capability: "crm.account.update + legal.contract.attest",
      status: "Ready for Governed Approval (Hermes Route B)",
    },
  },
];

export function TwinMode({
  selectedAccount = "Acme Corp",
  tenantId = "cust_zero_tenant",
  reconciledReceipt = null,
  onExecuteAndReconcile,
  onOpenCanvas,
  initialSubTab = "active-work",
  className,
}: TwinModeProps) {
  const [activeSubTab, setActiveSubTab] = useState<TwinWorkbenchTabId>(initialSubTab);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get("tab") as TwinWorkbenchTabId | null;
    if (tabParam && TWIN_WORKBENCH_TABS.some((t) => t.id === tabParam)) {
      setActiveSubTab(tabParam);
    }
  }, []);

  const accountRecord = resolveAccountRecord(selectedAccount);
  const tenantEstate = resolveTenantConnectedEstate(tenantId);

  const [steps, setSteps] = useState<PlanStep[]>(STEPS);
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [localReceipt, setLocalReceipt] = useState<ReconciledExecutionReceipt | null>(reconciledReceipt);
  const effectiveReceipt = reconciledReceipt ?? localReceipt;
  const isApproved = Boolean(effectiveReceipt);

  // OpenWebUI Chat state
  const [selectedModel, setSelectedModel] = useState<string>("moonshotai/kimi-k3");
  const [reasoningEffort, setReasoningEffort] = useState<"standard" | "high" | "max">("max");
  const [activeChannel, setActiveChannel] = useState<string>("renewal-acme-24m");
  const [chatInput, setChatInput] = useState<string>("");
  const [chatTurns, setChatTurns] = useState<ChatTurn[]>(INITIAL_CHAT_TURNS);

  const completedCount = steps.filter((s) => s.status === "completed").length;
  const progressPercent = Math.round((completedCount / steps.length) * 100);

  const handleApprovePlan = () => {
    const baseSession = createDefaultWorkSession(tenantId, accountRecord.account);
    const reconciled = executeAndReconcileIntervention(baseSession);
    setLocalReceipt(reconciled.reconciledReceipt);
    onExecuteAndReconcile?.();
    setSteps((prev) =>
      prev.map((s) =>
        s.id === "s4" || s.id === "s5" ? { ...s, status: "completed" } : s
      )
    );
    setReviewDialogOpen(false);
  };

  const handleSendChat = () => {
    const trimmed = chatInput.trim();
    if (!trimmed) return;
    const userTurn: ChatTurn = {
      id: `turn-u-${Date.now()}`,
      role: "user",
      author: "You",
      content: trimmed,
    };
    const twinTurn: ChatTurn = {
      id: `turn-t-${Date.now() + 1}`,
      role: "twin",
      author: "Spine Twin",
      model: selectedModel,
      reasoningEffort,
      reasoningTrace: `Executed via ${selectedModel} (reasoning_effort: ${reasoningEffort}). Bridged host context with Spine operational memory and verified tenant boundary (R20).`,
      tools: [
        {
          name: `env.AI.run('${selectedModel}', { reasoning_effort: '${reasoningEffort}' })`,
          status: "completed",
        },
        {
          name: "Spine Context Assembly: Cross-Domain BridgeKeys",
          status: "completed",
        },
      ],
      content: `Processed request across the connected host estate using **${selectedModel}** (\`reasoning_effort: ${reasoningEffort}\`). All 10 connected applications remain synchronized with canonical Spine memory.`,
      proposal: {
        title: `Governed Action Proposal: ${trimmed.slice(0, 48)}`,
        capability: "work.ooda.execute",
        status: "Queued in Governed Approvals",
      },
    };
    setChatTurns((prev) => [...prev, userTurn, twinTurn]);
    setChatInput("");
  };

  const MemoryContinuitySurface = PLATFORM_VIEWS["memory-continuity"];

  return (
    <div
      className={cn("space-y-6 p-6 max-w-7xl mx-auto w-full", className)}
      data-testid="twin-mode"
    >
      {/* ── Complete AI Workbench Sub-Navigation Bar ── */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/80 bg-card/90 p-2 shadow-xs">
        <div className="flex flex-wrap items-center gap-1" role="tablist" aria-label="AI Workbench Surfaces">
          {TWIN_WORKBENCH_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                data-testid={`twin-tab-${tab.id}`}
                onClick={() => setActiveSubTab(tab.id)}
                className={cn(
                  "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                  isActive
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <Icon className="size-3.5 shrink-0" />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span
                    className={cn(
                      "ml-1 rounded-full px-1.5 py-0.2 text-[10px] font-semibold",
                      isActive
                        ? "bg-primary-foreground/20 text-primary-foreground"
                        : "bg-primary/10 text-primary"
                    )}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 px-2">
          <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20 text-[10px]">
            Host Plugin Ready · ChatGPT · Claude · Perplexity · Cloud
          </Badge>
        </div>
      </div>

      {/* ── TAB 1: ACTIVE WORK & OODA (Default) ── */}
      {activeSubTab === "active-work" && (
        <div className="space-y-8">
          {/* Title Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border/80">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold tracking-tight text-foreground">
                  Renewal Planning — Active Work
                </h1>
                <Badge
                  variant="outline"
                  data-testid="twin-active-account-badge"
                  className="text-xs bg-primary/10 text-primary border-primary/20"
                >
                  Active Account: {accountRecord.account}
                </Badge>
                <Badge
                  variant="outline"
                  className={cn(
                    "text-xs font-semibold px-2.5 py-0.5",
                    isApproved
                      ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                      : "bg-indigo-500/10 text-indigo-600 border-indigo-500/20"
                  )}
                >
                  {isApproved ? "Approved & Completed" : "In Progress"}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                AI coordination, plans, agent work and artifacts · Tenant: {tenantEstate.organizationName}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setActiveSubTab("openwebui-chat")}
                className="h-8 text-xs font-medium gap-1.5"
              >
                <MessageSquare className="size-3.5 text-primary" />
                <span>Open AI Chat (Kimi-K3)</span>
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={onOpenCanvas}
                className="h-8 text-xs font-medium gap-1.5"
                data-testid="btn-open-canvas-from-twin"
              >
                <FileText className="size-3.5 text-primary" />
                <span>Open in Canvas</span>
              </Button>

              <Button
                size="sm"
                onClick={() => setReviewDialogOpen(true)}
                className="h-8 text-xs font-medium gap-1.5 bg-primary text-primary-foreground shadow-xs"
                data-testid="btn-review-plan"
              >
                <ShieldCheck className="size-3.5" />
                <span>{isApproved ? "View Receipt" : "Review Plan"}</span>
              </Button>
            </div>
          </div>

          {/* Two Column Layout (2/3 Active Work + 1/3 Agent Activity) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <Card className="p-6 bg-card/70 border-border/80 shadow-xs space-y-6">
                <div className="p-4 rounded-xl border border-indigo-500/20 bg-indigo-50/30 dark:bg-indigo-950/20 space-y-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
                    <Brain className="size-3.5" />
                    <span>Work Goal</span>
                  </span>
                  <p className="text-sm font-semibold text-foreground" data-testid="twin-work-goal">
                    Analyze renewal risks for {accountRecord.account} and prepare an intervention plan.
                  </p>
                </div>

                {/* Governed Evidence Retrieval, Risk Explanation & Proposed Intervention */}
                <div
                  className="rounded-xl border border-border/80 bg-background/70 p-4 space-y-3 text-xs"
                  data-testid="twin-evidence-proposal-card"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold uppercase tracking-wider text-muted-foreground">
                      Retrieved Source Evidence ({accountRecord.sourceProvider} · {accountRecord.externalRecordId})
                    </span>
                    <Badge variant="outline" className="text-[10px] bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
                      Governed Context Verified
                    </Badge>
                  </div>
                  <div className="space-y-1.5">
                    <p className="text-foreground font-medium" data-testid="twin-risk-explanation">
                      {accountRecord.riskSummary}
                    </p>
                    <p className="text-primary font-semibold" data-testid="twin-proposed-intervention">
                      Proposed Intervention: {accountRecord.recommendedIntervention}
                    </p>
                  </div>
                </div>

                {effectiveReceipt && (
                  <div
                    className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 space-y-2 text-xs"
                    data-testid="twin-reconciled-receipt"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                        <CheckCircle2 className="size-4" />
                        <span>Provider Readback &amp; Reconciled Execution Receipt</span>
                      </span>
                      <Badge className="bg-emerald-600 text-white font-mono text-[10px]">
                        {effectiveReceipt.receiptId}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                      <div>
                        <span className="text-muted-foreground">Source Readback: </span>
                        <span className="font-mono font-semibold text-foreground">
                          {effectiveReceipt.providerReadbackStatus} ({effectiveReceipt.sourceProvider})
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Reconciliation: </span>
                        <span className="font-mono font-semibold text-emerald-600">
                          {effectiveReceipt.reconciliationState}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span className="text-muted-foreground">Progress</span>
                    <span className="text-foreground font-bold">
                      {completedCount} / {steps.length} completed ({progressPercent}%)
                    </span>
                  </div>
                  <Progress value={progressPercent} className="h-2" />
                </div>

                <div className="space-y-2.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Execution Steps
                  </span>
                  <div className="space-y-2">
                    {steps.map((step) => {
                      const isDone = step.status === "completed";
                      const isCurrent = step.status === "in_progress";
                      return (
                        <div
                          key={step.id}
                          className={cn(
                            "flex items-center gap-3 p-3 rounded-lg border transition-all text-xs",
                            isDone && "bg-muted/30 border-border/60 text-foreground",
                            isCurrent &&
                              "bg-indigo-50/40 dark:bg-indigo-950/20 border-indigo-500/40 text-foreground ring-1 ring-indigo-500/30",
                            step.status === "pending" && "bg-muted/10 border-border/40 text-muted-foreground"
                          )}
                        >
                          <div className="shrink-0">
                            {isDone ? (
                              <CheckCircle2 className="size-4 text-emerald-600" />
                            ) : isCurrent ? (
                              <RotateCw className="size-4 text-indigo-600 animate-spin" />
                            ) : (
                              <div className="size-4 rounded-full border border-muted-foreground/40" />
                            )}
                          </div>
                          <span className={cn("font-medium flex-1", isDone && "line-through text-muted-foreground")}>
                            {step.title}
                          </span>
                          {isCurrent && (
                            <Badge variant="outline" className="text-[10px] bg-indigo-500/10 text-indigo-600 border-indigo-500/20">
                              Active
                            </Badge>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-border/60">
                  <Button
                    size="sm"
                    onClick={() => setReviewDialogOpen(true)}
                    className="h-8 text-xs font-medium gap-1.5 bg-primary text-primary-foreground"
                  >
                    <ShieldCheck className="size-3.5" />
                    <span>Review Plan</span>
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleApprovePlan}
                    data-testid="btn-approve-execute-hermes"
                    className="h-8 text-xs font-medium gap-1.5 border-emerald-500/40 text-emerald-600 hover:bg-emerald-500/10"
                  >
                    <CheckCircle2 className="size-3.5" />
                    <span>{isApproved ? "Re-Verify Source Provider" : "Approve & Execute via Hermes"}</span>
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={onOpenCanvas}
                    className="h-8 text-xs font-medium gap-1.5 text-primary"
                  >
                    <FileText className="size-3.5" />
                    <span>Open in Canvas</span>
                  </Button>
                </div>
              </Card>

              {/* Artifacts List */}
              <Card className="p-5 bg-card/60 border-border/80 shadow-xs">
                <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-1.5">
                  <FileCode className="size-4 text-primary" />
                  <span>Generated Artifacts</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {ARTIFACTS.map((art) => (
                    <div
                      key={art.id}
                      className="p-3 rounded-lg border border-border/80 bg-muted/30 flex items-center justify-between hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-center gap-2.5">
                        <FileText className="size-4 text-indigo-500" />
                        <div>
                          <p className="font-semibold text-foreground">{art.title}</p>
                          <p className="text-[11px] text-muted-foreground">{art.pages}</p>
                        </div>
                      </div>
                      <Badge
                        variant="outline"
                        className={cn(
                          "text-[10px] font-medium",
                          art.status === "Final" && "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
                          art.status === "Review Required" && "bg-amber-500/10 text-amber-600 border-amber-500/20",
                          art.status === "Draft" && "bg-muted text-muted-foreground"
                        )}
                      >
                        {art.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            {/* Right Column (1/3): Agent Activity Stream */}
            <div className="space-y-6">
              <Card className="p-4 bg-card/60 border-border/80 shadow-xs">
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5 mb-3">
                  <Bot className="size-3.5 text-indigo-500" />
                  <span>Agent Activity</span>
                </h3>
                <div className="space-y-3 text-xs">
                  {AGENT_ACTIVITIES.map((act) => (
                    <div key={act.agent} className="p-2.5 rounded-lg bg-muted/40 space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-indigo-600 dark:text-indigo-400">
                          {act.agent}
                        </span>
                        <span className="text-muted-foreground">{act.time}</span>
                      </div>
                      <p className="text-foreground text-[11px] leading-relaxed">{act.action}</p>
                      <div className="flex items-center gap-1 text-[10px] text-emerald-600 font-medium">
                        <CheckCircle2 className="size-2.5" />
                        <span>Completed</span>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </div>

          {/* Interactive OODA Intent Composer, DAG & Cryptographic Receipt Verifier */}
          <div className="pt-4 border-t border-border/60">
            <TwinWorkSurface />
          </div>
        </div>
      )}

      {/* ── TAB 2: OPENWEBUI AI CHAT & MULTI-HOST PLAYGROUND ── */}
      {activeSubTab === "openwebui-chat" && (
        <div
          className="grid grid-cols-1 lg:grid-cols-12 rounded-xl border border-border bg-background overflow-hidden min-h-[680px] shadow-xs"
          data-testid="openwebui-twin-surface"
        >
          {/* Left Sidebar: Sessions, Channels & 10 Connected Host Apps */}
          <div className="lg:col-span-3 border-r border-border bg-muted/20 flex flex-col justify-between p-3 space-y-4">
            <div className="space-y-4">
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-start gap-2 text-xs font-semibold"
                onClick={() =>
                  setChatTurns([
                    {
                      id: `turn-init-${Date.now()}`,
                      role: "twin",
                      author: "Spine Twin",
                      model: selectedModel,
                      reasoningEffort,
                      content:
                        "New governed AI session initialized. Connected to Spine Fabric and 10 enterprise applications across ChatGPT, Claude, Perplexity, and Cloud.",
                    },
                  ])
                }
              >
                <Plus className="size-3.5" />
                <span>New Twin Session</span>
              </Button>

              <div className="space-y-1">
                <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  Active Work Threads
                </p>
                {[
                  { id: "renewal-acme-24m", label: "# acme-24m-renewal", tag: "Kimi-K3" },
                  { id: "a2a-host-bridge", label: "# a2a-chatgpt-claude-bridge", tag: "A2A" },
                  { id: "triage-support", label: "# triage-support-escalations", tag: "Live" },
                  { id: "revops-forecast", label: "# q4-revops-forecast-model", tag: "Spine" },
                ].map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setActiveChannel(ch.id)}
                    className={cn(
                      "w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs transition-colors",
                      activeChannel === ch.id
                        ? "bg-primary/10 text-primary font-semibold"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    <span className="truncate">{ch.label}</span>
                    <Badge variant="outline" className="text-[9px] px-1.5 py-0">
                      {ch.tag}
                    </Badge>
                  </button>
                ))}
              </div>

              <div className="space-y-1.5 pt-2 border-t border-border/60">
                <div className="flex items-center justify-between px-2">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    10 Connected Apps (Host + Spine)
                  </p>
                  <Badge variant="secondary" className="text-[9px]">
                    A2A Active
                  </Badge>
                </div>
                <div className="space-y-1 max-h-60 overflow-y-auto pr-1">
                  {TEN_CONNECTED_APPS.map((app) => (
                    <div
                      key={app.name}
                      className="flex items-center justify-between rounded-md px-2 py-1.5 text-[11px] bg-card/60 border border-border/50"
                    >
                      <span className="font-medium text-foreground truncate">{app.name}</span>
                      <span className="text-[10px] text-emerald-600 font-medium">{app.bridge}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-indigo-500/20 bg-indigo-500/5 p-2.5 text-[11px] space-y-1">
              <div className="flex items-center gap-1.5 font-semibold text-indigo-600 dark:text-indigo-400">
                <Network className="size-3.5" />
                <span>Host-to-Host A2A Bridge</span>
              </div>
              <p className="text-muted-foreground leading-relaxed">
                Apps not directly bound to ChatGPT automatically route via Claude, Perplexity, or Spine Stateful Runtimes.
              </p>
            </div>
          </div>

          {/* Main OpenWebUI Chat & Reasoning Area */}
          <div className="lg:col-span-9 flex flex-col justify-between">
            {/* Top Model & Reasoning Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card/50 px-4 py-3">
              <div className="flex flex-wrap items-center gap-2">
                <label htmlFor="twin-model-select" className="text-xs font-semibold text-muted-foreground">
                  Model / Host:
                </label>
                <select
                  id="twin-model-select"
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  className="rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-semibold text-foreground"
                >
                  {HOST_MODELS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.badge})
                    </option>
                  ))}
                </select>

                <div className="flex items-center gap-1 rounded-lg border border-border bg-muted/30 p-0.5 text-[11px]">
                  <span className="px-2 text-muted-foreground font-medium">Reasoning:</span>
                  {(["standard", "high", "max"] as const).map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setReasoningEffort(level)}
                      className={cn(
                        "rounded-md px-2 py-0.5 font-semibold uppercase transition-colors",
                        reasoningEffort === level
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Badge variant="outline" className="font-mono text-[10px] bg-primary/5 text-primary">
                  Container: spineworkspace
                </Badge>
                <Badge variant="outline" className="text-[10px] bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
                  Canonical Memory Sync
                </Badge>
              </div>
            </div>

            {/* Chat Turns Stream */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5 max-h-[500px]">
              {chatTurns.map((turn) => (
                <div
                  key={turn.id}
                  className={cn(
                    "flex flex-col gap-2 max-w-3xl",
                    turn.role === "user" ? "ml-auto items-end" : "mr-auto items-start"
                  )}
                >
                  <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                    <span className="font-semibold text-foreground">{turn.author}</span>
                    {turn.model && (
                      <Badge variant="secondary" className="font-mono text-[10px]">
                        {turn.model}
                      </Badge>
                    )}
                    {turn.reasoningEffort && (
                      <Badge variant="outline" className="text-[10px]">
                        reasoning_effort: {turn.reasoningEffort}
                      </Badge>
                    )}
                  </div>

                  {turn.reasoningTrace && (
                    <div className="w-full rounded-lg border border-indigo-500/20 bg-indigo-500/5 p-3 text-xs text-muted-foreground space-y-1">
                      <div className="flex items-center gap-1.5 font-semibold text-indigo-600 dark:text-indigo-400 text-[11px]">
                        <Brain className="size-3.5" />
                        <span>Chain-of-Thought & Host Resolution</span>
                      </div>
                      <p className="leading-relaxed">{turn.reasoningTrace}</p>
                    </div>
                  )}

                  {turn.tools && turn.tools.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {turn.tools.map((tool, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-1.5 rounded-md border border-border bg-muted/40 px-2.5 py-1 text-[11px] font-mono text-muted-foreground"
                        >
                          <Workflow className="size-3 text-primary" />
                          <span>{tool.name}</span>
                          <CheckCircle2 className="size-3 text-emerald-600" />
                        </div>
                      ))}
                    </div>
                  )}

                  <div
                    className={cn(
                      "rounded-2xl px-4 py-3 text-xs leading-relaxed whitespace-pre-wrap",
                      turn.role === "user"
                        ? "bg-primary text-primary-foreground rounded-tr-sm"
                        : "bg-card border border-border text-foreground rounded-tl-sm shadow-2xs"
                    )}
                  >
                    {turn.content}
                  </div>

                  {turn.proposal && (
                    <Card className="w-full p-3.5 border-primary/30 bg-primary/5 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-primary">
                          <Sparkles className="size-3.5" />
                          <span>{turn.proposal.title}</span>
                        </div>
                        <Badge variant="outline" className="font-mono text-[10px]">
                          {turn.proposal.capability}
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between pt-1 border-t border-primary/10 text-[11px]">
                        <span className="text-muted-foreground flex items-center gap-1">
                          <CornerDownLeft className="size-3" />
                          {turn.proposal.status}
                        </span>
                        <Button
                          size="sm"
                          variant="default"
                          className="h-7 text-xs"
                          onClick={() => setReviewDialogOpen(true)}
                        >
                          Review & Approve
                        </Button>
                      </div>
                    </Card>
                  )}
                </div>
              ))}
            </div>

            {/* Bottom Prompt Composer */}
            <div className="border-t border-border bg-card/40 p-4">
              <div className="flex items-end gap-2 rounded-xl border border-border bg-background p-2 shadow-2xs">
                <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground shrink-0">
                  <Paperclip className="size-4" />
                </Button>
                <textarea
                  rows={2}
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSendChat();
                    }
                  }}
                  placeholder="Ask Spine Twin across ChatGPT, Claude, Perplexity, or Kimi-K3 (all 10 connected apps bridged via Spine)..."
                  className="flex-1 resize-none bg-transparent text-xs outline-none placeholder:text-muted-foreground py-1.5"
                />
                <Button
                  size="sm"
                  onClick={handleSendChat}
                  disabled={!chatInput.trim()}
                  className="h-8 gap-1.5 text-xs shrink-0"
                >
                  <Send className="size-3.5" />
                  <span>Run</span>
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── TAB 3: CONTEXT & KNOWLEDGE (GOVERNED RETRIEVAL + HOST ESTATE) ── */}
      {activeSubTab === "host-estate" && (
        <div className="space-y-6">
          {/* Governed Context & Evidence Retrieval Panel */}
          <Card
            className="p-6 border-border/80 bg-card/80 space-y-4"
            data-testid="twin-governed-retrieval-panel"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-foreground">
                  Governed Context Retrieval — {accountRecord.account} ({accountRecord.externalRecordId})
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Tenant-scoped evidence assembled from {accountRecord.sourceProvider}, Zendesk Support, and Legal R2 Vault for {tenantEstate.organizationName}.
                </p>
              </div>
              <Badge variant="outline" className="text-xs bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
                R20 Tenant Verified ({tenantEstate.tenantId})
              </Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="rounded-lg border border-border bg-background/70 p-3.5 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-foreground">{accountRecord.sourceProvider}</span>
                  <Badge variant="secondary" className="font-mono text-[10px]">{accountRecord.externalRecordId}</Badge>
                </div>
                <p className="text-muted-foreground">
                  ARR: <strong className="text-foreground">{accountRecord.arr}</strong> · Health: <strong className="text-foreground">{accountRecord.healthScore} ({accountRecord.health})</strong> · Renewal: {accountRecord.renewal}
                </p>
              </div>
              <div className="rounded-lg border border-border bg-background/70 p-3.5 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-foreground">Zendesk Support Telemetry</span>
                  <Badge variant="secondary" className="font-mono text-[10px]">{accountRecord.openTickets} Open</Badge>
                </div>
                <p className="text-muted-foreground">
                  {accountRecord.criticalTickets} critical SLA tickets flagged prior to renewal window. Stakeholder: {accountRecord.owner}.
                </p>
              </div>
              <div className="rounded-lg border border-border bg-background/70 p-3.5 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-foreground">Legal R2 Contract Vault</span>
                  <Badge variant="secondary" className="font-mono text-[10px]">Verified</Badge>
                </div>
                <p className="text-muted-foreground">
                  {accountRecord.contractClause}
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6 border-primary/20 bg-gradient-to-r from-indigo-500/5 via-background to-emerald-500/5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <Badge variant="outline" className="mb-2 text-[10px] font-semibold uppercase text-primary border-primary/30">
                  Plugin Marketplace & Zero-Friction Host Deployment
                </Badge>
                <h2 className="text-lg font-bold text-foreground">
                  Host-Controlled Environment & Agent-to-Agent (A2A) Spine Bridge
                </h2>
                <p className="text-xs text-muted-foreground max-w-3xl mt-1">
                  Packaged as a one-click plugin on the Plugin Marketplace. Tenant infrastructure is pre-provisioned so user onboarding happens automatically in the backend while the UI renders directly on top of ChatGPT, Claude, Perplexity, or Cloud.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge className="bg-emerald-600 text-white text-xs">10 / 10 Apps Accessible</Badge>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 pt-2">
              {[
                {
                  host: "ChatGPT Host",
                  desc: "Plugin UI overlays directly on ChatGPT. Missing app bindings bridge via Spine A2A.",
                  status: "Connected",
                },
                {
                  host: "Claude Host (MCP)",
                  desc: "Interactive Artifacts & MCP server bound to canonical Spine entities.",
                  status: "Connected",
                },
                {
                  host: "Perplexity Host",
                  desc: "All Perplexity connectors & deep research streams accessible in one workspace.",
                  status: "Connected",
                },
                {
                  host: "Cloud / Kimi-K3 Runtime",
                  desc: "ADKs, Stateful Run, and Cloudflare Workers AI (moonshotai/kimi-k3) with max reasoning.",
                  status: "Active",
                },
              ].map((item) => (
                <div key={item.host} className="rounded-lg border border-border bg-card p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-foreground">{item.host}</span>
                    <Badge variant="outline" className="text-[10px] text-emerald-600 border-emerald-500/20 bg-emerald-500/10">
                      {item.status}
                    </Badge>
                  </div>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </Card>

          <HostEnvironmentsView />
        </div>
      )}

      {/* ── TAB 4: AGENT FLEET & TENANT BRAIN ── */}
      {activeSubTab === "agent-fleet" && (
        <div className="space-y-6">
          <AgentRuntimeWiringPanel domainId="twin" viewId="agent-fleet" />
          <div className="rounded-xl border border-border overflow-hidden">
            <TwinWorkbench onOpenSharedCanvas={onOpenCanvas} />
          </div>
        </div>
      )}

      {/* ── TAB 5: APPROVALS & EXECUTION (GOVERNED PIPELINE + CAPABILITIES & MCP) ── */}
      {activeSubTab === "capabilities-mcp" && (
        <div className="space-y-8">
          <Card
            className="p-6 border-border/80 bg-card/80 space-y-4"
            data-testid="twin-approvals-execution-pipeline"
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-foreground">
                  Governed Approval, Hermes Dispatch &amp; Provider Readback — {accountRecord.account}
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Capability → Governance → Hermes → {accountRecord.sourceProvider} ({accountRecord.externalRecordId}) → Provider Readback → Reconciled Receipt
                </p>
              </div>
              <Button
                size="sm"
                onClick={handleApprovePlan}
                data-testid="btn-approve-dispatch-hermes"
                className="bg-emerald-600 hover:bg-emerald-700 text-white gap-1.5 text-xs"
              >
                <ShieldCheck className="size-3.5" />
                <span>{effectiveReceipt ? "Re-Verify Provider Readback" : "Approve, Dispatch & Verify Readback"}</span>
              </Button>
            </div>

            <div className="rounded-lg border border-border bg-background/70 p-4 space-y-2 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-foreground">
                  Action Proposal: {accountRecord.recommendedIntervention}
                </span>
                <Badge variant="outline" className="font-mono text-[10px]">
                  cs.renewal.intervene + legal.contract.attest
                </Badge>
              </div>
              <p className="text-muted-foreground">
                Target Record: <code className="font-mono text-primary">{accountRecord.externalRecordId}</code> in {accountRecord.sourceProvider} · Policy Gate: <strong className="text-emerald-600">Policy G-2026-CS</strong>
              </p>
            </div>

            {effectiveReceipt && (
              <div
                className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 space-y-2 text-xs"
                data-testid="approvals-reconciled-receipt"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-emerald-700 dark:text-emerald-400">
                    Reconciled Execution Receipt: {effectiveReceipt.receiptId}
                  </span>
                  <Badge className="bg-emerald-600 text-white text-[10px]">
                    {effectiveReceipt.providerReadbackStatus}
                  </Badge>
                </div>
                <p className="text-muted-foreground">
                  Work ID: <code className="font-mono">{effectiveReceipt.workId}</code> · Provider: <strong>{effectiveReceipt.sourceProvider}</strong> ({effectiveReceipt.externalRecordId}) · State: <strong>{effectiveReceipt.reconciliationState}</strong>
                </p>
              </div>
            )}
          </Card>

          <div className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">Governed Capability Fabric</h2>
            <CapabilityManagerPanel />
          </div>
          <div className="space-y-3 pt-6 border-t border-border">
            <h2 className="text-lg font-bold text-foreground">Unified MCP Server & Tool Pool</h2>
            <McpPoolPanel />
          </div>
        </div>
      )}

      {/* ── TAB 6: AI MODELS & GATEWAY ── */}
      {activeSubTab === "ai-models" && (
        <div className="space-y-6">
          <Card className="p-4 border-primary/20 bg-primary/5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Zap className="size-5 text-primary shrink-0" />
              <div>
                <h3 className="text-sm font-bold text-foreground">
                  Cloudflare Workers AI & Gateway Binding: moonshotai/kimi-k3
                </h3>
                <p className="text-xs text-muted-foreground">
                  Configured with <code className="font-mono text-primary">reasoning_effort: &quot;max&quot;</code> through governed account gateway routing — no secret keys exposed in client code.
                </p>
              </div>
            </div>
            <Badge variant="outline" className="font-mono text-xs bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
              env.AI.run(&apos;moonshotai/kimi-k3&apos;) Ready
            </Badge>
          </Card>
          <RealAiModelsView />
        </div>
      )}

      {/* ── TAB: MEMORY & CONTINUITY ── */}
      {activeSubTab === "memory-continuity" && (
        <div className="space-y-6">
          <MemoryContinuitySurface />
        </div>
      )}

      {/* ── TAB: SESSIONS & PROJECTS + 17 TWIN CAPABILITIES (TWN-01..TWN-17) ── */}
      {activeSubTab === "sessions-projects" && (
        <div className="space-y-6" data-testid="twin-sessions-projects">
          <Card className="p-6 border-border/80 bg-card/70 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-foreground">Persistent Sessions, Project Spaces & 17 Twin Capabilities</h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Multi-turn conversation threads, project workspaces, and canonical Twin capabilities (TWN-01 through TWN-17).
                </p>
              </div>
              <Badge variant="outline" className="text-xs bg-primary/10 text-primary border-primary/20">
                17 / 17 Twin Capabilities Active
              </Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              {[
                { code: "TWN-01", name: "Multi-turn Conversation & Project Spaces", tab: "Chat · Sessions & Projects" },
                { code: "TWN-02", name: "Role & Context-Aware Reasoning", tab: "Chat · Context & Knowledge" },
                { code: "TWN-03", name: "Work Decomposition & Structured Plans", tab: "Workbench · Plans & Goals" },
                { code: "TWN-04", name: "Specialized Domain Agent Orchestration", tab: "Workbench · Agents" },
                { code: "TWN-05", name: "Governed Tool & Connector Invocation", tab: "Workbench · Approvals" },
                { code: "TWN-06", name: "Artifact Generation & Co-Editing", tab: "Artifacts & Canvas" },
                { code: "TWN-07", name: "Approval & Policy Gate Preparation", tab: "Approvals & Execution" },
                { code: "TWN-08", name: "Personal & Workspace Memory Continuity", tab: "Memory & Continuity" },
                { code: "TWN-09", name: "Cross-Mode Handoff (Table / Canvas / Graph)", tab: "Workbench · Artifacts" },
                { code: "TWN-10", name: "Proactive Signal & Risk Surfacing", tab: "Chat · Workbench · Home" },
                { code: "TWN-11", name: "Meeting, Email & Communication Synthesis", tab: "Chat · Context & Knowledge" },
                { code: "TWN-12", name: "KPI, Forecast & Scenario Analysis", tab: "Workbench · Analytics" },
                { code: "TWN-13", name: "Knowledge Retrieval & Grounded Answers", tab: "Chat · Context & Knowledge" },
                { code: "TWN-14", name: "Automation & Workflow Authoring Assistance", tab: "Workbench · Automations" },
                { code: "TWN-15", name: "Execution Verification & Outcome Review", tab: "Approvals · Plans & Goals" },
                { code: "TWN-16", name: "Model, Tool & Memory Preference Control", tab: "Settings · Profile" },
                { code: "TWN-17", name: "Human-AI Handoff & Collaborative Checkpoints", tab: "Workbench · My Work" },
              ].map((cap) => (
                <div key={cap.code} className="rounded-lg border border-border/80 bg-background/70 p-3 space-y-1">
                  <div className="flex items-center justify-between">
                    <Badge variant="secondary" className="font-mono text-[10px]">
                      {cap.code}
                    </Badge>
                    <span className="text-[10px] text-emerald-600 font-semibold">Ready</span>
                  </div>
                  <p className="font-semibold text-foreground">{cap.name}</p>
                  <p className="text-[11px] text-muted-foreground">{cap.tab}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* ── TAB: PLANS & GOALS (OODA MATRIX) ── */}
      {activeSubTab === "plans-goals" && (
        <div className="space-y-6" data-testid="twin-plans-goals">
          <Card className="p-6 border-border/80 bg-card/70 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-foreground">Structured Plans, Milestones & OODA Loop Matrix</h2>
                <p className="text-xs text-muted-foreground">
                  Observe → Orient → Decide → Act → Verify across all 13 Spine domains.
                </p>
              </div>
              <Button size="sm" onClick={() => setReviewDialogOpen(true)}>
                Review Active Plan
              </Button>
            </div>
            <TwinWorkSurface />
          </Card>
        </div>
      )}

      {/* ── TAB: ARTIFACTS & CANVAS ── */}
      {activeSubTab === "artifacts-canvas" && (
        <div className="space-y-6" data-testid="twin-artifacts-canvas">
          <Card className="p-6 border-border/80 bg-card/70 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-foreground">Generated Artifacts & Shared Canvas Outputs</h2>
                <p className="text-xs text-muted-foreground">
                  Reports, tables, canvases, drafts, and structured outputs co-authored with Spine Twin.
                </p>
              </div>
              <Button size="sm" variant="outline" onClick={onOpenCanvas}>
                Open Interactive Canvas
              </Button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {ARTIFACTS.map((art) => (
                <div
                  key={art.id}
                  className="p-4 rounded-lg border border-border/80 bg-muted/30 flex items-center justify-between"
                >
                  <div className="flex items-center gap-2.5">
                    <FileText className="size-4 text-indigo-500" />
                    <div>
                      <p className="font-semibold text-foreground">{art.title}</p>
                      <p className="text-[11px] text-muted-foreground">{art.pages}</p>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-[10px]">
                    {art.status}
                  </Badge>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* Governed Review Dialog */}
      <Dialog open={reviewDialogOpen} onOpenChange={setReviewDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <ShieldCheck className="size-5 text-indigo-500" />
              <span>Governed Review: Renewal Plan Intervention</span>
            </DialogTitle>
            <DialogDescription className="text-xs">
              Review and authorize the intervention playbook for Acme Corp ($1.2M ARR).
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-2 text-xs">
            <div className="p-3 rounded-lg border border-border bg-muted/30 space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Target Account:</span>
                <span className="font-semibold text-foreground">Acme Corp ($1.2M ARR)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Action Type:</span>
                <span className="font-mono text-primary font-medium">customer_success.intervention</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Governance Boundary:</span>
                <span className="text-emerald-600 font-semibold">Policy G-2026: Approved</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Execution Receipt:</span>
                <span className="font-mono text-[11px] text-muted-foreground">
                  {isApproved ? "receipt_exe_9f82d1c04a7b" : "Pending Human Signoff"}
                </span>
              </div>
            </div>

            <p className="text-muted-foreground text-[11px]">
              Authorizing this step triggers the Context Assembly Agent to update the Canvas document and notify stakeholder Sarah Chen.
            </p>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => setReviewDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleApprovePlan}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              <CheckCircle2 className="size-3.5 mr-1" />
              <span>Approve & Execute</span>
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
