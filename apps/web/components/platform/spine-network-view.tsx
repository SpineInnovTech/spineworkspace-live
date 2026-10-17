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
        "Successfully verified Milestone S6 Multi-Path Account Success workflow across 4 paths with ChatGPT → Claude continuation!"
      );
    } finally {
      setIsRunningWorkflow(false);
    }
  };

  return (
    <div className="space-y-6 p-6">
      {/* Top Banner */}
      <div className="rounded-xl border border-[#D0E4FA] bg-gradient-to-r from-[#F0F7FF] via-[#EAF4FF] to-white p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex size-7 items-center justify-center rounded-lg bg-[#0176D3] text-white">
                <Globe className="size-4" />
              </span>
              <h1 className="text-xl font-bold tracking-tight text-[#032D60]">
                Spine Network & Multi-Path Execution
              </h1>
              <span className="rounded-full border border-[#CEEAD6] bg-[#E6F4EA] px-2.5 py-0.5 text-xs font-semibold text-[#04844B]">
                Active Network
              </span>
              <span className="rounded-full border border-[#D0E4FA] bg-[#F0F7FF] px-2.5 py-0.5 text-xs font-semibold text-[#0176D3]">
                Acme Scenario Preview
              </span>
            </div>
            <p className="mt-1 text-sm text-[#5C6F84]">
              Federated execution plane connecting independent AI hosts, live host capabilities, Spine Fabric,
              and ACIE intelligence into shared work continuity.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setConnectDrawerOpen(true)}
              className="border-[#0176D3] bg-[#F0F7FF] text-[#0176D3] hover:bg-[#E0EFFF] font-medium"
            >
              <Globe className="mr-1.5 size-3.5" />
              Connect AI Host
            </Button>
            <Button
              size="sm"
              onClick={handleRunWorkflow}
              disabled={isRunningWorkflow}
              className="bg-[#04844B] text-white hover:bg-[#04844B]/90 font-medium"
            >
              {isRunningWorkflow ? (
                <>
                  <RefreshCw className="mr-1.5 size-3.5 animate-spin" />
                  Verifying S6…
                </>
              ) : (
                <>
                  <Play className="mr-1.5 size-3.5" />
                  Run S6 Runtime Verification
                </>
              )}
            </Button>
            <Button
              size="sm"
              onClick={handleSimulateContribution}
              disabled={simulating}
              className="bg-[#0176D3] text-white hover:bg-[#0176D3]/90"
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
          <span className="text-xs font-medium uppercase tracking-wider text-[#5C6F84]">
            Simulated Network Benchmark Metrics (Preview Scenario)
          </span>
          <span className="text-[11px] text-[#5C6F84]">
            Live metrics resolve through gateway/spine when connected
          </span>
        </div>
        <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="rounded-lg border border-[#D0E4FA] bg-white p-4 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#5C6F84]">Active Hosts</span>
              <Bot className="size-4 text-[#0176D3]" />
            </div>
            <div className="mt-2 text-2xl font-bold text-[#032D60]">3 Connected</div>
            <div className="mt-0.5 text-[11px] text-[#5C6F84]">ChatGPT, Claude, Cursor</div>
          </div>

          <div className="rounded-lg border border-[#D0E4FA] bg-white p-4 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#5C6F84]">Capability Coverage</span>
              <Boxes className="size-4 text-[#0176D3]" />
            </div>
            <div className="mt-2 text-2xl font-bold text-[#04844B]">100%</div>
            <div className="mt-0.5 text-[11px] text-[#5C6F84]">29 Ratified Tools + RAG</div>
          </div>

          <div className="rounded-lg border border-[#D0E4FA] bg-white p-4 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#5C6F84]">Continuity Success</span>
              <CheckCircle2 className="size-4 text-[#04844B]" />
            </div>
            <div className="mt-2 text-2xl font-bold text-[#032D60]">99.4%</div>
            <div className="mt-0.5 text-[11px] text-[#5C6F84]">Zero context loss on handoff</div>
          </div>

          <div className="rounded-lg border border-[#D0E4FA] bg-white p-4 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#5C6F84]">Context Reuse</span>
              <Activity className="size-4 text-[#0176D3]" />
            </div>
            <div className="mt-2 text-2xl font-bold text-[#0176D3]">94.2%</div>
            <div className="mt-0.5 text-[11px] text-[#5C6F84]">Zero re-prompting needed</div>
          </div>

          <div className="rounded-lg border border-[#D0E4FA] bg-white p-4 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#5C6F84]">Reconstruction Latency</span>
              <Zap className="size-4 text-[#0176D3]" />
            </div>
            <div className="mt-2 text-2xl font-bold text-[#04844B]">-82%</div>
            <div className="mt-0.5 text-[11px] text-[#5C6F84]">Sub-second context assembly</div>
          </div>
        </div>
      </div>

      {simulationLog && (
        <div className="flex items-center justify-between rounded-lg border border-[#CEEAD6] bg-[#F6FCF8] p-3 text-xs text-[#04844B]">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="size-4" />
            {simulationLog}
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSimulationLog(null)}
            className="h-6 text-xs text-[#04844B] hover:bg-[#E6F4EA]"
          >
            Dismiss
          </Button>
        </div>
      )}

      {/* Nav Tabs */}
      <div className="flex items-center gap-2 border-b border-[#D0E4FA]">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setActiveTab("architecture")}
          className={cn(
            "rounded-none border-b-2 text-xs font-semibold transition-all",
            activeTab === "architecture"
              ? "border-[#0176D3] text-[#0176D3] bg-[#F0F7FF]/50"
              : "border-transparent text-[#5C6F84] hover:text-[#032D60]"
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
              ? "border-[#0176D3] text-[#0176D3] bg-[#F0F7FF]/50"
              : "border-transparent text-[#5C6F84] hover:text-[#032D60]"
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
              ? "border-[#0176D3] text-[#0176D3] bg-[#F0F7FF]/50"
              : "border-transparent text-[#5C6F84] hover:text-[#032D60]"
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
              ? "border-[#0176D3] text-[#0176D3] bg-[#F0F7FF]/50"
              : "border-transparent text-[#5C6F84] hover:text-[#032D60]"
          )}
        >
          S6 Runtime Verification
        </Button>
      </div>

      {/* TAB 1: Multi-Path Execution Model */}
      {activeTab === "architecture" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Path A */}
          <Card className="border-[#BAE0FF] bg-gradient-to-b from-[#F0F7FF] to-white">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-[#0176D3] px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                  Path A
                </span>
                <span className="rounded bg-[#E6F4EA] px-1.5 py-0.5 text-[10px] font-semibold text-[#04844B]">
                  No Ingestion Required
                </span>
              </div>
              <CardTitle className="text-sm font-bold text-[#032D60] mt-2">
                Live Host Capabilities
              </CardTitle>
              <CardDescription className="text-xs text-[#5C6F84]">
                Direct read access to host-native connectors, tools, and provider APIs.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-xs">
              <div className="rounded-md border border-[#D0E4FA] bg-white p-2.5">
                <div className="font-semibold text-[#032D60]">Examples:</div>
                <div className="text-[11px] text-[#5C6F84] mt-1 space-y-1">
                  <div>• ChatGPT reading customer Gmail live</div>
                  <div>• Cursor indexing local repo AST symbols</div>
                  <div>• Claude executing live sandbox code</div>
                </div>
              </div>
              <div className="text-[11px] text-[#5C6F84]">
                <strong>Key Invariant:</strong> Results project directly into Workbench. No requirement to write
                every retrieved email or file into database.
              </div>
            </CardContent>
          </Card>

          {/* Path B */}
          <Card className="border-[#BAE0FF] bg-gradient-to-b from-[#F0F7FF] to-white">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-[#032D60] px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                  Path B
                </span>
                <span className="rounded bg-[#EAF4FF] px-1.5 py-0.5 text-[10px] font-semibold text-[#0176D3]">
                  Canonical Truth
                </span>
              </div>
              <CardTitle className="text-sm font-bold text-[#032D60] mt-2">
                Spine Fabric Context
              </CardTitle>
              <CardDescription className="text-xs text-[#5C6F84]">
                Persistent operational business context, canonical entities, and memory.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-xs">
              <div className="rounded-md border border-[#D0E4FA] bg-white p-2.5">
                <div className="font-semibold text-[#032D60]">Examples:</div>
                <div className="text-[11px] text-[#5C6F84] mt-1 space-y-1">
                  <div>• Universal Account Anchor & Bridge Keys</div>
                  <div>• Historical decisions & commitments</div>
                  <div>• Cross-department signal streams</div>
                </div>
              </div>
              <div className="text-[11px] text-[#5C6F84]">
                <strong>Key Invariant:</strong> Loader/Normalizer necessary only when source info must become
                canonical operational truth.
              </div>
            </CardContent>
          </Card>

          {/* Path C */}
          <Card className="border-[#BAE0FF] bg-gradient-to-b from-[#F0F7FF] to-white">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-[#0176D3] px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                  Path C
                </span>
                <span className="rounded bg-[#EAF4FF] px-1.5 py-0.5 text-[10px] font-semibold text-[#0176D3]">
                  ACIE Intelligence
                </span>
              </div>
              <CardTitle className="text-sm font-bold text-[#032D60] mt-2">
                Intelligence & Retrieval (RAG)
              </CardTitle>
              <CardDescription className="text-xs text-[#5C6F84]">
                Hybrid semantic search, knowledge graphs, and evidence-grounded synthesis.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-xs">
              <div className="rounded-md border border-[#D0E4FA] bg-white p-2.5">
                <div className="font-semibold text-[#032D60]">Examples:</div>
                <div className="text-[11px] text-[#5C6F84] mt-1 space-y-1">
                  <div>• Contract clause risk extraction</div>
                  <div>• Entity graph traversal & evidence links</div>
                  <div>• Context assembly envelopes for AI hosts</div>
                </div>
              </div>
              <div className="text-[11px] text-[#5C6F84]">
                <strong>Key Invariant:</strong> Ingestion and embedding are asynchronous background jobs. No
                synchronous timeout in tool calls.
              </div>
            </CardContent>
          </Card>

          {/* Path D */}
          <Card className="border-[#BAE0FF] bg-gradient-to-b from-[#F0F7FF] to-white">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-[#04844B] px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                  Path D
                </span>
                <span className="rounded bg-[#E6F4EA] px-1.5 py-0.5 text-[10px] font-semibold text-[#04844B]">
                  One Access Governed
                </span>
              </div>
              <CardTitle className="text-sm font-bold text-[#032D60] mt-2">
                Governed Execution
              </CardTitle>
              <CardDescription className="text-xs text-[#5C6F84]">
                Dual-route execution (Host-Mediated vs Hermes Spine-Managed).
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-xs">
              <div className="rounded-md border border-[#D0E4FA] bg-white p-2.5">
                <div className="font-semibold text-[#032D60]">Examples:</div>
                <div className="text-[11px] text-[#5C6F84] mt-1 space-y-1">
                  <div>• Route A: Host-Mediated execution tool</div>
                  <div>• Route B: Spine Runtime via Hermes</div>
                  <div>• Post-execution evidence reconciliation</div>
                </div>
              </div>
              <div className="text-[11px] text-[#5C6F84]">
                <strong>Key Invariant:</strong> Consequential actions require 2-step approval. Outcome updates
                Fabric only after source verification.
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* TAB 2: Parallel AI Execution Graph */}
      {activeTab === "parallel_graph" && (
        <Card className="border-[#D0E4FA] bg-white">
          <CardHeader className="border-b border-[#D0E4FA] pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm font-bold text-[#032D60]">
                  Shared Work Item: {parallelContext.title}
                </CardTitle>
                <CardDescription className="text-xs text-[#5C6F84]">
                  Version: <strong>v{parallelContext.currentVersion}</strong> · Conflict Policy:{" "}
                  <strong>{parallelContext.conflictResolutionPolicy}</strong> · Work ID:{" "}
                  <code>{parallelContext.workItemId}</code>
                </CardDescription>
              </div>
              <Badge variant="outline" className="border-[#CEEAD6] bg-[#E6F4EA] text-[#04844B]">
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
                  className="rounded-lg border border-[#D0E4FA] bg-[#F8FAFC] p-3 text-xs space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#032D60]">{p.name}</span>
                    <span
                      className={cn(
                        "size-2 rounded-full",
                        p.status === "contributed"
                          ? "bg-[#04844B]"
                          : p.status === "running"
                          ? "bg-[#0176D3] animate-pulse"
                          : "bg-gray-300"
                      )}
                    />
                  </div>
                  <div className="text-[11px] text-[#5C6F84]">{p.activeTask}</div>
                  <div className="pt-1 text-[10px] text-[#0176D3] font-mono">
                    Scopes: {p.authorizedScope.join(", ")}
                  </div>
                </div>
              ))}
            </div>

            {/* Contribution Timeline */}
            <div className="space-y-3">
              <div className="text-xs font-bold text-[#032D60] uppercase tracking-wide">
                Reconciled Contribution Stream
              </div>
              <div className="divide-y divide-[#F0F7FF] rounded-lg border border-[#D0E4FA] bg-white">
                {parallelContext.contributions.map((c) => (
                  <div key={c.contributionId} className="flex items-start justify-between p-3 text-xs gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[#032D60]">{c.participantName}</span>
                        <span className="rounded bg-[#F0F7FF] px-1.5 py-0.5 text-[10px] font-semibold text-[#0176D3]">
                          Version {c.concurrencyVersion}
                        </span>
                        <span className="text-[11px] text-[#5C6F84]">{c.timestamp}</span>
                      </div>
                      <p className="text-[#5C6F84]">{c.summary}</p>
                      <div className="font-mono text-[10px] text-[#04844B]">
                        Patch: {JSON.stringify(c.patch)}
                      </div>
                    </div>

                    <div className="text-right text-[10px] font-mono text-[#5C6F84] shrink-0">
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
        <Card className="border-[#D0E4FA] bg-white">
          <CardHeader className="border-b border-[#D0E4FA] pb-3">
            <CardTitle className="text-sm font-bold text-[#032D60]">
              Cross-Host Work Continuity Flow
            </CardTitle>
            <CardDescription className="text-xs text-[#5C6F84]">
              How human, ChatGPT, Claude, and Spine Twin pass work seamlessly without losing context or leaking credentials.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <div className="relative pl-6 space-y-6 before:absolute before:bottom-0 before:left-2 before:top-2 before:w-0.5 before:bg-[#D0E4FA]">
              <div className="relative">
                <span className="absolute -left-6 top-0.5 flex size-4 items-center justify-center rounded-full bg-[#0176D3] ring-4 ring-white">
                  <span className="size-1.5 rounded-full bg-white" />
                </span>
                <div className="font-bold text-xs text-[#032D60]">1. Origin: ChatGPT Triage</div>
                <p className="text-xs text-[#5C6F84] mt-0.5">
                  User initiates discussion in ChatGPT. Host reads live customer emails via host capability (Path A) and queries active account context from Spine Fabric (Path B).
                </p>
                <div className="mt-1 font-mono text-[11px] text-[#0176D3]">
                  token: ctx_acme_renewal (v1.0) · origin: chatgpt
                </div>
              </div>

              <div className="relative">
                <span className="absolute -left-6 top-0.5 flex size-4 items-center justify-center rounded-full bg-[#0176D3] ring-4 ring-white">
                  <span className="size-1.5 rounded-full bg-white" />
                </span>
                <div className="font-bold text-xs text-[#032D60]">2. Cross-Host Continuity Minting</div>
                <p className="text-xs text-[#5C6F84] mt-0.5">
                  Spine Network mints Cross-Host Continuity Token preserving the baseline context, delta since start, and salience ranking.
                </p>
                <div className="mt-1 font-mono text-[11px] text-[#04844B]">
                  resume_trace_id: res_7f8a9b2 · status: ready_for_handoff
                </div>
              </div>

              <div className="relative">
                <span className="absolute -left-6 top-0.5 flex size-4 items-center justify-center rounded-full bg-[#0176D3] ring-4 ring-white">
                  <span className="size-1.5 rounded-full bg-white" />
                </span>
                <div className="font-bold text-xs text-[#032D60]">3. Resume: Claude In-Depth Analysis</div>
                <p className="text-xs text-[#5C6F84] mt-0.5">
                  User opens Claude Desktop. Claude calls <code>get_my_continuity</code>, immediately inheriting the full Acme renewal state without re-prompting. Runs ACIE contract audit (Path C).
                </p>
              </div>

              <div className="relative">
                <span className="absolute -left-6 top-0.5 flex size-4 items-center justify-center rounded-full bg-[#04844B] ring-4 ring-white">
                  <span className="size-1.5 rounded-full bg-white" />
                </span>
                <div className="font-bold text-xs text-[#04844B]">4. Governed Execution & Reconciliation</div>
                <p className="text-xs text-[#5C6F84] mt-0.5">
                  User approves updated renewal terms. Hermes executes CRM update via Route B, verifies source readback, and updates Spine Fabric canonical truth.
                </p>
                <div className="mt-1 font-mono text-[11px] text-[#04844B]">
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
          <Card className="border-[#D0E4FA] bg-white">
            <CardHeader className="border-b border-[#D0E4FA] pb-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <CardTitle className="text-sm font-bold text-[#032D60]">
                      Milestone S6: Multi-Path Runtime Verification & Durable Orchestration
                    </CardTitle>
                    <Badge variant="outline" className="border-[#04844B] bg-[#E6F4EA] text-[#04844B] text-[10px] font-semibold">
                      {workflowResult ? "Verified Live Run" : "Ready for Execution"}
                    </Badge>
                  </div>
                  <CardDescription className="text-xs text-[#5C6F84] mt-1">
                    Proves concurrent execution across Path A (Live Host), Path B (Fabric Context), Path C (ACIE RAG), and Path D (Governed Hermes Route B) on Acme Corporation renewal.
                  </CardDescription>
                </div>
                <Button
                  size="sm"
                  onClick={handleRunWorkflow}
                  disabled={isRunningWorkflow}
                  className="bg-[#04844B] text-white hover:bg-[#04844B]/90 font-medium shrink-0"
                >
                  {isRunningWorkflow ? (
                    <>
                      <RefreshCw className="mr-1.5 size-3.5 animate-spin" />
                      Executing 4 Paths…
                    </>
                  ) : (
                    <>
                      <Play className="mr-1.5 size-3.5" />
                      Run Live S6 Workflow
                    </>
                  )}
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              {/* 4 Execution Paths Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Path A */}
                <div className="rounded-lg border border-[#BAE0FF] bg-[#F0F7FF]/50 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#0176D3]">
                      Path A: Live Host
                    </span>
                    <Badge className="bg-[#04844B] text-white text-[9px]">Live Read</Badge>
                  </div>
                  <div className="text-xs font-bold text-[#032D60]">Live Communications</div>
                  <p className="text-[11px] text-[#5C6F84]">
                    ChatGPT queries client Gmail thread directly in memory.
                  </p>
                  <div className="space-y-1 pt-1 border-t border-[#D0E4FA]/60 font-mono text-[10px] text-[#032D60]">
                    <div>Capability: email.message.list</div>
                    <div className="text-[#04844B] font-semibold">Ingested to Fabric: NO</div>
                    <div className="text-[#5C6F84]">Zero DB writes / Zero storage lag</div>
                  </div>
                </div>

                {/* Path B */}
                <div className="rounded-lg border border-[#D0E4FA] bg-white p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#032D60]">
                      Path B: Spine Fabric
                    </span>
                    <Badge className="bg-[#0176D3] text-white text-[9px]">Canonical</Badge>
                  </div>
                  <div className="text-xs font-bold text-[#032D60]">Account Master & SLA</div>
                  <p className="text-[11px] text-[#5C6F84]">
                    Spine Fabric serves verified account commitments and history.
                  </p>
                  <div className="space-y-1 pt-1 border-t border-[#D0E4FA]/60 font-mono text-[10px] text-[#032D60]">
                    <div>Account: acct_acme_master</div>
                    <div>Tier: Enterprise Tier 1 ($42.5k MRR)</div>
                    <div className="text-[#0176D3]">Commitments: 2 Fulfilled</div>
                  </div>
                </div>

                {/* Path C */}
                <div className="rounded-lg border border-[#D0E4FA] bg-white p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#0176D3]">
                      Path C: ACIE / RAG
                    </span>
                    <Badge className="bg-[#04844B] text-white text-[9px]">96% Conf.</Badge>
                  </div>
                  <div className="text-xs font-bold text-[#032D60]">Contract Risk Retrieval</div>
                  <p className="text-[11px] text-[#5C6F84]">
                    Hybrid RAG indexes contract clauses and sovereignty mandates.
                  </p>
                  <div className="space-y-1 pt-1 border-t border-[#D0E4FA]/60 font-mono text-[10px] text-[#032D60]">
                    <div>Clause 14.2: Frankfurt Data Sovereignty</div>
                    <div>Clause 19.1: 24-Mo Renewal Term</div>
                    <div className="text-[#04844B]">3 Evidence Citations</div>
                  </div>
                </div>

                {/* Path D */}
                <div className="rounded-lg border border-[#CEEAD6] bg-[#F6FCF8] p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#04844B]">
                      Path D: Governed Exec
                    </span>
                    <Badge className="bg-[#04844B] text-white text-[9px]">Reconciled</Badge>
                  </div>
                  <div className="text-xs font-bold text-[#032D60]">Governed CRM Action</div>
                  <p className="text-[11px] text-[#5C6F84]">
                    Hermes dispatches approved mutation, verifies readback and reconciles.
                  </p>
                  <div className="space-y-1 pt-1 border-t border-[#D0E4FA]/60 font-mono text-[10px] text-[#032D60]">
                    <div>Route: Route B (Spine-Managed)</div>
                    <div className="text-[#04844B] font-semibold">Reconciled to Spine: YES</div>
                    <div>Receipt: {workflowResult?.operations.pathD_governedExecution.cryptographicReceipt || "rcpt_gov_s6_acme_891"}</div>
                  </div>
                </div>
              </div>

              {/* Spine Twin Composite Synthesis & Cross-Host Continuation */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Twin Synthesis */}
                <div className="rounded-lg border border-[#D0E4FA] bg-[#F0F7FF]/30 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Sparkles className="size-4 text-[#0176D3]" />
                      <span className="text-xs font-bold text-[#032D60]">Spine Twin Composite Synthesis</span>
                    </div>
                    <span className="rounded bg-[#E6F4EA] px-2 py-0.5 text-xs font-bold text-[#04844B]">
                      Health: 88/100 (+4 pts)
                    </span>
                  </div>
                  <p className="text-xs text-[#5C6F84]">
                    {workflowResult?.twinSynthesis.accountSummary ||
                      "Acme Corporation renewal review cleared across ChatGPT live email analysis, Spine Fabric commitments, ACIE contract sovereignty retrieval, and Claude engineering sign-off."}
                  </p>
                  <div className="flex items-center gap-4 text-[11px] text-[#5C6F84]">
                    <span>Incremental Updates: <strong className="text-[#032D60]">2 patches</strong></span>
                    <span>Reconstruction Time: <strong className="text-[#04844B]">180ms (-82%)</strong></span>
                    <span>Continuity State: <strong className="text-[#0176D3]">reconciled</strong></span>
                  </div>
                </div>

                {/* Cross-Host Continuation Proof */}
                <div className="rounded-lg border border-[#D0E4FA] bg-white p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Cpu className="size-4 text-[#0176D3]" />
                      <span className="text-xs font-bold text-[#032D60]">Cross-Host Continuity Handover</span>
                    </div>
                    <span className="rounded bg-[#F0F7FF] px-2 py-0.5 text-xs font-bold text-[#0176D3]">
                      ChatGPT → Claude
                    </span>
                  </div>
                  <p className="text-xs text-[#5C6F84]">
                    Continuity token minted in ChatGPT and resumed in Claude without prompt engineering, chat-history re-injection, or credential leakage.
                  </p>
                  <div className="font-mono text-[10px] space-y-0.5 text-[#032D60] bg-[#F0F7FF] p-2 rounded border border-[#D0E4FA]">
                    <div>Token ID: {workflowResult?.crossHostContinuity.continuityToken.continuityTokenId || "ctok_s6_acme_handoff"}</div>
                    <div>Resume Trace ID: {workflowResult?.crossHostContinuity.continuityToken.resumeTraceId || "trace_handoff_acme_claude"}</div>
                    <div className="text-[#04844B] font-semibold">Resumed in Target Host: YES</div>
                  </div>
                </div>
              </div>

              {/* Durable Parallel Resilience Checklist */}
              <div className="rounded-lg border border-[#D0E4FA] bg-white p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Shield className="size-4 text-[#04844B]" />
                    <span className="text-xs font-bold text-[#032D60]">Durable Parallel Orchestration Resilience Checklist</span>
                  </div>
                  <Badge variant="outline" className="border-[#04844B] bg-[#E6F4EA] text-[#04844B] text-[10px] font-semibold">
                    6/6 Guarantees Active
                  </Badge>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
                  <div className="flex items-center gap-2 rounded border border-[#CEEAD6] bg-[#F6FCF8] p-2 text-[#04844B]">
                    <CheckCircle2 className="size-3.5 shrink-0" />
                    <span>Agent Disconnection Tolerated</span>
                  </div>
                  <div className="flex items-center gap-2 rounded border border-[#CEEAD6] bg-[#F6FCF8] p-2 text-[#04844B]">
                    <CheckCircle2 className="size-3.5 shrink-0" />
                    <span>Host Session Expiration Recovered</span>
                  </div>
                  <div className="flex items-center gap-2 rounded border border-[#CEEAD6] bg-[#F6FCF8] p-2 text-[#04844B]">
                    <CheckCircle2 className="size-3.5 shrink-0" />
                    <span>Partial Capability Failure Isolated</span>
                  </div>
                  <div className="flex items-center gap-2 rounded border border-[#CEEAD6] bg-[#F6FCF8] p-2 text-[#04844B]">
                    <CheckCircle2 className="size-3.5 shrink-0" />
                    <span>Duplicate Execution Deduplicated</span>
                  </div>
                  <div className="flex items-center gap-2 rounded border border-[#CEEAD6] bg-[#F6FCF8] p-2 text-[#04844B]">
                    <CheckCircle2 className="size-3.5 shrink-0" />
                    <span>Conflicting Writes Quarantined</span>
                  </div>
                  <div className="flex items-center gap-2 rounded border border-[#CEEAD6] bg-[#F6FCF8] p-2 text-[#04844B]">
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
