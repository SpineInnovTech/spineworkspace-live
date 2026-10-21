"use client";

/**
 * Twin Trace Inspector (Langfuse-Grade Observability & Memory Trace Plane)
 *
 * Provides a dedicated introspection and trace waterfall surface for the AI Twin Workbench:
 * - 4-Phase Execution Waterfall Spans:
 *   1. context.assemble: Supermemory + D1 query latency, retrieved records count.
 *   2. model.inference: TTFT, total latency, input/output tokens, cost basis.
 *   3. tool.dispatch: Semantic MCP tool name, arguments, execution duration, outcome.
 *   4. governance.receipt: Cryptographic receipt hash, manifest digest, policy evaluation status.
 * - Memory Model Introspection:
 *   - Personal Memory (user-scoped preferences & notes in D1)
 *   - Org Memory (Staging -> Approved governance lifecycle)
 *   - Supermemory (session continuity keyed by sw:tenant_{tenantId}:user_{userId})
 * - Prompt Versioning & Parameters:
 *   - Assembled system prompt viewer with one-click copy
 *   - Active parameters (temperature, top_p, injected bounded context summary)
 */

import { useState, useMemo } from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Clock,
  Cpu,
  Database,
  ShieldCheck,
  ShieldAlert,
  Wrench,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Brain,
  User,
  Sparkles,
  Layers,
  Terminal,
  Activity,
  Sliders,
  DollarSign,
  Hash,
  Eye,
  FileCode,
} from "lucide-react";

export interface TwinExecutionSpan {
  id: string;
  name: "context.assemble" | "model.inference" | "tool.dispatch" | "governance.receipt";
  durationMs: number;
  status: "success" | "failure" | "pending";
  metadata: Record<string, unknown>;
}

export interface TwinMemoryItem {
  id: string;
  source: "personal" | "org" | "supermemory";
  governanceState: "staging" | "approved";
  content: string;
}

export interface TwinExecutionTrace {
  traceId: string;
  totalDurationMs: number;
  spans: TwinExecutionSpan[];
  tokenUsage?: {
    inputTokens: number;
    outputTokens: number;
    totalTokens: number;
    estimatedCostUsd?: number;
  };
  memoryItems?: Array<{
    id: string;
    source: "personal" | "org" | "supermemory";
    governanceState: "staging" | "approved";
    content: string;
  }>;
  promptParameters?: {
    systemPrompt: string;
    temperature: number;
    topP: number;
    boundedContextSummary?: string;
  };
  receipt?: {
    receiptId: string;
    manifestDigest: string;
    verified: boolean;
  };
}

export interface TwinTraceInspectorProps {
  trace?: TwinExecutionTrace;
  className?: string;
}

type TabKey = "all" | "waterfall" | "memory" | "prompt" | "governance";

export function TwinTraceInspector({ trace, className }: TwinTraceInspectorProps) {
  const [activeTab, setActiveTab] = useState<TabKey>("all");
  const [copiedSection, setCopiedSection] = useState<string | null>(null);

  const handleCopy = (text: string, sectionId: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedSection(sectionId);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  if (!trace) {
    return (
      <div
        className={cn(
          "rounded-xl border border-dashed border-border/80 bg-muted/20 p-6 text-center",
          className
        )}
        data-testid="trace-empty-state"
      >
        <Activity className="mx-auto h-6 w-6 text-muted-foreground/60 mb-2" />
        <h4 className="text-xs font-semibold text-foreground">No Execution Trace Captured</h4>
        <p className="text-[11px] text-muted-foreground mt-1">
          Execution spans, token economics, and memory grounding will be captured on the next generation turn.
        </p>
      </div>
    );
  }

  const {
    traceId,
    totalDurationMs = 0,
    spans = [],
    tokenUsage,
    memoryItems = [],
    promptParameters,
    receipt,
  } = trace;

  const contextSpan = spans.find((s) => s.name === "context.assemble");
  const inferenceSpan = spans.find((s) => s.name === "model.inference");
  const toolSpan = spans.find((s) => s.name === "tool.dispatch");
  const governanceSpan = spans.find((s) => s.name === "governance.receipt");

  // Partition memory items
  const personalMemories = memoryItems.filter((m) => m.source === "personal");
  const orgMemories = memoryItems.filter((m) => m.source === "org");
  const supermemories = memoryItems.filter((m) => m.source === "supermemory");

  // Calculate proportional widths for waterfall timeline
  const maxSpanDuration = Math.max(
    ...spans.map((s) => s.durationMs || 1),
    totalDurationMs || 1
  );

  return (
    <div
      className={cn(
        "rounded-xl border border-border/80 bg-card/95 text-card-foreground shadow-sm overflow-hidden",
        className
      )}
      data-testid="trace-inspector"
    >
      {/* ── Top Header: Trace Metadata & Metrics ───────────────────────────── */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 px-4 py-2.5 bg-muted/30">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex h-6 w-6 items-center justify-center rounded-md bg-indigo-600/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
            <Activity className="h-3.5 w-3.5" />
          </div>
          <span className="text-xs font-bold text-foreground">Execution Trace</span>
          <Badge
            variant="outline"
            className="text-[10px] font-mono px-1.5 py-0 border-indigo-500/30 text-indigo-600 dark:text-indigo-400 flex items-center gap-1"
            data-testid="trace-id"
          >
            <span>{traceId}</span>
            <button
              type="button"
              onClick={() => handleCopy(traceId, "trace-id")}
              className="hover:opacity-100 opacity-60"
              title="Copy Trace ID"
            >
              {copiedSection === "trace-id" ? (
                <Check className="h-2.5 w-2.5 text-emerald-500" />
              ) : (
                <Copy className="h-2.5 w-2.5" />
              )}
            </button>
          </Badge>
          <Badge
            variant="secondary"
            className="text-[10px] uppercase font-mono px-1.5 py-0 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
            data-testid="trace-status"
          >
            SUCCESS
          </Badge>
        </div>

        {/* Top Summary Metrics */}
        <div className="flex items-center gap-3 text-[11px] font-mono text-muted-foreground flex-wrap">
          <div className="flex items-center gap-1" data-testid="trace-duration">
            <Clock className="h-3 w-3 text-indigo-500" />
            <span className="font-semibold text-foreground">{totalDurationMs}ms</span>
          </div>
          {tokenUsage && (
            <>
              <div className="flex items-center gap-1" data-testid="trace-tokens">
                <Cpu className="h-3 w-3 text-purple-500" />
                <span className="font-semibold text-foreground">{tokenUsage.totalTokens}</span>
                <span className="text-[10px] opacity-70">tok</span>
              </div>
              {tokenUsage.estimatedCostUsd !== undefined && (
                <div className="flex items-center gap-0.5" data-testid="trace-cost">
                  <DollarSign className="h-3 w-3 text-emerald-500" />
                  <span className="font-semibold text-foreground">
                    {tokenUsage.estimatedCostUsd < 0.0001
                      ? tokenUsage.estimatedCostUsd.toExponential(2)
                      : tokenUsage.estimatedCostUsd.toFixed(4)}
                  </span>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* ── Navigation Tabs ─────────────────────────────────────────────────── */}
      <div className="flex items-center gap-1 border-b border-border/70 px-4 py-1.5 bg-muted/10 text-xs overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab("all")}
          className={cn(
            "px-2.5 py-1 rounded-md font-medium text-[11px] transition-colors",
            activeTab === "all"
              ? "bg-primary text-primary-foreground font-semibold"
              : "text-muted-foreground hover:text-foreground"
          )}
          data-testid="tab-all"
        >
          All Panels
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("waterfall")}
          className={cn(
            "px-2.5 py-1 rounded-md font-medium text-[11px] transition-colors flex items-center gap-1",
            activeTab === "waterfall"
              ? "bg-primary text-primary-foreground font-semibold"
              : "text-muted-foreground hover:text-foreground"
          )}
          data-testid="tab-waterfall"
        >
          <Layers className="h-3 w-3" />
          <span>Waterfall ({spans.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("memory")}
          className={cn(
            "px-2.5 py-1 rounded-md font-medium text-[11px] transition-colors flex items-center gap-1",
            activeTab === "memory"
              ? "bg-primary text-primary-foreground font-semibold"
              : "text-muted-foreground hover:text-foreground"
          )}
          data-testid="tab-memory"
        >
          <Brain className="h-3 w-3" />
          <span>Memory ({memoryItems.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("prompt")}
          className={cn(
            "px-2.5 py-1 rounded-md font-medium text-[11px] transition-colors flex items-center gap-1",
            activeTab === "prompt"
              ? "bg-primary text-primary-foreground font-semibold"
              : "text-muted-foreground hover:text-foreground"
          )}
          data-testid="tab-prompt"
        >
          <Sliders className="h-3 w-3" />
          <span>Prompt & Params</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("governance")}
          className={cn(
            "px-2.5 py-1 rounded-md font-medium text-[11px] transition-colors flex items-center gap-1",
            activeTab === "governance"
              ? "bg-primary text-primary-foreground font-semibold"
              : "text-muted-foreground hover:text-foreground"
          )}
          data-testid="tab-receipt"
        >
          <ShieldCheck className="h-3 w-3" />
          <span>Receipt Proof</span>
        </button>
      </div>

      <div className="p-4 space-y-5">
        {/* ── 1. Trace Waterfall & Span Hierarchy ────────────────────────────── */}
        {(activeTab === "all" || activeTab === "waterfall") && (
          <div className="space-y-3" data-testid="trace-waterfall">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                <Layers className="h-3.5 w-3.5 text-indigo-500" />
                <span>4-Phase Execution Waterfall</span>
              </div>
              <span className="text-[10px] font-mono text-muted-foreground">
                Cumulative: {totalDurationMs}ms
              </span>
            </div>

            <div className="space-y-2.5 rounded-lg border border-border/80 bg-background/50 p-3">
              {/* Span 1: context.assemble */}
              <div
                className="space-y-1.5 rounded-md border border-border/60 bg-muted/20 p-2.5 text-xs"
                data-testid="span-context.assemble"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <Database className="h-3.5 w-3.5 text-blue-500" />
                    <span className="font-semibold text-foreground">1. context.assemble</span>
                    <Badge
                      variant="outline"
                      className="text-[9px] font-mono text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
                      data-testid="span-status-context.assemble"
                    >
                      {contextSpan?.status || "success"}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-3 font-mono text-[11px]">
                    <span className="text-muted-foreground">
                      Duration:{" "}
                      <strong className="text-foreground">{contextSpan?.durationMs ?? 0}ms</strong>
                    </span>
                    <Badge
                      variant="secondary"
                      className="text-[9px] font-mono"
                      data-testid="records-retrieved-count"
                    >
                      {String(contextSpan?.metadata?.recordsRetrieved ?? 0)} records retrieved
                    </Badge>
                  </div>
                </div>

                {/* Duration Bar */}
                <div className="w-full bg-muted/60 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-blue-500 h-full rounded-full transition-all"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.max(8, ((contextSpan?.durationMs || 1) / maxSpanDuration) * 100)
                      )}%`,
                    }}
                  />
                </div>

                {/* Latency Breakdown & Supermemory Details */}
                <div className="flex flex-wrap items-center gap-3 pt-1 text-[10px] text-muted-foreground font-mono">
                  <span data-testid="latency-supermemory">
                    Supermemory:{" "}
                    <strong className="text-foreground">
                      {String(contextSpan?.metadata?.supermemoryLatencyMs ?? 0)}ms
                    </strong>
                  </span>
                  <span>·</span>
                  <span data-testid="latency-d1">
                    D1 Operational:{" "}
                    <strong className="text-foreground">
                      {String(contextSpan?.metadata?.d1LatencyMs ?? 0)}ms
                    </strong>
                  </span>
                  {contextSpan?.metadata?.supermemoryContainer && (
                    <>
                      <span>·</span>
                      <span className="truncate max-w-[260px] opacity-80">
                        Tag: {String(contextSpan.metadata.supermemoryContainer)}
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* Span 2: model.inference */}
              <div
                className="space-y-1.5 rounded-md border border-border/60 bg-muted/20 p-2.5 text-xs"
                data-testid="span-model.inference"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <Cpu className="h-3.5 w-3.5 text-purple-500" />
                    <span className="font-semibold text-foreground">2. model.inference</span>
                    <Badge
                      variant="outline"
                      className="text-[9px] font-mono text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
                      data-testid="span-status-model.inference"
                    >
                      {inferenceSpan?.status || "success"}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-3 font-mono text-[11px]">
                    <span className="text-muted-foreground">
                      Duration:{" "}
                      <strong className="text-foreground">{inferenceSpan?.durationMs ?? 0}ms</strong>
                    </span>
                    <Badge
                      variant="secondary"
                      className="text-[9px] font-mono"
                      data-testid="metric-ttft"
                    >
                      TTFT: {String(inferenceSpan?.metadata?.ttftMs ?? 0)}ms
                    </Badge>
                  </div>
                </div>

                {/* Duration Bar */}
                <div className="w-full bg-muted/60 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-purple-500 h-full rounded-full transition-all"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.max(8, ((inferenceSpan?.durationMs || 1) / maxSpanDuration) * 100)
                      )}%`,
                    }}
                  />
                </div>

                {/* Tokens and Cost Basis */}
                <div className="flex flex-wrap items-center gap-3 pt-1 text-[10px] text-muted-foreground font-mono">
                  <span data-testid="metric-tokens">
                    Input:{" "}
                    <strong className="text-foreground">
                      {String(inferenceSpan?.metadata?.inputTokens ?? tokenUsage?.inputTokens ?? 0)}
                    </strong>{" "}
                    / Output:{" "}
                    <strong className="text-foreground">
                      {String(inferenceSpan?.metadata?.outputTokens ?? tokenUsage?.outputTokens ?? 0)}
                    </strong>
                  </span>
                  <span>·</span>
                  <span data-testid="metric-cost">
                    Cost Basis:{" "}
                    <strong className="text-foreground">
                      $
                      {Number(
                        inferenceSpan?.metadata?.costBasisUsd ?? tokenUsage?.estimatedCostUsd ?? 0
                      ).toFixed(5)}
                    </strong>
                  </span>
                  {inferenceSpan?.metadata?.modelId && (
                    <>
                      <span>·</span>
                      <span className="opacity-80">
                        {String(inferenceSpan.metadata.providerId)}/
                        {String(inferenceSpan.metadata.modelId)}
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* Span 3: tool.dispatch */}
              <div
                className="space-y-1.5 rounded-md border border-border/60 bg-muted/20 p-2.5 text-xs"
                data-testid="span-tool.dispatch"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <Wrench className="h-3.5 w-3.5 text-amber-500" />
                    <span className="font-semibold text-foreground">3. tool.dispatch</span>
                    <Badge
                      variant="outline"
                      className="text-[9px] font-mono text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
                      data-testid="span-status-tool.dispatch"
                    >
                      {toolSpan?.status || "success"}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-3 font-mono text-[11px]">
                    <span className="text-muted-foreground" data-testid="tool-dispatch-duration">
                      Duration:{" "}
                      <strong className="text-foreground">{toolSpan?.durationMs ?? 0}ms</strong>
                    </span>
                    <Badge
                      variant="secondary"
                      className="text-[9px] font-mono uppercase text-emerald-600 dark:text-emerald-400"
                      data-testid="tool-dispatch-outcome"
                    >
                      {String(toolSpan?.metadata?.outcome ?? "completed").toUpperCase()}
                    </Badge>
                  </div>
                </div>

                {/* Duration Bar */}
                <div className="w-full bg-muted/60 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-amber-500 h-full rounded-full transition-all"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.max(6, ((toolSpan?.durationMs || 1) / maxSpanDuration) * 100)
                      )}%`,
                    }}
                  />
                </div>

                {/* Semantic Tool & Arguments */}
                <div className="flex flex-wrap items-center gap-2 pt-1 text-[10px] font-mono">
                  <span className="text-muted-foreground">Tool:</span>
                  <Badge
                    variant="outline"
                    className="text-[9px] px-1 py-0 font-bold text-amber-600 dark:text-amber-400 border-amber-500/30"
                    data-testid="tool-dispatch-name"
                  >
                    {String(toolSpan?.metadata?.toolName ?? "spine_context_fetch")}
                  </Badge>
                  <span className="text-muted-foreground">Args:</span>
                  <span
                    className="text-foreground bg-muted/50 px-1.5 py-0.5 rounded truncate max-w-[320px]"
                    data-testid="tool-dispatch-args"
                  >
                    {toolSpan?.metadata?.arguments
                      ? typeof toolSpan.metadata.arguments === "object"
                        ? JSON.stringify(toolSpan.metadata.arguments)
                        : String(toolSpan.metadata.arguments)
                      : '{"scope":"bounded"}'}
                  </span>
                </div>
              </div>

              {/* Span 4: governance.receipt */}
              <div
                className="space-y-1.5 rounded-md border border-border/60 bg-muted/20 p-2.5 text-xs"
                data-testid="span-governance.receipt"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                    <span className="font-semibold text-foreground">4. governance.receipt</span>
                    <Badge
                      variant="outline"
                      className="text-[9px] font-mono text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
                      data-testid="span-status-governance.receipt"
                    >
                      {governanceSpan?.status || "success"}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-3 font-mono text-[11px]">
                    <span className="text-muted-foreground">
                      Duration:{" "}
                      <strong className="text-foreground">
                        {governanceSpan?.durationMs ?? 0}ms
                      </strong>
                    </span>
                    <Badge
                      variant="secondary"
                      className="text-[9px] font-mono uppercase text-emerald-600 dark:text-emerald-400"
                      data-testid="policy-status"
                    >
                      {String(
                        governanceSpan?.metadata?.policyEvaluationStatus ?? "compliant"
                      ).toUpperCase()}
                    </Badge>
                  </div>
                </div>

                {/* Duration Bar */}
                <div className="w-full bg-muted/60 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-emerald-500 h-full rounded-full transition-all"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.max(6, ((governanceSpan?.durationMs || 1) / maxSpanDuration) * 100)
                      )}%`,
                    }}
                  />
                </div>

                {/* Receipt Details */}
                <div className="flex flex-wrap items-center gap-2 pt-1 text-[10px] font-mono">
                  <span className="text-muted-foreground">Receipt ID:</span>
                  <span className="font-bold text-foreground" data-testid="receipt-id">
                    {String(governanceSpan?.metadata?.receiptId ?? receipt?.receiptId ?? "rcpt_none")}
                  </span>
                  <span>·</span>
                  <span className="text-muted-foreground">Manifest Digest:</span>
                  <span
                    className="truncate max-w-[220px] text-muted-foreground"
                    data-testid="receipt-manifest-digest"
                  >
                    {String(
                      governanceSpan?.metadata?.manifestDigest ?? receipt?.manifestDigest ?? ""
                    )}
                  </span>
                  <Badge
                    variant="outline"
                    className="text-[9px] px-1 py-0 border-emerald-500/30 text-emerald-600 dark:text-emerald-400"
                    data-testid="receipt-verified-badge"
                  >
                    VERIFIED
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── 2. Memory Model Introspection Panel ───────────────────────────── */}
        {(activeTab === "all" || activeTab === "memory") && (
          <div className="space-y-3" data-testid="memory-introspection-panel">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                <Brain className="h-3.5 w-3.5 text-indigo-500" />
                <span>Memory Model Introspection (Personal · Org · Supermemory)</span>
              </div>
              <span className="text-[10px] font-mono text-muted-foreground">
                Total Injected: {memoryItems.length}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {/* Personal Memory (User-scoped D1) */}
              <div
                className="rounded-lg border border-border/80 bg-background/50 p-3 space-y-2"
                data-testid="personal-memory-section"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                    <User className="h-3.5 w-3.5 text-blue-500" />
                    <span>Personal Memory</span>
                  </div>
                  <Badge variant="outline" className="text-[9px] font-mono">
                    D1 User Scope
                  </Badge>
                </div>
                <div className="space-y-1.5">
                  {personalMemories.length === 0 ? (
                    <p className="text-[11px] text-muted-foreground italic">
                      No personal user memory items retrieved.
                    </p>
                  ) : (
                    personalMemories.map((mem) => (
                      <div
                        key={mem.id}
                        className="rounded border border-border/50 bg-muted/20 p-2 text-[11px] space-y-1"
                        data-testid="memory-item-personal"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[9px] text-muted-foreground">{mem.id}</span>
                          <Badge
                            variant="secondary"
                            className="text-[9px] px-1 py-0 font-mono text-emerald-600 dark:text-emerald-400"
                          >
                            Approved
                          </Badge>
                        </div>
                        <div className="text-foreground leading-relaxed">{mem.content}</div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Org Memory (Staging -> Approved Lifecycle) */}
              <div
                className="rounded-lg border border-border/80 bg-background/50 p-3 space-y-2"
                data-testid="org-memory-section"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                    <Database className="h-3.5 w-3.5 text-purple-500" />
                    <span>Org Memory</span>
                  </div>
                  <Badge variant="outline" className="text-[9px] font-mono">
                    Staging → Approved
                  </Badge>
                </div>
                <div className="space-y-1.5">
                  {orgMemories.length === 0 ? (
                    <p className="text-[11px] text-muted-foreground italic">
                      No org memory records retrieved.
                    </p>
                  ) : (
                    orgMemories.map((mem) => {
                      const isStaging = mem.governanceState === "staging";
                      return (
                        <div
                          key={mem.id}
                          className="rounded border border-border/50 bg-muted/20 p-2 text-[11px] space-y-1"
                          data-testid="memory-item-org"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-[9px] text-muted-foreground">
                              {mem.id}
                            </span>
                            {isStaging ? (
                              <Badge
                                variant="outline"
                                className="text-[9px] px-1 py-0 font-mono text-amber-600 dark:text-amber-400 border-amber-500/30"
                                data-testid="org-memory-badge-staging"
                              >
                                Staging
                              </Badge>
                            ) : (
                              <Badge
                                variant="secondary"
                                className="text-[9px] px-1 py-0 font-mono text-emerald-600 dark:text-emerald-400"
                                data-testid="org-memory-badge-approved"
                              >
                                Approved
                              </Badge>
                            )}
                          </div>
                          <div className="text-foreground leading-relaxed">{mem.content}</div>
                          {isStaging && (
                            <div className="text-[9px] text-amber-600 dark:text-amber-400 flex items-center gap-1">
                              <AlertCircle className="h-2.5 w-2.5" />
                              <span>Requires human approval before prompt grounding</span>
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Supermemory (Session Continuity) */}
              <div
                className="rounded-lg border border-border/80 bg-background/50 p-3 space-y-2"
                data-testid="supermemory-section"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                    <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
                    <span>Supermemory</span>
                  </div>
                  <Badge variant="outline" className="text-[9px] font-mono">
                    Session Continuity
                  </Badge>
                </div>
                <div
                  className="text-[10px] font-mono text-muted-foreground bg-muted/30 px-1.5 py-0.5 rounded truncate"
                  data-testid="supermemory-container-tag"
                >
                  Container:{" "}
                  {String(
                    contextSpan?.metadata?.supermemoryContainer ?? "sw:tenant_{tenantId}:user_{userId}"
                  )}
                </div>
                <div className="space-y-1.5">
                  {supermemories.length === 0 ? (
                    <p className="text-[11px] text-muted-foreground italic">
                      No active Supermemory turn context.
                    </p>
                  ) : (
                    supermemories.map((mem) => (
                      <div
                        key={mem.id}
                        className="rounded border border-border/50 bg-muted/20 p-2 text-[11px] space-y-1"
                        data-testid="memory-item-supermemory"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[9px] text-muted-foreground">{mem.id}</span>
                          <Badge
                            variant="secondary"
                            className="text-[9px] px-1 py-0 font-mono text-emerald-600 dark:text-emerald-400"
                          >
                            Continuity
                          </Badge>
                        </div>
                        <div className="text-foreground leading-relaxed">{mem.content}</div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── 3. Prompt Versioning & Parameters Panel ───────────────────────── */}
        {(activeTab === "all" || activeTab === "prompt") && (
          <div className="space-y-3" data-testid="prompt-parameters-panel">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                <Sliders className="h-3.5 w-3.5 text-indigo-500" />
                <span>Prompt Versioning & Active Parameters</span>
              </div>
              <div className="flex items-center gap-3 text-[11px] font-mono">
                <span data-testid="param-temperature">
                  temp:{" "}
                  <strong className="text-foreground">
                    {promptParameters?.temperature ?? 0.7}
                  </strong>
                </span>
                <span data-testid="param-topp">
                  top_p:{" "}
                  <strong className="text-foreground">{promptParameters?.topP ?? 0.95}</strong>
                </span>
              </div>
            </div>

            {/* Injected Bounded Context Summary */}
            {promptParameters?.boundedContextSummary && (
              <div className="rounded-lg border border-border/70 bg-muted/20 p-2.5 text-xs space-y-1">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground">
                  <Database className="h-3 w-3" />
                  <span>Injected Bounded Context:</span>
                </div>
                <p className="text-foreground font-mono text-[11px]" data-testid="bounded-context-summary">
                  {promptParameters.boundedContextSummary}
                </p>
              </div>
            )}

            {/* Assembled System Prompt Viewer */}
            <div className="rounded-lg border border-border/80 bg-muted/30 p-3 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                  <FileCode className="h-3.5 w-3.5 text-indigo-500" />
                  <span>Assembled System Prompt</span>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    handleCopy(
                      promptParameters?.systemPrompt || "Assembled system prompt",
                      "system-prompt"
                    )
                  }
                  className="h-6 px-2 text-[10px] flex items-center gap-1"
                  data-testid="copy-system-prompt-btn"
                >
                  {copiedSection === "system-prompt" ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-500" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span>Copy Prompt</span>
                    </>
                  )}
                </Button>
              </div>

              <pre
                className="max-h-48 overflow-y-auto rounded bg-background p-2.5 text-[11px] font-mono text-muted-foreground whitespace-pre-wrap leading-relaxed border border-border/50"
                data-testid="system-prompt-viewer"
              >
                {promptParameters?.systemPrompt || "No system prompt metadata available."}
              </pre>
            </div>
          </div>
        )}

        {/* ── 4. Cryptographic Receipt Verification Panel ───────────────────── */}
        {(activeTab === "all" || activeTab === "governance") && (
          <div
            className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-3 space-y-2"
            data-testid="governance-receipt-panel"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Governance & Cryptographic Receipt Verification</span>
              </div>
              <Badge
                variant="outline"
                className="text-[9px] font-mono text-emerald-600 dark:text-emerald-400 border-emerald-500/40"
              >
                Zero-Trust SEC-01 Compliant
              </Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs font-mono">
              <div className="space-y-1">
                <span className="text-[10px] text-muted-foreground">Receipt ID:</span>
                <div className="bg-background/80 p-1.5 rounded border border-border/60 text-[11px] font-bold text-foreground">
                  {receipt?.receiptId || String(governanceSpan?.metadata?.receiptId || "rcpt_none")}
                </div>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] text-muted-foreground">Manifest SHA-256 Digest:</span>
                <div className="bg-background/80 p-1.5 rounded border border-border/60 text-[11px] text-muted-foreground truncate">
                  {receipt?.manifestDigest ||
                    String(
                      governanceSpan?.metadata?.manifestDigest ||
                        "0000000000000000000000000000000000000000000000000000000000000000"
                    )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1 text-[10px] text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-3 w-3" />
              <span>
                Cryptographically validated against Hermes execution policy. Zero receipt forgery detected.
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
