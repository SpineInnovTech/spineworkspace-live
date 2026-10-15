"use client";

/**
 * Twin Workbench — First-Class AI Operating Surface (L3)
 *
 * "The sidebar can assist. The Twin should work."
 * Spine Twin is not a chat sidebar; it is the context-aware AI counterpart
 * operating with its own work-centric environment, goal manager, planning DAG,
 * memory continuity, and specialized sub-agent orchestration (Spine Schema Agent,
 * Adaptive Autotuner, Domain Specialist Agent, Triage Bot, Context Assembly & Discovery, Hermes).
 */

import { useState, useCallback } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Bot,
  Brain,
  Target,
  ShieldCheck,
  Play,
  CheckCircle2,
  AlertCircle,
  Clock,
  ChevronRight,
  Layers,
  FileText,
  Sparkles,
  Activity,
  Workflow,
  Users,
  Database,
  ArrowRight,
  RefreshCw,
  Cpu,
  Compass,
  BookOpen,
  Library,
  SlidersHorizontal,
  Lock,
} from "lucide-react";
import type {
  TwinGoal,
  TwinPlanStep,
  TwinSpecializedAgent,
  TwinBusinessContextItem,
} from "@spineworkspace/contracts";

const TWIN_NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: Compass, badge: "Live" },
  { id: "my_twin", label: "My Twin", icon: Bot },
  { id: "sessions", label: "Agent Sessions", icon: Cpu, badge: "3 Active" },
  { id: "active_work", label: "Active Work", icon: Workflow, badge: "2 In Flight" },
  { id: "plans", label: "Plans", icon: Target },
  { id: "skills", label: "Skills", icon: Sparkles },
  { id: "capabilities", label: "Capabilities", icon: KeyIcon },
  { id: "agent_teams", label: "Agent Teams", icon: Users, badge: "6 Agents" },
  { id: "memory", label: "Memory", icon: Brain },
  { id: "knowledge", label: "Knowledge", icon: BookOpen },
  { id: "artifacts", label: "Artifacts", icon: FileText, badge: "4 New" },
  { id: "activity", label: "Activity", icon: Activity },
];

function KeyIcon(props: React.ComponentProps<typeof Bot>) {
  return <Lock {...props} />;
}

const DEFAULT_GOAL: TwinGoal = {
  id: "goal_renewal_acme_2026",
  title: "Improve Customer Renewal Health & Execute 24-Month Agreement",
  description:
    "Assemble Acme Corp account telemetry, resolve Clause 14.2 data sovereignty prerequisites, draft commercial schedule, and submit for governed Hermes execution.",
  owner: "Human Authority (Delegated to Spine Twin)",
  targetEntityRef: "account:acme_corp",
  status: "in_progress",
  priority: "p0",
  startedAt: "10 minutes ago",
};

const DEFAULT_CONTEXT_ITEMS: TwinBusinessContextItem[] = [
  {
    id: "ctx-1",
    category: "account",
    title: "Acme Corp (Enterprise)",
    detail: "Spine Fabric Account Anchor · Active Seats & Health Score grounded in source systems",
    source: "Salesforce CRM & Stripe",
    authorityRef: "spine.account:acc_acme_01",
  },
  {
    id: "ctx-2",
    category: "risk",
    title: "Clause 14.2 Sovereignty Review",
    detail: "Customer requires regional data residency guarantee in eu-central-1 before signing extension.",
    source: "Legal Risk Register",
    authorityRef: "legal.obligation:obl_sov_142",
  },
  {
    id: "ctx-3",
    category: "document",
    title: "Master Services Agreement PDF",
    detail: "Governed R2 Vault storage · SHA-256 integrity verified · Clauses 14.2 & 19.1 tagged",
    source: "R2 Object Storage Vault",
    authorityRef: "r2://spine-documents/contracts/master-agreement.pdf",
  },
  {
    id: "ctx-4",
    category: "signal",
    title: "Signal sig_rev_90d_renewal",
    detail: "Stage: Negotiation · Days in stage: 8 · Win Probability: 85% · CSAT: 4.8/5.0",
    source: "Spine Signal Engine",
    authorityRef: "spine.signal:sig_rev_90d_renewal",
  },
];

const DEFAULT_STEPS: TwinPlanStep[] = [
  {
    stepNumber: 1,
    id: "step-1",
    title: "Gather account telemetry & contractual context from Spine Fabric",
    assignedAgent: "context_assembly_agent",
    status: "completed",
    outputSummary: "Assembled 14 operational records across Salesforce, Stripe, and Zendesk via active context bundle.",
  },
  {
    stepNumber: 2,
    id: "step-2",
    title: "Identify contract renewal risks & clause dependencies",
    assignedAgent: "triage_bot",
    status: "completed",
    outputSummary: "Clause 14.2 sovereignty clause tagged. No unmitigated payment risks identified.",
  },
  {
    stepNumber: 3,
    id: "step-3",
    title: "Prepare 24-Month renewal intervention proposal & update Canvas document",
    assignedAgent: "domain_specialist_agent",
    status: "completed",
    outputSummary: "Generated 24-month renewal addendum and synchronized live table projection.",
  },
  {
    stepNumber: 4,
    id: "step-4",
    title: "Request human executive approval for Route B execution",
    assignedAgent: "spine_twin",
    status: "awaiting_approval",
    policyRef: "dec_approve_24m_renewal",
    actionRef: "crm.account.update",
  },
  {
    stepNumber: 5,
    id: "step-5",
    title: "Execute authorized contract signing & receipt chaining via Hermes",
    assignedAgent: "hermes_runtime",
    status: "pending",
    actionRef: "crm.deal.close",
  },
];

const SPECIALIZED_AGENTS: TwinSpecializedAgent[] = [
  {
    id: "ag-twin",
    name: "Spine Twin (Lead Counterpart)",
    role: "spine_twin",
    status: "running",
    currentTask: "Orchestrating Renewal Goal DAG & Human Approval Gateway",
    governanceBoundary: "Delegated Executive Context",
    lastActive: "Just now",
  },
  {
    id: "ag-schema",
    name: "Spine Schema Agent",
    role: "spine_schema_agent",
    status: "idle",
    currentTask: "Validating BridgeKeys & Neon relational foreign keys",
    governanceBoundary: "Schema Canon & Projection Contracts",
    lastActive: "2m ago",
  },
  {
    id: "ag-autotune",
    name: "Adaptive Autotuner",
    role: "adaptive_autotuner",
    status: "idle",
    currentTask: "Monitoring Route A vs Route B latency & cost tradeoffs",
    governanceBoundary: "Execution Path Optimization",
    lastActive: "4m ago",
  },
  {
    id: "ag-triage",
    name: "Triage Bot",
    role: "triage_bot",
    status: "idle",
    currentTask: "Ranking incoming telemetry signals against KPI thresholds",
    governanceBoundary: "Signal Priority Matrix",
    lastActive: "1m ago",
  },
  {
    id: "ag-assembly",
    name: "Context Assembly & Discovery Agent",
    role: "context_assembly_agent",
    status: "idle",
    currentTask: "Synthesizing multimodal R2 documents and vector embeddings",
    governanceBoundary: "Permitted Host Estate Scope",
    lastActive: "3m ago",
  },
  {
    id: "ag-hermes",
    name: "Hermes Execution Runtime",
    role: "hermes_runtime",
    status: "idle",
    currentTask: "Standing by for cryptographic Route B execution receipt signing",
    governanceBoundary: "Governed Capability Enforcement",
    lastActive: "5m ago",
  },
];

export interface TwinWorkbenchProps {
  onSwitchToHumanWorkbench?: () => void;
  onOpenSharedCanvas?: () => void;
}

export function TwinWorkbench({
  onSwitchToHumanWorkbench,
  onOpenSharedCanvas,
}: TwinWorkbenchProps) {
  const [activeTab, setActiveTab] = useState("overview");
  const [steps, setSteps] = useState<TwinPlanStep[]>(DEFAULT_STEPS);
  const [executionReceipt, setExecutionReceipt] = useState<{
    receiptId: string;
    action: string;
    policy: string;
    timestamp: string;
  } | null>(null);

  const handleApproveAndExecute = useCallback(() => {
    const receipt = {
      receiptId: `rcp_hermes_twin_${Date.now().toString(36)}`,
      action: "crm.account.update",
      policy: "dec_approve_24m_renewal",
      timestamp: new Date().toLocaleTimeString(),
    };
    setExecutionReceipt(receipt);
    setSteps((prev) =>
      prev.map((step) => {
        if (step.stepNumber === 4) return { ...step, status: "completed", receiptId: receipt.receiptId };
        if (step.stepNumber === 5) return { ...step, status: "completed", receiptId: receipt.receiptId, outputSummary: "Hermes executed Route B writeback and chained cryptographic receipt." };
        return step;
      })
    );
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      {/* ── Top Workspace Operating Switcher ── */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border/80 px-4 py-3 bg-muted/20">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600/10 text-indigo-600 dark:text-indigo-400">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold tracking-tight">Twin Workbench</h1>
              <Badge className="bg-indigo-600/15 text-indigo-600 dark:text-indigo-400 border-0 text-[10px] font-mono">
                L3 AI Operations
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              Autonomous AI Counterpart & Agentic Work Operating Environment
            </p>
          </div>
        </div>

        {/* Operating Surface Switcher (Human vs Twin) */}
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-border bg-muted/40 p-0.5 text-xs">
            <button
              onClick={onSwitchToHumanWorkbench}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              <Users className="w-3.5 h-3.5" />
              Human Workbench (L1)
            </button>
            <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-md font-semibold bg-background text-foreground shadow-xs">
              <Bot className="w-3.5 h-3.5 text-indigo-500" />
              Twin Workbench (L3)
            </button>
          </div>

          {/* Spine Fabric live pill */}
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border bg-emerald-500/5 border-emerald-500/20 text-emerald-600 dark:text-emerald-400">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Spine Fabric Context
          </div>

          {onOpenSharedCanvas && (
            <Button
              size="sm"
              variant="outline"
              onClick={onOpenSharedCanvas}
              className="h-8 text-xs gap-1.5"
            >
              <FileText className="w-3.5 h-3.5" />
              Shared Canvas
            </Button>
          )}
        </div>
      </header>

      {/* ── Main Workspace Body ── */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Navigation Rail */}
        <aside className="w-56 flex-shrink-0 border-r border-border/70 bg-card/50 p-2 space-y-1">
          <div className="px-2 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Twin Operating Rails
          </div>
          {TWIN_NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "flex items-center justify-between w-full px-2.5 py-2 rounded-lg text-xs font-medium transition-colors text-left",
                activeTab === item.id
                  ? "bg-indigo-600/10 text-indigo-600 dark:text-indigo-400 font-semibold"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <div className="flex items-center gap-2">
                <item.icon className="w-4 h-4 flex-shrink-0" />
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-muted text-muted-foreground font-mono">
                  {item.badge}
                </span>
              )}
            </button>
          ))}
        </aside>

        {/* Center Twin Operating Canvas */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 max-w-5xl">
          {/* Active Goal Header Card */}
          <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  Active Goal
                </span>
                <Badge variant="outline" className="text-[10px] uppercase font-mono px-1.5 text-red-500 border-red-500/30">
                  {DEFAULT_GOAL.priority}
                </Badge>
              </div>
              <span className="text-xs text-muted-foreground">{DEFAULT_GOAL.owner}</span>
            </div>
            <h2 className="text-lg font-bold text-foreground mb-1">{DEFAULT_GOAL.title}</h2>
            <p className="text-xs text-muted-foreground leading-relaxed">{DEFAULT_GOAL.description}</p>
          </div>

          {/* Business Context Panel (from Spine Fabric) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-primary" />
                <h3 className="text-sm font-semibold text-foreground">Governed Business Context</h3>
              </div>
              <span className="text-xs text-muted-foreground">Source: Spine Fabric (Neon + D1 + R2)</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {DEFAULT_CONTEXT_ITEMS.map((item) => (
                <div
                  key={item.id}
                  className="p-3 rounded-lg border border-border/80 bg-card hover:border-primary/40 transition-all text-xs"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-foreground">{item.title}</span>
                    <Badge variant="secondary" className="text-[9px] uppercase px-1 py-0">
                      {item.category}
                    </Badge>
                  </div>
                  <p className="text-muted-foreground text-[11px] mb-2">{item.detail}</p>
                  <div className="flex items-center justify-between text-[10px] text-muted-foreground pt-1 border-t border-border/40">
                    <span>{item.source}</span>
                    <code className="text-primary/80">{item.authorityRef}</code>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Agent Execution Plan DAG */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Workflow className="w-4 h-4 text-primary" />
                <h3 className="text-sm font-semibold text-foreground">Agent Execution Plan DAG</h3>
              </div>
              <span className="text-xs text-muted-foreground">5 Steps · Goal Directed</span>
            </div>

            <div className="space-y-2.5">
              {steps.map((step) => {
                const isCompleted = step.status === "completed";
                const isAwaiting = step.status === "awaiting_approval";
                return (
                  <div
                    key={step.id}
                    className={cn(
                      "p-3 rounded-lg border transition-all text-xs flex items-start gap-3",
                      isCompleted
                        ? "border-emerald-500/20 bg-emerald-500/5 text-foreground"
                        : isAwaiting
                          ? "border-amber-500/30 bg-amber-500/5 text-foreground ring-1 ring-amber-500/20"
                          : "border-border/80 bg-card text-muted-foreground"
                    )}
                  >
                    <div
                      className={cn(
                        "flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold mt-0.5",
                        isCompleted
                          ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400"
                          : isAwaiting
                            ? "bg-amber-500/20 text-amber-600 dark:text-amber-400"
                            : "bg-muted text-muted-foreground"
                      )}
                    >
                      {isCompleted ? <CheckCircle2 className="w-3.5 h-3.5" /> : step.stepNumber}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center justify-between gap-1 mb-1">
                        <span className="font-semibold text-foreground">{step.title}</span>
                        <div className="flex items-center gap-1.5">
                          <Badge variant="outline" className="text-[9px] font-mono px-1">
                            {step.assignedAgent}
                          </Badge>
                          <Badge
                            className={cn(
                              "text-[9px] border-0 px-1.5 py-0 capitalize",
                              isCompleted
                                ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                                : isAwaiting
                                  ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                                  : "bg-muted text-muted-foreground"
                            )}
                          >
                            {step.status.replace("_", " ")}
                          </Badge>
                        </div>
                      </div>

                      {step.outputSummary && (
                        <p className="text-[11px] text-muted-foreground mt-1">{step.outputSummary}</p>
                      )}

                      {isAwaiting && (
                        <div className="mt-2.5 pt-2 border-t border-amber-500/20 flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[11px] font-medium text-amber-600 dark:text-amber-400">
                            Human sign-off required by policy: <code>{step.policyRef}</code>
                          </span>
                          <Button
                            size="sm"
                            onClick={handleApproveAndExecute}
                            className="h-7 text-xs bg-amber-600 hover:bg-amber-700 text-white font-medium gap-1"
                          >
                            <ShieldCheck className="w-3.5 h-3.5" />
                            Approve & Execute via Hermes
                          </Button>
                        </div>
                      )}

                      {step.receiptId && (
                        <div className="mt-1.5 text-[10px] text-emerald-600 dark:text-emerald-400 font-mono">
                          Receipt: {step.receiptId}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Governed Execution Receipt Banner */}
          {executionReceipt && (
            <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/5 text-emerald-800 dark:text-emerald-300 text-xs flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 flex-shrink-0 text-emerald-600" />
                <div>
                  <p className="font-semibold text-sm">Governed Execution Completed & Reconciled</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    Action <code>{executionReceipt.action}</code> verified under policy{" "}
                    <code>{executionReceipt.policy}</code>. Signed receipt:{" "}
                    <code className="text-foreground font-mono">{executionReceipt.receiptId}</code>.
                  </p>
                </div>
              </div>
              <Badge variant="outline" className="border-emerald-500/40 text-emerald-600">
                Verified
              </Badge>
            </div>
          )}

          {/* Active Specialized Agents Orchestration Grid */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-primary" />
                <h3 className="text-sm font-semibold text-foreground">
                  Specialized Sub-Agents (Single Point of Interaction: Spine Twin)
                </h3>
              </div>
              <span className="text-xs text-muted-foreground">Governed Multi-Agent Mesh</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {SPECIALIZED_AGENTS.map((agent) => (
                <div
                  key={agent.id}
                  className="p-3 rounded-lg border border-border/80 bg-card hover:border-indigo-500/30 transition-all text-xs"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-1.5">
                      <div className="w-2 h-2 rounded-full bg-emerald-500" />
                      <span className="font-semibold text-foreground">{agent.name}</span>
                    </div>
                    <Badge variant="secondary" className="text-[9px] font-mono px-1 py-0">
                      {agent.status}
                    </Badge>
                  </div>
                  <p className="text-muted-foreground text-[11px] mb-2">{agent.currentTask}</p>
                  <div className="flex items-center justify-between text-[10px] text-muted-foreground pt-1.5 border-t border-border/40">
                    <span>Boundary: {agent.governanceBoundary}</span>
                    <span>{agent.lastActive}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
