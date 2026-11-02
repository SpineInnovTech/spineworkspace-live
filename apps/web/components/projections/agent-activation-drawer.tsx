"use client";

import { MemoryScopeGuide } from "@/components/workbenches/memory-scope-guide";

// Agent Activation Drawer — surfaces domain-specific agents (Twin, Triage, Co-worker) for the Work section.
// Agents are invisible backstage specialists that continuously evaluate signals from Flow A/B/C.
// Twin is the sole user-facing orchestrator executing the OODA loop.
// Part of the self-organizing workspace: agents contribute to context assembly, not just consume it.

import type { RouteProfile } from "@spineworkspace/types";
import { useEffect, useId, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import useSWR from "swr";
import { ConnectorMarketplace } from "@/components/onboarding/connector-marketplace";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sparkles,
  Bot,
  Play,
  CheckCircle2,
  AlertTriangle,
  RotateCw,
  Database,
  Shield,
  Check,
  Workflow,
  Zap,
} from "lucide-react";
import {
  getAgentsForDomain,
  evaluateAgentActivationState,
  executeAgentTask,
  type AgentDefinition,
  type AgentExecutionResult,
} from "@/lib/agents/agent-registry";
import {
  continuityFromBusinessContextPayload,
  fetchAgentContinuitySnapshot,
} from "@/lib/agents/agent-continuity-snapshot";
import { isAgentPermittedForWorkSurface } from "@/lib/agents/domain-work-agent-binding";
import { ROUTE_PROFILES } from "@/lib/agents/agent-runtime-inventory";
import { openAIWorkbench } from "@/lib/twin-handoff";
import { useAuthenticatedUser } from "@/lib/hooks/use-authenticated-user";

interface AgentActivationDrawerProps {
  domain: string;
  domainTitle: string;
  viewId?: string;
  focusedEntityId?: string;
  focusedEntityType?: string;
  onContextAction?: (
    actionType: "store_in_spine" | "ask_twin" | "assign_twin" | "approve_action",
    payload: unknown
  ) => void;
}

export function AgentActivationDrawer(props: AgentActivationDrawerProps) {
  const { user, status, refreshIdentity } = useAuthenticatedUser();
  useEffect(() => {
    // A different tab may have changed the session. Resolve its scope before
    // refreshing data, rather than storing a new user's data under an old key.
    const refreshScope = () => { void refreshIdentity(); };
    window.addEventListener("focus", refreshScope);
    return () => window.removeEventListener("focus", refreshScope);
  }, [refreshIdentity]);
  if (status !== "authenticated" || !user?.userId || !user.tenantId || !user.workspaceId) {
    return <p role="status" className="p-4 text-sm text-muted-foreground">
      {status === "loading" ? "Checking your workspace session…" : "Open a signed-in workspace to prepare an agent task."}
    </p>;
  }
  const scope = [user.userId, user.tenantId, user.workspaceId, props.domain, props.viewId ?? "dashboard"];
  // Remount local drafts, result/approval controls and in-flight UI on a scope
  // change. The parent Work view may remain mounted while identity changes.
  return <ScopedAgentActivationDrawer key={JSON.stringify([...scope, props.focusedEntityId, props.focusedEntityType])}
    {...props} scope={scope} refreshIdentity={refreshIdentity} />;
}

function ScopedAgentActivationDrawer({
  domain,
  domainTitle,
  viewId = "dashboard",
  focusedEntityId,
  focusedEntityType,
  onContextAction,
  scope,
  refreshIdentity,
}: AgentActivationDrawerProps & { scope: string[]; refreshIdentity: () => Promise<void> }) {
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);
  const { primaryDomainTwin, systemAgents, specializedSubagents } = getAgentsForDomain(domain);

  const availableAgents: AgentDefinition[] = [
    ...(primaryDomainTwin ? [primaryDomainTwin] : []),
    ...systemAgents,
    ...specializedSubagents,
  ].filter((agent) => isAgentPermittedForWorkSurface(domain, viewId, agent.id));

  const formId = useId();
  const pathname = usePathname();
  const [showConnections, setShowConnections] = useState(false);
  const [selectedAgentId, setSelectedAgentId] = useState<string>(
    primaryDomainTwin ? primaryDomainTwin.id : "spine-twin"
  );
  const [prompt, setPrompt] = useState<string>("");
  const [selectedEntityId, setSelectedEntityId] = useState<string>(focusedEntityId ?? "");
  const [autonomyLevel, setAutonomyLevel] = useState<"silent" | "supervised" | "autonomous">(
    "supervised"
  );
  const [selectedProfile, setSelectedProfile] = useState<RouteProfile>("reasoning-deep");
  const [dryRun, setDryRun] = useState<boolean>(true);
  const [isExecuting, setIsExecuting] = useState<boolean>(false);
  const [executionResult, setExecutionResult] = useState<AgentExecutionResult | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const { data, isLoading, isValidating } = useSWR(
    ["agent-continuity", ...scope],
    () => fetchAgentContinuitySnapshot(domain),
    { revalidateOnFocus: false, revalidateOnReconnect: false, refreshInterval: 0,
      revalidateOnMount: true, shouldRetryOnError: false, keepPreviousData: false }
  );
  const continuitySnapshot = data ?? continuityFromBusinessContextPayload(null);
  const currentAgent =
    availableAgents.find((agent) => agent.id === selectedAgentId) ?? availableAgents[0];

  const activationState = currentAgent
    ? evaluateAgentActivationState(currentAgent, continuitySnapshot)
    : { isActivated: false, reasons: ["No agent selected."], badgeText: "Unavailable" };

  const handleExecute = async () => {
    if (!currentAgent || !prompt.trim()) return;
    if (!dryRun && (isLoading || !activationState.isActivated)) {
      setActionError(
        activationState.reasons.join(" ") || "Agent readiness is still being checked."
      );
      return;
    }

    setIsExecuting(true);
    setActionNotice(null);
    setActionError(null);
    setExecutionResult(null);

    try {
      const { result, availability } = await executeAgentTask({
        agentId: currentAgent.id,
        tenantId: "session",
        domain,
        domainId: domain,
        viewId,
        prompt,
        entityId: selectedEntityId.trim() || undefined,
        entityType: focusedEntityType || domain,
        autonomyLevel,
        routeProfileOverride: selectedProfile,
        dryRun,
      });
      if (!mounted.current) return;
      setExecutionResult(result);
      const output = result.output as {
        workCreateError?: string;
        durableRegistration?: { ok: boolean; status: number };
        memoryCandidateId?: string;
        memoryStageError?: string;
        participation?: { workId?: string | null; durableObjects?: { participationId?: string } };
      };
      if (
        result.status === "blocked" ||
        result.status === "failed" ||
        (!availability.available && !dryRun)
      ) {
        setActionError(availability.reasons.join(" ") || "Agent task did not complete.");
      } else if (output?.workCreateError && !dryRun) {
        setActionError(`Canonical Work required: ${output.workCreateError}`);
      } else if (output?.durableRegistration && !output.durableRegistration.ok && !dryRun) {
        setActionError(
          `TenantBrain registration unavailable (${output.durableRegistration.status}) — Work may still exist.`
        );
      } else if (output?.memoryStageError && !dryRun) {
        setActionError(`Memory candidate staging failed: ${output.memoryStageError}`);
      } else if (output?.memoryCandidateId) {
        setActionNotice(
          `Memory candidate ${output.memoryCandidateId} queued for governance review (not approved memory).`
        );
      }
    } catch (err) {
      console.error("Agent execution failed:", err);
      setActionError("Agent dispatch failed — no success state recorded.");
    } finally {
      setIsExecuting(false);
    }
  };

  const handleActionClick = async (
    actionType: "store_in_spine" | "ask_twin" | "assign_twin" | "approve_action"
  ) => {
    setActionNotice(null);
    setActionError(null);
    const proposal = executionResult?.proposal;
    const prepareBody = (
      proposal?.recommendedAction.payload as { prepareBody?: Record<string, unknown> }
    )?.prepareBody;

    if (actionType === "ask_twin") {
      openAIWorkbench({ domain, viewId, entityId: selectedEntityId, proposalId: proposal?.id });
      onContextAction?.(actionType, proposal);
      setActionNotice(
        "Twin workbench opened with current Work context (interpretation until verified)."
      );
      return;
    }

    if (actionType === "approve_action") {
      if (!prepareBody) {
        setActionError("No persisted handoff package — approval cannot be recorded.");
        return;
      }
      const res = await fetch("/api/handoff/prepare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(prepareBody),
      });
      if (!mounted.current) return;
      if (!res.ok) {
        setActionError(`Approval handoff failed (${res.status}) — execution not authorized.`);
        return;
      }
      onContextAction?.(actionType, proposal);
      setActionNotice("Handoff package submitted for exact-version human approval.");
      return;
    }

    if (actionType === "store_in_spine") {
      const summary =
        proposal?.summary ??
        executionResult?.reasoningChain?.find((s) => s.phase === "Orient")?.details ??
        prompt;
      if (!summary?.trim()) {
        setActionError("Nothing to stage — run an agent or add a prompt first.");
        return;
      }
      const output = executionResult?.output as {
        runOutcome?: "succeeded" | "partial" | "failed";
        participation?: {
          workId?: string | null;
          correlationId?: string;
          durableObjects?: { participationId?: string };
        };
      };
      const res = await fetch("/api/memory-promotion/stage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: proposal?.title ?? `${currentAgent?.name ?? "Agent"} insight`,
          content: summary,
          agent_catalog_id: currentAgent?.id,
          work_id: output?.participation?.workId ?? undefined,
          participation_id: output?.participation?.durableObjects?.participationId,
          correlation_id: output?.participation?.correlationId,
          outcome_status: output?.runOutcome ?? "partial",
          category: proposal ? "agent_proposal" : "agent_interpretation",
        }),
      });
      if (!mounted.current) return;
      if (!res.ok) {
        const err = (await res.json().catch(() => null)) as { error?: string } | null;
        setActionError(err?.error ?? `Staging failed (${res.status}).`);
        return;
      }
      const staged = (await res.json()) as { memory_id?: string };
      if (!mounted.current) return;
      onContextAction?.(actionType, { memoryId: staged.memory_id, proposal });
      setActionNotice(
        staged.memory_id
          ? `Candidate ${staged.memory_id} staged for promotion review — not organizational truth yet.`
          : "Candidate staged for promotion review."
      );
      return;
    }

    if (actionType === "assign_twin") {
      if (!proposal?.id) {
        setActionError("No durable proposal id — assign aborted.");
        return;
      }
      onContextAction?.(actionType, proposal);
      setActionNotice(
        "Assignment recorded against proposal id (awaiting approval before execution)."
      );
    }
  };

  if (!currentAgent) return <p role="status">No agent is available for this Work view.</p>;

  return (
    <div className="flex flex-col gap-6 p-1 text-card-foreground">
      {/* Header & Continuity Banner */}
      <div className="flex flex-col gap-2 rounded-xl border border-primary/20 bg-gradient-to-r from-primary/10 via-primary/5 to-transparent p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-lg bg-primary/20 text-primary">
              <Bot className="size-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-foreground">{domainTitle} Agent Fleet</h3>
                <Badge
                  variant={activationState.isActivated && !isLoading ? "default" : "secondary"}
                >
                  {isLoading ? "Checking readiness" : activationState.badgeText}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                Active context bound to {domain}. Golden rule: AI proposes, human approves.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
            <span className="flex items-center gap-1 rounded bg-secondary/80 px-2 py-1">
              <Database className="size-3 text-primary" /> {continuitySnapshot.totalMemories}{" "}
              context rows
            </span>
            <span className="flex items-center gap-1 rounded bg-secondary/80 px-2 py-1">
              <Zap className="size-3 text-amber-500" /> {continuitySnapshot.signalsAvailable}{" "}
              signals
            </span>
            <span className="flex items-center gap-1 rounded bg-secondary/80 px-2 py-1">
              <Shield className="size-3 text-emerald-500" /> Zero-Trust
            </span>
          </div>
        </div>
      </div>

      <MemoryScopeGuide current="agent" />

      <Alert role="status" aria-live="polite" id={`${formId}-readiness`}>
        <Shield aria-hidden="true" />
        <AlertTitle>Dispatch readiness</AlertTitle>
        <AlertDescription>
          <div className="flex flex-col gap-3">
            {isLoading ? (
              <p>Checking authorized Business Context…</p>
            ) : activationState.reasons.length ? (
              <ul className="flex list-disc flex-col gap-1 pl-4">
                {activationState.reasons.map((reason) => (
                  <li key={reason}>{reason}</li>
                ))}
              </ul>
            ) : (
              <p>
                Context requirements are met for proposal preparation, not proof of live execution.
              </p>
            )}
            <p>
              A dry run creates no Work or proposal. Provider access is checked for each action;
              consequential actions still require human approval.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isValidating}
                onClick={() => void refreshIdentity()}
              >
                <RotateCw data-icon="inline-start" aria-hidden="true" />
                Refresh readiness
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                aria-expanded={showConnections}
                aria-controls={`${formId}-connections`}
                onClick={() => setShowConnections((shown) => !shown)}
              >
                Connections for this user
              </Button>
            </div>
          </div>
        </AlertDescription>
      </Alert>
      {showConnections && (
        <div id={`${formId}-connections`}>
          <ConnectorMarketplace returnTo={pathname ?? "/marketplace"} />
        </div>
      )}

      {/* Fleet Picker Tabs */}
      <div className="flex flex-col gap-2">
        <label className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
          Select Active Agent
        </label>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {availableAgents.map((agent) => {
            const isSelected = agent.id === currentAgent.id;
            return (
              <button
                key={agent.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => {
                  setSelectedAgentId(agent.id);
                  setSelectedProfile(agent.routeProfile);
                  setAutonomyLevel(agent.autonomyLevel);
                  setExecutionResult(null);
                  setActionNotice(null);
                  setActionError(null);
                }}
                className={`flex flex-col items-start gap-1 rounded-lg border p-3 text-left transition ${
                  isSelected
                    ? "border-primary bg-primary/10 shadow-sm"
                    : "border-border bg-card/60 hover:border-primary/50 hover:bg-card"
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="font-medium text-xs text-foreground truncate">{agent.name}</span>
                  {isSelected && <Check className="size-3.5 text-primary shrink-0" />}
                </div>
                <span className="font-mono text-[10px] text-muted-foreground uppercase truncate">
                  {agent.role}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Agent Details Card */}
      <div className="flex flex-col gap-3 rounded-lg border border-border bg-card/40 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/50 pb-3">
          <div>
            <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <Sparkles className="size-4 text-primary" />
              {currentAgent.name}
              <span className="rounded bg-secondary px-2 py-0.5 font-mono text-[10px] uppercase text-muted-foreground">
                {currentAgent.category}
              </span>
            </h4>
            <p className="mt-1 text-xs text-muted-foreground">{currentAgent.description}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-md border border-border bg-secondary/50 px-2 py-1 font-mono text-[11px] text-muted-foreground">
              Route: {currentAgent.routeProfile}
            </span>
            <span className="rounded-md border border-border bg-secondary/50 px-2 py-1 font-mono text-[11px] text-muted-foreground">
              Autonomy: {currentAgent.autonomyLevel}
            </span>
          </div>
        </div>

        {/* Capabilities Pill Strip */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-[11px] font-mono text-muted-foreground mr-1">Capabilities:</span>
          {currentAgent.capabilities.map((cap) => (
            <span
              key={cap.id}
              className="inline-flex items-center gap-1 rounded bg-secondary px-2 py-0.5 font-mono text-[10px] text-secondary-foreground"
            >
              <CheckCircle2 className="size-2.5 text-primary" />
              {cap.name}
            </span>
          ))}
        </div>

        {/* Sample Prompt Templates */}
        {currentAgent.samplePrompts && currentAgent.samplePrompts.length > 0 && (
          <div className="mt-2 flex flex-col gap-1.5 border-t border-border/40 pt-2">
            <span className="text-[11px] font-mono text-muted-foreground">Sample Prompts:</span>
            <div className="flex flex-wrap gap-1.5">
              {currentAgent.samplePrompts.map((sample, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setPrompt(sample)}
                  className="rounded-md border border-border/80 bg-background/80 px-2.5 py-1 text-left text-xs text-foreground/90 transition-colors hover:border-primary hover:bg-primary/5"
                >
                  &ldquo;{sample}&rdquo;
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Execution Form */}
      <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4">
        <div className="flex items-center justify-between">
          <h4 className="font-semibold text-sm text-foreground flex items-center gap-2">
            <Play className="size-4 text-primary" />
            Dispatch Agent Task
          </h4>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-1.5 text-xs text-muted-foreground cursor-pointer">
              <input
                type="checkbox"
                checked={dryRun}
                onChange={(e) => setDryRun(e.target.checked)}
                className="size-3.5 rounded border-border text-primary focus:ring-primary"
              />
              <span>Dry run (no dispatch)</span>
            </label>
          </div>
        </div>

        {/* Prompt Input */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={`${formId}-prompt`}
            className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground"
          >
            Instruction / Query Prompt
          </label>
          <textarea
            id={`${formId}-prompt`}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={`Instruct ${currentAgent.name}. Describe the work for the Twin to propose.`}
            rows={3}
            className="w-full rounded-lg border border-border bg-background p-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>

        {/* Config Options Strip */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="flex flex-col gap-1">
            <label
              htmlFor={`${formId}-entity`}
              className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground"
            >
              Target Entity Ref
            </label>
            <input
              id={`${formId}-entity`}
              type="text"
              value={selectedEntityId}
              onChange={(e) => setSelectedEntityId(e.target.value)}
              className="rounded-md border border-border bg-background px-2.5 py-1.5 font-mono text-xs text-foreground focus:border-primary focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor={`${formId}-routing`}
              className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground"
            >
              Model Routing
            </label>
            <select
              id={`${formId}-routing`}
              value={selectedProfile}
              onChange={(e) => setSelectedProfile(e.target.value as RouteProfile)}
              className="rounded-md border border-border bg-background px-2.5 py-1.5 text-xs text-foreground focus:border-primary focus:outline-none"
            >
              {ROUTE_PROFILES.map((profile) => (
                <option key={profile} value={profile}>
                  {profile}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor={`${formId}-autonomy`}
              className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground"
            >
              Autonomy Level
            </label>
            <select
              id={`${formId}-autonomy`}
              value={autonomyLevel}
              onChange={(e) => setAutonomyLevel(e.target.value as typeof autonomyLevel)}
              className="rounded-md border border-border bg-background px-2.5 py-1.5 text-xs text-foreground focus:border-primary focus:outline-none"
            >
              <option value="supervised">Supervised (Human signs off)</option>
              <option value="silent">Silent (Internal telemetry only)</option>
              <option value="autonomous">Autonomous (Low-risk auto-act)</option>
            </select>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <Button
            type="button"
            disabled={
              isExecuting ||
              !prompt.trim() ||
              (!dryRun && (isLoading || !activationState.isActivated))
            }
            aria-describedby={`${formId}-readiness`}
            aria-busy={isExecuting}
            onClick={handleExecute}
          >
            {isExecuting ? (
              <>
                <RotateCw data-icon="inline-start" className="animate-spin" aria-hidden="true" />
                {dryRun ? "Checking preview…" : "Preparing proposal…"}
              </>
            ) : (
              <>
                <Play data-icon="inline-start" aria-hidden="true" />
                {dryRun ? "Preview" : "Run"} {currentAgent.name}
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Action Notice Alert */}
      {actionError && (
        <div className="flex items-center gap-2.5 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-700 dark:text-amber-300">
          <AlertTriangle className="size-4 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      {actionNotice && (
        <div className="flex items-center gap-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-400">
          <CheckCircle2 className="size-4 shrink-0 text-emerald-500" />
          <span>{actionNotice}</span>
        </div>
      )}

      {/* Execution Results View */}
      {executionResult && (
        <div className="flex flex-col gap-4 rounded-xl border border-primary/30 bg-card p-4 shadow-sm animate-in fade-in duration-200">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
            <div className="flex items-center gap-2">
              <span className="flex size-6 items-center justify-center rounded-full bg-primary/20 text-primary">
                <Check className="size-3.5" />
              </span>
              <h4 className="text-sm font-semibold text-foreground">
                Execution Output & OODA Reasoning Chain
              </h4>
            </div>
            <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-muted-foreground">
              <span>Latency: {executionResult.latencyMs}ms</span>
              <span>Tokens: {executionResult.tokensUsed}</span>
              <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-emerald-500">
                {executionResult.status}
              </span>
              {(() => {
                const out = executionResult.output as {
                  participation?: {
                    workId?: string | null;
                    durableObjects?: { participationId?: string; tenantBrainInstanceKey?: string };
                  };
                  memoryCandidateId?: string;
                };
                const workId = out?.participation?.workId;
                const partId = out?.participation?.durableObjects?.participationId;
                return (
                  <>
                    {workId ? (
                      <span className="rounded bg-secondary px-2 py-0.5" title="Canonical Work id">
                        work: {workId}
                      </span>
                    ) : null}
                    {partId ? (
                      <span
                        className="rounded bg-secondary px-2 py-0.5"
                        title="TenantBrain participation"
                      >
                        do: {partId.slice(0, 12)}…
                      </span>
                    ) : null}
                    {out?.memoryCandidateId ? (
                      <span className="rounded bg-amber-500/10 px-2 py-0.5 text-amber-600 dark:text-amber-400">
                        mem: {out.memoryCandidateId.slice(0, 8)}…
                      </span>
                    ) : null}
                  </>
                );
              })()}
            </div>
          </div>

          {/* OODA Reasoning Chain */}
          <div className="flex flex-col gap-2.5">
            <h5 className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              OODA Reasoning Progression
            </h5>
            <div className="grid grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-4">
              {executionResult.reasoningChain.map((step) => (
                <div
                  key={step.step}
                  className="flex flex-col gap-1 rounded-lg border border-border/80 bg-secondary/30 p-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="rounded bg-primary/20 px-2 py-0.5 font-mono text-[10px] font-semibold text-primary">
                      {step.phase}
                    </span>
                    {step.confidence !== undefined && (
                      <span className="font-mono text-[10px] text-muted-foreground">
                        {Math.round(step.confidence * 100)}% conf
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs font-semibold text-foreground">{step.title}</p>
                  <p className="text-[11px] leading-relaxed text-muted-foreground">
                    {step.details}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Generated Proposal Card */}
          {executionResult.proposal && (
            <div className="flex flex-col gap-3 rounded-lg border border-border bg-gradient-to-br from-card to-secondary/20 p-4">
              <div className="flex items-center justify-between">
                <h5 className="text-xs font-semibold text-foreground flex items-center gap-2">
                  <Sparkles className="size-3.5 text-primary" />
                  {executionResult.proposal.title}
                </h5>
                <span className="rounded bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-medium text-emerald-500">
                  Confidence: {Math.round(executionResult.proposal.confidence * 100)}%
                </span>
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {executionResult.proposal.summary}
              </p>

              {/* Contextual Action Buttons (Four Buttons Rule Attached Directly) */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3">
                <span className="font-mono text-[11px] text-muted-foreground">
                  Contextual Four-Buttons Affordance:
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleActionClick("store_in_spine")}
                    className="flex items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-secondary transition-colors"
                  >
                    <Database className="size-3 text-blue-500" />
                    Store in Spine
                  </button>
                  <button
                    type="button"
                    onClick={() => handleActionClick("ask_twin")}
                    className="flex items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-secondary transition-colors"
                  >
                    <Sparkles className="size-3 text-purple-500" />
                    Ask your Twin
                  </button>
                  <button
                    type="button"
                    onClick={() => handleActionClick("assign_twin")}
                    className="flex items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-secondary transition-colors"
                  >
                    <Workflow className="size-3 text-amber-500" />
                    Assign your Twin
                  </button>
                  <button
                    type="button"
                    onClick={() => handleActionClick("approve_action")}
                    className="flex items-center gap-1.5 rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 transition-colors shadow-sm"
                  >
                    <CheckCircle2 className="size-3" />
                    Approve Twin&apos;s Action
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Raw JSON Trace Toggle */}
          <details className="mt-1">
            <summary className="cursor-pointer font-mono text-[11px] text-muted-foreground hover:text-foreground">
              View Raw Execution Telemetry JSON
            </summary>
            <pre className="mt-2 max-h-56 overflow-auto rounded-lg bg-black/80 p-3 font-mono text-[11px] text-emerald-400">
              {JSON.stringify(executionResult, null, 2)}
            </pre>
          </details>
        </div>
      )}
    </div>
  );
}
