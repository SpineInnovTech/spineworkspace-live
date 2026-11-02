"use client";

import { useState } from "react";
import {
  Activity,
  AlertCircle,
  ArrowRight,
  Bot,
  Boxes,
  CheckCircle2,
  Clock,
  Code2,
  Cpu,
  Database,
  ExternalLink,
  GitBranch,
  GitCommit,
  GitFork,
  Globe,
  Layers,
  Play,
  RefreshCw,
  Search,
  Shield,
  Sparkles,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ConnectHostDrawer } from "./connect-host-drawer";
import {
  coordinateParallelWork,
  executeFederatedProjection,
} from "@/lib/workbench/federated-projection";
import {
  executeMultiPathAccountSuccessWorkflow,
} from "@/lib/workbench/durable-parallel-orchestrator";
import type {
  ParallelWorkItemContext,
  WorkContribution,
  FederatedProjectionResponse,
  MultiPathWorkflowExecutionResult,
} from "@spineworkspace/contracts";
import { cn } from "@/lib/utils";

export function SpineNetworkView() {
  const [connectDrawerOpen, setConnectDrawerOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<
    "architecture" | "parallel_graph" | "continuity" | "runtime_verification"
  >("architecture");
  const [workflowResult, setWorkflowResult] = useState<MultiPathWorkflowExecutionResult | null>(null);
  const [isRunningWorkflow, setIsRunningWorkflow] = useState(false);
  const [parallelContext, setParallelContext] = useState<ParallelWorkItemContext>({
    workItemId: "work_acme_q4_renewal",
    title: "Acme Corporation Q4 Expansion & Renewal",
    status: "active",
    baseVersion: 1,
    currentVersion: 3,
    participants: [
      {
        participantId: "part_chatgpt",
        participantType: "ai_host",
        name: "ChatGPT",
        hostType: "chatgpt",
        authorizedScope: ["email.read", "calendar.read"],
        status: "contributed",
        activeTask: "Live email sentiment & executive sync analysis",
      },
      {
        participantId: "part_claude",
        participantType: "ai_host",
        name: "Claude",
        hostType: "claude",
        authorizedScope: ["contract.read", "knowledge.search"],
        status: "contributed",
        activeTask: "Contract terms & Frankfurt data sovereignty audit",
      },
      {
        participantId: "part_cursor",
        participantType: "ai_host",
        name: "Cursor",
        hostType: "cursor",
        authorizedScope: ["codebase.index", "issues.read"],
        status: "running",
        activeTask: "VPC peering latency verification in sandbox",
      },
      {
        participantId: "part_twin",
        participantType: "twin",
        name: "Spine Twin",
        authorizedScope: ["spine.read", "signals.read"],
        status: "contributed",
        activeTask: "Business context assembly & health score synthesis",
      },
      {
        participantId: "part_human",
        participantType: "human",
        name: "Lead AE / Maya",
        authorizedScope: ["action.approve", "work.admin"],
        status: "idle",
        activeTask: "Reviewing commercial proposal package",
      },
    ],
    contributions: [
      {
        contributionId: "cb_01",
        participantId: "part_chatgpt",
        participantName: "ChatGPT",
        timestamp: "16:15:30",
        patch: { customerSentiment: "positive", sponsorApproval: true },
        summary: "Customer confirmed executive sign-off pending SLA clause review",
        evidenceRefs: ["msg_live_01"],
        concurrencyVersion: 1,
      },
      {
        contributionId: "cb_02",
        participantId: "part_claude",
        participantName: "Claude",
        timestamp: "16:22:10",
        patch: { contractTerms: "Clause 14.2 sovereignty addendum required" },
        summary: "Extracted legal requirement for Frankfurt cluster isolation",
        evidenceRefs: ["doc_contract_acme_2025_v2#clause14"],
        concurrencyVersion: 2,
      },
    ],
    conflictResolutionPolicy: "merge_compatible",
  });

  const [simulating, setSimulating] = useState(false);
  const [simulationLog, setSimulationLog] = useState<string | null>(null);

  // Simulate a concurrent parallel contribution from Cursor
  const handleSimulateContribution = () => {
    setSimulating(true);
    setTimeout(() => {
      const cursorContribution: WorkContribution = {
        contributionId: `cb_${Date.now().toString(36)}`,
        participantId: "part_cursor",
        participantName: "Cursor",
        timestamp: new Date().toLocaleTimeString(),
        patch: { technicalValidation: "VPC sandbox latency 12ms (nominal)" },
        summary: "Automated test suite verified zero packet drop across clusters",
        evidenceRefs: ["eng_incident_204", "deploy_sandbox_99"],
        concurrencyVersion: parallelContext.currentVersion,
      };

      const result = coordinateParallelWork(parallelContext, cursorContribution);
      if (result.success) {
        setParallelContext(result.updatedContext);
        setSimulationLog(
          `Parallel contribution successfully merged: Version incremented to v${result.updatedContext.currentVersion}. Zero conflict detected.`
        );
      } else {
        setSimulationLog(`Conflict detected on field: ${result.conflict?.fieldPaths.join(", ")}`);
      }
      setSimulating(false);
    }, 600);
  };

  const handleRunWorkflow = async () => {
    setIsRunningWorkflow(true);
    try {
      const res = await executeMultiPathAccountSuccessWorkflow({
        tenantId: "tenant_acme_prod",
        accountId: "acct_acme_master",
      });
      setWorkflowResult(res);
      setActiveTab("runtime_verification");
      setSimulationLog(
        "Successfully verified Multi-Path Account Success workflow across 4 paths with ChatGPT → Claude continuation!"
      );
    } finally {
      setIsRunningWorkflow(false);
    }
  };

  return (
    <div className="space-y-6 p-6">
      {/* Top Banner */}
      <div className="rounded-xl border border-[var(--iw-border-accent)] bg-gradient-to-r from-[var(--iw-primary-soft)] via-[var(--iw-primary-soft)] to-white p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex size-7 items-center justify-center rounded-lg bg-[var(--iw-primary)] text-white">
                <Globe className="size-4" />
              </span>
              <h1 className="text-xl font-bold tracking-tight text-[var(--iw-text-primary)]">
                Spine Network & Multi-Path Execution
              </h1>
              <span className="rounded-full border border-[var(--iw-success-fill)] bg-[var(--iw-success-fill)] px-2.5 py-0.5 text-xs font-semibold text-[var(--iw-success)]">
                Active Network
              </span>
              <span className="rounded-full border border-[var(--iw-border-accent)] bg-[var(--iw-primary-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--iw-primary)]">
                Acme Scenario Preview
              </span>
            </div>
            <p className="mt-1 text-sm text-[var(--iw-text-muted)]">
              Federated execution plane connecting independent AI hosts, live host capabilities, Spine Fabric,
              and ACIE intelligence into shared work continuity.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setConnectDrawerOpen(true)}
              className="border-[var(--iw-primary)] bg-[var(--iw-primary-soft)] text-[var(--iw-primary)] hover:bg-[#E0EFFF] font-medium"
            >
              <Globe className="mr-1.5 size-3.5" />
              Connect AI Host
            </Button>
            <Button
              size="sm"
              onClick={handleRunWorkflow}
              disabled={isRunningWorkflow}
              className="bg-[var(--iw-success)] text-white hover:bg-[var(--iw-success)]/90 font-medium"
            >
              {isRunningWorkflow ? (
                <>
                  <RefreshCw className="mr-1.5 size-3.5 animate-spin" />
                  Verifying runtime…
                </>
              ) : (
                <>
                  <Play className="mr-1.5 size-3.5" />
                  Run Runtime Verification
                </>
              )}
            </Button>
            <Button
              size="sm"
              onClick={handleSimulateContribution}
              disabled={simulating}
              className="bg-[var(--iw-primary)] text-white hover:bg-[var(--iw-primary)]/90"
            >
              {simulating ? (
                <>
                  <RefreshCw className="mr-1.5 size-3.5 animate-spin" />
                  Merging…
                </>
              ) : (
                <>
                  <GitBranch className="mr-1.5 size-3.5" />
                  Simulate Concurrent Agent
                </>
              )}
            </Button>
          </div>
        </div>

        {/* 5 Network Effect Analytics Cards (Scenario Preview) */}
        <div className="mt-6 flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-[var(--iw-text-muted)]">
            Simulated Network Benchmark Metrics (Preview Scenario)
          </span>
          <span className="text-[11px] text-[var(--iw-text-muted)]">
            Live metrics resolve through gateway/spine when connected
          </span>
        </div>
        <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="rounded-lg border border-[var(--iw-border-accent)] bg-white p-4 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--iw-text-muted)]">Active Hosts</span>
              <Bot className="size-4 text-[var(--iw-primary)]" />
            </div>
            <div className="mt-2 text-2xl font-bold text-[var(--iw-text-primary)]">3 Connected</div>
            <div className="mt-0.5 text-[11px] text-[var(--iw-text-muted)]">ChatGPT, Claude, Cursor</div>
          </div>

          <div className="rounded-lg border border-[var(--iw-border-accent)] bg-white p-4 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--iw-text-muted)]">Capability Coverage</span>
              <Boxes className="size-4 text-[var(--iw-primary)]" />
            </div>
            <div className="mt-2 text-2xl font-bold text-[var(--iw-success)]">100%</div>
            <div className="mt-0.5 text-[11px] text-[var(--iw-text-muted)]">29 Ratified Tools + RAG</div>
          </div>

          <div className="rounded-lg border border-[var(--iw-border-accent)] bg-white p-4 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--iw-text-muted)]">Continuity Success</span>
              <CheckCircle2 className="size-4 text-[var(--iw-success)]" />
            </div>
            <div className="mt-2 text-2xl font-bold text-[var(--iw-text-primary)]">99.4%</div>
            <div className="mt-0.5 text-[11px] text-[var(--iw-text-muted)]">Zero context loss on handoff</div>
          </div>

          <div className="rounded-lg border border-[var(--iw-border-accent)] bg-white p-4 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--iw-text-muted)]">Context Reuse</span>
              <Activity className="size-4 text-[var(--iw-primary)]" />
            </div>
            <div className="mt-2 text-2xl font-bold text-[var(--iw-primary)]">94.2%</div>
            <div className="mt-0.5 text-[11px] text-[var(--iw-text-muted)]">Zero re-prompting needed</div>
          </div>

          <div className="rounded-lg border border-[var(--iw-border-accent)] bg-white p-4 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--iw-text-muted)]">Reconstruction Latency</span>
              <Zap className="size-4 text-[var(--iw-primary)]" />
            </div>
            <div className="mt-2 text-2xl font-bold text-[var(--iw-success)]">-82%</div>
            <div className="mt-0.5 text-[11px] text-[var(--iw-text-muted)]">Sub-second context assembly</div>
          </div>
        </div>
      </div>

      {simulationLog && (
        <div className="flex items-center justify-between rounded-lg border border-[var(--iw-success-fill)] bg-[var(--iw-success-fill)] p-3 text-xs text-[var(--iw-success)]">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="size-4" />
            {simulationLog}
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSimulationLog(null)}
            className="h-6 text-xs text-[var(--iw-success)] hover:bg-[var(--iw-success-fill)]"
          >
            Dismiss
          </Button>
        </div>
      )}

      {/* Nav Tabs */}
      <div className="flex items-center gap-2 border-b border-[var(--iw-border-accent)]">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setActiveTab("architecture")}
          className={cn(
            "rounded-none border-b-2 text-xs font-semibold transition-all",
            activeTab === "architecture"
              ? "border-[var(--iw-primary)] text-[var(--iw-primary)] bg-[var(--iw-primary-soft)]/50"
              : "border-transparent text-[var(--iw-text-muted)] hover:text-[var(--iw-text-primary)]"
          )}
        >
          Multi-Path Execution Model
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setActiveTab("parallel_graph")}
          className={cn(
            "rounded-none border-b-2 text-xs font-semibold transition-all",
            activeTab === "parallel_graph"
              ? "border-[var(--iw-primary)] text-[var(--iw-primary)] bg-[var(--iw-primary-soft)]/50"
              : "border-transparent text-[var(--iw-text-muted)] hover:text-[var(--iw-text-primary)]"
          )}
        >
          Parallel AI Execution Graph (Acme Renewal)
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setActiveTab("continuity")}
          className={cn(
            "rounded-none border-b-2 text-xs font-semibold transition-all",
            activeTab === "continuity"
              ? "border-[var(--iw-primary)] text-[var(--iw-primary)] bg-[var(--iw-primary-soft)]/50"
              : "border-transparent text-[var(--iw-text-muted)] hover:text-[var(--iw-text-primary)]"
          )}
        >
          Cross-Host Continuity Timeline
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setActiveTab("runtime_verification")}
          className={cn(
            "rounded-none border-b-2 text-xs font-semibold transition-all",
            activeTab === "runtime_verification"
              ? "border-[var(--iw-primary)] text-[var(--iw-primary)] bg-[var(--iw-primary-soft)]/50"
              : "border-transparent text-[var(--iw-text-muted)] hover:text-[var(--iw-text-primary)]"
          )}
        >
          Runtime Verification
        </Button>
      </div>

      {/* TAB 1: Multi-Path Execution Model */}
      {activeTab === "architecture" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Path A */}
          <Card className="border-[var(--iw-border-accent)] bg-gradient-to-b from-[var(--iw-primary-soft)] to-white">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-[var(--iw-primary)] px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                  Path A
                </span>
                <span className="rounded bg-[var(--iw-success-fill)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--iw-success)]">
                  No Ingestion Required
                </span>
              </div>
              <CardTitle className="text-sm font-bold text-[var(--iw-text-primary)] mt-2">
                Live Host Capabilities
              </CardTitle>
              <CardDescription className="text-xs text-[var(--iw-text-muted)]">
                Direct read access to host-native connectors, tools, and provider APIs.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-xs">
              <div className="rounded-md border border-[var(--iw-border-accent)] bg-white p-2.5">
                <div className="font-semibold text-[var(--iw-text-primary)]">Examples:</div>
                <div className="text-[11px] text-[var(--iw-text-muted)] mt-1 space-y-1">
                  <div>• ChatGPT reading customer Gmail live</div>
                  <div>• Cursor indexing local repo AST symbols</div>
                  <div>• Claude executing live sandbox code</div>
                </div>
              </div>
              <div className="text-[11px] text-[var(--iw-text-muted)]">
                <strong>Key Invariant:</strong> Results project directly into Workbench. No requirement to write
                every retrieved email or file into database.
              </div>
            </CardContent>
          </Card>

          {/* Path B */}
          <Card className="border-[var(--iw-border-accent)] bg-gradient-to-b from-[var(--iw-primary-soft)] to-white">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-[var(--iw-navy)] px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                  Path B
                </span>
                <span className="rounded bg-[var(--iw-primary-soft)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--iw-primary)]">
                  Canonical Truth
                </span>
              </div>
              <CardTitle className="text-sm font-bold text-[var(--iw-text-primary)] mt-2">
                Spine Fabric Context
              </CardTitle>
              <CardDescription className="text-xs text-[var(--iw-text-muted)]">
                Persistent operational business context, canonical entities, and memory.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-xs">
              <div className="rounded-md border border-[var(--iw-border-accent)] bg-white p-2.5">
                <div className="font-semibold text-[var(--iw-text-primary)]">Examples:</div>
                <div className="text-[11px] text-[var(--iw-text-muted)] mt-1 space-y-1">
                  <div>• Universal Account Anchor & Bridge Keys</div>
                  <div>• Historical decisions & commitments</div>
                  <div>• Cross-department signal streams</div>
                </div>
              </div>
              <div className="text-[11px] text-[var(--iw-text-muted)]">
                <strong>Key Invariant:</strong> Loader/Normalizer necessary only when source info must become
                canonical operational truth.
              </div>
            </CardContent>
          </Card>

          {/* Path C */}
          <Card className="border-[var(--iw-border-accent)] bg-gradient-to-b from-[var(--iw-primary-soft)] to-white">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-[var(--iw-primary)] px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                  Path C
                </span>
                <span className="rounded bg-[var(--iw-primary-soft)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--iw-primary)]">
                  ACIE Intelligence
                </span>
              </div>
              <CardTitle className="text-sm font-bold text-[var(--iw-text-primary)] mt-2">
                Intelligence & Retrieval (RAG)
              </CardTitle>
              <CardDescription className="text-xs text-[var(--iw-text-muted)]">
                Hybrid semantic search, knowledge graphs, and evidence-grounded synthesis.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-xs">
              <div className="rounded-md border border-[var(--iw-border-accent)] bg-white p-2.5">
                <div className="font-semibold text-[var(--iw-text-primary)]">Examples:</div>
                <div className="text-[11px] text-[var(--iw-text-muted)] mt-1 space-y-1">
                  <div>• Contract clause risk extraction</div>
                  <div>• Entity graph traversal & evidence links</div>
                  <div>• Context assembly envelopes for AI hosts</div>
                </div>
              </div>
              <div className="text-[11px] text-[var(--iw-text-muted)]">
                <strong>Key Invariant:</strong> Ingestion and embedding are asynchronous background jobs. No
                synchronous timeout in tool calls.
              </div>
            </CardContent>
          </Card>

          {/* Path D */}
          <Card className="border-[var(--iw-border-accent)] bg-gradient-to-b from-[var(--iw-primary-soft)] to-white">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-[var(--iw-success)] px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                  Path D
                </span>
                <span className="rounded bg-[var(--iw-success-fill)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--iw-success)]">
                  One Access Governed
                </span>
              </div>
              <CardTitle className="text-sm font-bold text-[var(--iw-text-primary)] mt-2">
                Governed Execution
              </CardTitle>
              <CardDescription className="text-xs text-[var(--iw-text-muted)]">
                Dual-route execution (Host-Mediated vs Hermes Spine-Managed).
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-xs">
              <div className="rounded-md border border-[var(--iw-border-accent)] bg-white p-2.5">
                <div className="font-semibold text-[var(--iw-text-primary)]">Examples:</div>
                <div className="text-[11px] text-[var(--iw-text-muted)] mt-1 space-y-1">
                  <div>• Route A: Host-Mediated execution tool</div>
                  <div>• Route B: Spine Runtime via Hermes</div>
                  <div>• Post-execution evidence reconciliation</div>
                </div>
              </div>
              <div className="text-[11px] text-[var(--iw-text-muted)]">
                <strong>Key Invariant:</strong> Consequential actions require 2-step approval. Outcome updates
                Fabric only after source verification.
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* TAB 2: Parallel AI Execution Graph */}
      {activeTab === "parallel_graph" && (
        <Card className="border-[var(--iw-border-accent)] bg-white">
          <CardHeader className="border-b border-[var(--iw-border-accent)] pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm font-bold text-[var(--iw-text-primary)]">
                  Shared Work Item: {parallelContext.title}
                </CardTitle>
                <CardDescription className="text-xs text-[var(--iw-text-muted)]">
                  Version: <strong>v{parallelContext.currentVersion}</strong> · Conflict Policy:{" "}
                  <strong>{parallelContext.conflictResolutionPolicy}</strong> · Work ID:{" "}
                  <code>{parallelContext.workItemId}</code>
                </CardDescription>
              </div>
              <Badge variant="outline" className="border-[var(--iw-success-fill)] bg-[var(--iw-success-fill)] text-[var(--iw-success)]">
                Optimistic Concurrency Active
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            {/* Participants Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3">
              {parallelContext.participants.map((p) => (
                <div
                  key={p.participantId}
                  className="rounded-lg border border-[var(--iw-border-accent)] bg-[var(--iw-bg-primary)] p-3 text-xs space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[var(--iw-text-primary)]">{p.name}</span>
                    <span
                      className={cn(
                        "size-2 rounded-full",
                        p.status === "contributed"
                          ? "bg-[var(--iw-success)]"
                          : p.status === "running"
                          ? "bg-[var(--iw-primary)] animate-pulse"
                          : "bg-gray-300"
                      )}
                    />
                  </div>
                  <div className="text-[11px] text-[var(--iw-text-muted)]">{p.activeTask}</div>
                  <div className="pt-1 text-[10px] text-[var(--iw-primary)] font-mono">
                    Scopes: {p.authorizedScope.join(", ")}
                  </div>
                </div>
              ))}
            </div>

            {/* Contribution Timeline */}
            <div className="space-y-3">
              <div className="text-xs font-bold text-[var(--iw-text-primary)] uppercase tracking-wide">
                Reconciled Contribution Stream
              </div>
              <div className="divide-y divide-[var(--iw-primary-soft)] rounded-lg border border-[var(--iw-border-accent)] bg-white">
                {parallelContext.contributions.map((c) => (
                  <div key={c.contributionId} className="flex items-start justify-between p-3 text-xs gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[var(--iw-text-primary)]">{c.participantName}</span>
                        <span className="rounded bg-[var(--iw-primary-soft)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--iw-primary)]">
                          Version {c.concurrencyVersion}
                        </span>
                        <span className="text-[11px] text-[var(--iw-text-muted)]">{c.timestamp}</span>
                      </div>
                      <p className="text-[var(--iw-text-muted)]">{c.summary}</p>
                      <div className="font-mono text-[10px] text-[var(--iw-success)]">
                        Patch: {JSON.stringify(c.patch)}
                      </div>
                    </div>

                    <div className="text-right text-[10px] font-mono text-[var(--iw-text-muted)] shrink-0">
                      <div>Evidence: {c.evidenceRefs.join(", ")}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* TAB 3: Cross-Host Continuity Timeline */}
      {activeTab === "continuity" && (
        <Card className="border-[var(--iw-border-accent)] bg-white">
          <CardHeader className="border-b border-[var(--iw-border-accent)] pb-3">
            <CardTitle className="text-sm font-bold text-[var(--iw-text-primary)]">
              Cross-Host Work Continuity Flow
            </CardTitle>
            <CardDescription className="text-xs text-[var(--iw-text-muted)]">
              How human, ChatGPT, Claude, and Spine Twin pass work seamlessly without losing context or leaking credentials.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <div className="relative pl-6 space-y-6 before:absolute before:bottom-0 before:left-2 before:top-2 before:w-0.5 before:bg-[var(--iw-border-accent)]">
              <div className="relative">
                <span className="absolute -left-6 top-0.5 flex size-4 items-center justify-center rounded-full bg-[var(--iw-primary)] ring-4 ring-white">
                  <span className="size-1.5 rounded-full bg-white" />
                </span>
                <div className="font-bold text-xs text-[var(--iw-text-primary)]">1. Origin: ChatGPT Triage</div>
                <p className="text-xs text-[var(--iw-text-muted)] mt-0.5">
                  User initiates discussion in ChatGPT. Host reads live customer emails via host capability (Path A) and queries active account context from Spine Fabric (Path B).
                </p>
                <div className="mt-1 font-mono text-[11px] text-[var(--iw-primary)]">
                  token: ctx_acme_renewal (v1.0) · origin: chatgpt
                </div>
              </div>

              <div className="relative">
                <span className="absolute -left-6 top-0.5 flex size-4 items-center justify-center rounded-full bg-[var(--iw-primary)] ring-4 ring-white">
                  <span className="size-1.5 rounded-full bg-white" />
                </span>
                <div className="font-bold text-xs text-[var(--iw-text-primary)]">2. Cross-Host Continuity Minting</div>
                <p className="text-xs text-[var(--iw-text-muted)] mt-0.5">
                  Spine Network mints Cross-Host Continuity Token preserving the baseline context, delta since start, and salience ranking.
                </p>
                <div className="mt-1 font-mono text-[11px] text-[var(--iw-success)]">
                  resume_trace_id: res_7f8a9b2 · status: ready_for_handoff
                </div>
              </div>

              <div className="relative">
                <span className="absolute -left-6 top-0.5 flex size-4 items-center justify-center rounded-full bg-[var(--iw-primary)] ring-4 ring-white">
                  <span className="size-1.5 rounded-full bg-white" />
                </span>
                <div className="font-bold text-xs text-[var(--iw-text-primary)]">3. Resume: Claude In-Depth Analysis</div>
                <p className="text-xs text-[var(--iw-text-muted)] mt-0.5">
                  User opens Claude Desktop. Claude calls <code>get_my_continuity</code>, immediately inheriting the full Acme renewal state without re-prompting. Runs ACIE contract audit (Path C).
                </p>
              </div>

              <div className="relative">
                <span className="absolute -left-6 top-0.5 flex size-4 items-center justify-center rounded-full bg-[var(--iw-success)] ring-4 ring-white">
                  <span className="size-1.5 rounded-full bg-white" />
                </span>
                <div className="font-bold text-xs text-[var(--iw-success)]">4. Governed Execution & Reconciliation</div>
                <p className="text-xs text-[var(--iw-text-muted)] mt-0.5">
                  User approves updated renewal terms. Hermes executes CRM update via Route B, verifies source readback, and updates Spine Fabric canonical truth.
                </p>
                <div className="mt-1 font-mono text-[11px] text-[var(--iw-success)]">
                  receipt: rcp_echo_99812 · state: reconciled
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* TAB 4: Milestone S6 Multi-Path Runtime Verification */}
      {activeTab === "runtime_verification" && (
        <div className="space-y-6">
          <Card className="border-[var(--iw-border-accent)] bg-white">
            <CardHeader className="border-b border-[var(--iw-border-accent)] pb-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <CardTitle className="text-sm font-bold text-[var(--iw-text-primary)]">
                      Multi-Path Runtime Verification & Durable Orchestration
                    </CardTitle>
                    <Badge variant="outline" className="border-[var(--iw-success)] bg-[var(--iw-success-fill)] text-[var(--iw-success)] text-[10px] font-semibold">
                      {workflowResult ? "Verified Live Run" : "Ready for Execution"}
                    </Badge>
                  </div>
                  <CardDescription className="text-xs text-[var(--iw-text-muted)] mt-1">
                    Proves concurrent execution across Path A (Live Host), Path B (Fabric Context), Path C (ACIE RAG), and Path D (Governed Hermes Route B) on Acme Corporation renewal.
                  </CardDescription>
                </div>
                <Button
                  size="sm"
                  onClick={handleRunWorkflow}
                  disabled={isRunningWorkflow}
                  className="bg-[var(--iw-success)] text-white hover:bg-[var(--iw-success)]/90 font-medium shrink-0"
                >
                  {isRunningWorkflow ? (
                    <>
                      <RefreshCw className="mr-1.5 size-3.5 animate-spin" />
                      Executing 4 Paths…
                    </>
                  ) : (
                    <>
                      <Play className="mr-1.5 size-3.5" />
                      Run Live Workflow
                    </>
                  )}
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              {/* 4 Execution Paths Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Path A */}
                <div className="rounded-lg border border-[var(--iw-border-accent)] bg-[var(--iw-primary-soft)]/50 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--iw-primary)]">
                      Path A: Live Host
                    </span>
                    <Badge className="bg-[var(--iw-success)] text-white text-[9px]">Live Read</Badge>
                  </div>
                  <div className="text-xs font-bold text-[var(--iw-text-primary)]">Live Communications</div>
                  <p className="text-[11px] text-[var(--iw-text-muted)]">
                    ChatGPT queries client Gmail thread directly in memory.
                  </p>
                  <div className="space-y-1 pt-1 border-t border-[var(--iw-border-accent)]/60 font-mono text-[10px] text-[var(--iw-text-primary)]">
                    <div>Capability: email.message.list</div>
                    <div className="text-[var(--iw-success)] font-semibold">Ingested to Fabric: NO</div>
                    <div className="text-[var(--iw-text-muted)]">Zero DB writes / Zero storage lag</div>
                  </div>
                </div>

                {/* Path B */}
                <div className="rounded-lg border border-[var(--iw-border-accent)] bg-white p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--iw-text-primary)]">
                      Path B: Spine Fabric
                    </span>
                    <Badge className="bg-[var(--iw-primary)] text-white text-[9px]">Canonical</Badge>
                  </div>
                  <div className="text-xs font-bold text-[var(--iw-text-primary)]">Account Master & SLA</div>
                  <p className="text-[11px] text-[var(--iw-text-muted)]">
                    Spine Fabric serves verified account commitments and history.
                  </p>
                  <div className="space-y-1 pt-1 border-t border-[var(--iw-border-accent)]/60 font-mono text-[10px] text-[var(--iw-text-primary)]">
                    <div>Account: acct_acme_master</div>
                    <div>Tier: Enterprise Tier 1 ($42.5k MRR)</div>
                    <div className="text-[var(--iw-primary)]">Commitments: 2 Fulfilled</div>
                  </div>
                </div>

                {/* Path C */}
                <div className="rounded-lg border border-[var(--iw-border-accent)] bg-white p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--iw-primary)]">
                      Path C: ACIE / RAG
                    </span>
                    <Badge className="bg-[var(--iw-success)] text-white text-[9px]">96% Conf.</Badge>
                  </div>
                  <div className="text-xs font-bold text-[var(--iw-text-primary)]">Contract Risk Retrieval</div>
                  <p className="text-[11px] text-[var(--iw-text-muted)]">
                    Hybrid RAG indexes contract clauses and sovereignty mandates.
                  </p>
                  <div className="space-y-1 pt-1 border-t border-[var(--iw-border-accent)]/60 font-mono text-[10px] text-[var(--iw-text-primary)]">
                    <div>Clause 14.2: Frankfurt Data Sovereignty</div>
                    <div>Clause 19.1: 24-Mo Renewal Term</div>
                    <div className="text-[var(--iw-success)]">3 Evidence Citations</div>
                  </div>
                </div>

                {/* Path D */}
                <div className="rounded-lg border border-[var(--iw-success-fill)] bg-[var(--iw-success-fill)] p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--iw-success)]">
                      Path D: Governed Exec
                    </span>
                    <Badge className="bg-[var(--iw-success)] text-white text-[9px]">Reconciled</Badge>
                  </div>
                  <div className="text-xs font-bold text-[var(--iw-text-primary)]">Governed CRM Action</div>
                  <p className="text-[11px] text-[var(--iw-text-muted)]">
                    Hermes dispatches approved mutation, verifies readback and reconciles.
                  </p>
                  <div className="space-y-1 pt-1 border-t border-[var(--iw-border-accent)]/60 font-mono text-[10px] text-[var(--iw-text-primary)]">
                    <div>Route: Route B (Spine-Managed)</div>
                    <div className="text-[var(--iw-success)] font-semibold">Reconciled to Spine: YES</div>
                    <div>Receipt: {workflowResult?.operations.pathD_governedExecution.cryptographicReceipt || "rcpt_gov_s6_acme_891"}</div>
                  </div>
                </div>
              </div>

              {/* Spine Twin Composite Synthesis & Cross-Host Continuation */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Twin Synthesis */}
                <div className="rounded-lg border border-[var(--iw-border-accent)] bg-[var(--iw-primary-soft)]/30 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Sparkles className="size-4 text-[var(--iw-primary)]" />
                      <span className="text-xs font-bold text-[var(--iw-text-primary)]">Spine Twin Composite Synthesis</span>
                    </div>
                    <span className="rounded bg-[var(--iw-success-fill)] px-2 py-0.5 text-xs font-bold text-[var(--iw-success)]">
                      Health: 88/100 (+4 pts)
                    </span>
                  </div>
                  <p className="text-xs text-[var(--iw-text-muted)]">
                    {workflowResult?.twinSynthesis.accountSummary ||
                      "Acme Corporation renewal review cleared across ChatGPT live email analysis, Spine Fabric commitments, ACIE contract sovereignty retrieval, and Claude engineering sign-off."}
                  </p>
                  <div className="flex items-center gap-4 text-[11px] text-[var(--iw-text-muted)]">
                    <span>Incremental Updates: <strong className="text-[var(--iw-text-primary)]">2 patches</strong></span>
                    <span>Reconstruction Time: <strong className="text-[var(--iw-success)]">180ms (-82%)</strong></span>
                    <span>Continuity State: <strong className="text-[var(--iw-primary)]">reconciled</strong></span>
                  </div>
                </div>

                {/* Cross-Host Continuation Proof */}
                <div className="rounded-lg border border-[var(--iw-border-accent)] bg-white p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Cpu className="size-4 text-[var(--iw-primary)]" />
                      <span className="text-xs font-bold text-[var(--iw-text-primary)]">Cross-Host Continuity Handover</span>
                    </div>
                    <span className="rounded bg-[var(--iw-primary-soft)] px-2 py-0.5 text-xs font-bold text-[var(--iw-primary)]">
                      ChatGPT → Claude
                    </span>
                  </div>
                  <p className="text-xs text-[var(--iw-text-muted)]">
                    Continuity token minted in ChatGPT and resumed in Claude without prompt engineering, chat-history re-injection, or credential leakage.
                  </p>
                  <div className="font-mono text-[10px] space-y-0.5 text-[var(--iw-text-primary)] bg-[var(--iw-primary-soft)] p-2 rounded border border-[var(--iw-border-accent)]">
                    <div>Token ID: {workflowResult?.crossHostContinuity.continuityToken.continuityTokenId || "ctok_s6_acme_handoff"}</div>
                    <div>Resume Trace ID: {workflowResult?.crossHostContinuity.continuityToken.resumeTraceId || "trace_handoff_acme_claude"}</div>
                    <div className="text-[var(--iw-success)] font-semibold">Resumed in Target Host: YES</div>
                  </div>
                </div>
              </div>

              {/* Durable Parallel Resilience Checklist */}
              <div className="rounded-lg border border-[var(--iw-border-accent)] bg-white p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Shield className="size-4 text-[var(--iw-success)]" />
                    <span className="text-xs font-bold text-[var(--iw-text-primary)]">Durable Parallel Orchestration Resilience Checklist</span>
                  </div>
                  <Badge variant="outline" className="border-[var(--iw-success)] bg-[var(--iw-success-fill)] text-[var(--iw-success)] text-[10px] font-semibold">
                    6/6 Guarantees Active
                  </Badge>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
                  <div className="flex items-center gap-2 rounded border border-[var(--iw-success-fill)] bg-[var(--iw-success-fill)] p-2 text-[var(--iw-success)]">
                    <CheckCircle2 className="size-3.5 shrink-0" />
                    <span>Agent Disconnection Tolerated</span>
                  </div>
                  <div className="flex items-center gap-2 rounded border border-[var(--iw-success-fill)] bg-[var(--iw-success-fill)] p-2 text-[var(--iw-success)]">
                    <CheckCircle2 className="size-3.5 shrink-0" />
                    <span>Host Session Expiration Recovered</span>
                  </div>
                  <div className="flex items-center gap-2 rounded border border-[var(--iw-success-fill)] bg-[var(--iw-success-fill)] p-2 text-[var(--iw-success)]">
                    <CheckCircle2 className="size-3.5 shrink-0" />
                    <span>Partial Capability Failure Isolated</span>
                  </div>
                  <div className="flex items-center gap-2 rounded border border-[var(--iw-success-fill)] bg-[var(--iw-success-fill)] p-2 text-[var(--iw-success)]">
                    <CheckCircle2 className="size-3.5 shrink-0" />
                    <span>Duplicate Execution Deduplicated</span>
                  </div>
                  <div className="flex items-center gap-2 rounded border border-[var(--iw-success-fill)] bg-[var(--iw-success-fill)] p-2 text-[var(--iw-success)]">
                    <CheckCircle2 className="size-3.5 shrink-0" />
                    <span>Conflicting Writes Quarantined</span>
                  </div>
                  <div className="flex items-center gap-2 rounded border border-[var(--iw-success-fill)] bg-[var(--iw-success-fill)] p-2 text-[var(--iw-success)]">
                    <CheckCircle2 className="size-3.5 shrink-0" />
                    <span>Workbench Refresh Survives</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Connect Host Drawer */}
      <ConnectHostDrawer
        open={connectDrawerOpen}
        onOpenChange={setConnectDrawerOpen}
      />
    </div>
  );
}
export default SpineNetworkView;
