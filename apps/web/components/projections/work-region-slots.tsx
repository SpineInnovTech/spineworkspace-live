"use client";

/**
 * Canonical Work composition: one workbook mode, one authorized projection,
 * and contextual tools declared by that projection.
 */

import dynamic from "next/dynamic";
import { createContext, useCallback, useContext, useEffect, useId, useLayoutEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  canonicalWorkbenchMode,
  workbenchModePath,
  type WorkbenchMode,
} from "@spineworkspace/workbench-config";
import { BlueprintModeBar } from "@/components/workbench/blueprint/blueprint-mode-bar";
import { KpiStrip } from "@/components/projections/work-context-rail";
import { TwinProjectionSurface } from "@/components/projections/twin-projection-surface";
import type { CanvasBlock } from "@spineworkspace/contracts";
import type { ProjectionRouteResult } from "@/lib/projection-route-loader";
import type { ProjectionRecord } from "@/components/projections/projection-surfaces";
import type { SelectedEntity } from "@/components/projections/projection-shell";
import { publishRoutedDepartmentProfile } from "@/lib/department-profile-bridge";
import Link from "next/link";
import type {
  ResolvedBindingDescriptor,
  ResolvedProjectionProfile,
  ResolvedWorkView,
} from "@spineworkspace/workbench-config";

import { type AuthorizedProjectionPayload } from "@/components/projections/domain-view-shell";
import { getRuntimeDomainView } from "@/components/l1/domain-view-runtime-registry";
import type { ActiveContextBundle } from "@spineworkspace/context-contracts";
import type { ActiveContextState } from "@/lib/projection-route-loader";
const InteractiveCanvasSurface = dynamic<any>(
  () =>
    import("@/components/canvas/interactive-canvas-surface").then((m) => ({
      default: m.InteractiveCanvasSurface,
    })),
  { ssr: false }
);
const CanvasSurface = dynamic<any>(
  () =>
    import("@/components/projections/canvas-surface").then((m) => ({ default: m.CanvasSurface })),
  { ssr: false }
);
import { canvasNodesFromPayload } from "@/components/projections/canvas-nodes-from-payload";
import { ProjectionDataProvider } from "@/lib/hooks/use-hydrate-projection";
import type { CanvasBlockDefinition } from "@/lib/projection-registry/registry";
import { ApiError } from "@/lib/api-client";
import {
  approveWorkbenchCapabilityPlan,
  cancelWorkbenchCapabilityPlan,
  isGovernedWorkbenchClosureComplete,
  proposeWorkbenchCapability,
  refreshWorkProjectionSurface,
  type WorkbenchApproveResponse,
  type WorkbenchPlanDetails,
} from "@/lib/workbench/governed-capability-flow";
import { cn } from "@/lib/utils";
import { CapabilityInputReview } from "./capability-input-review";
import { usePendingCapabilityPlans, type PendingCapabilityPlan } from "@/lib/workbench/use-pending-capability-plans";

const SavedActionStatus = createContext<{
  failures: Record<string, () => void>;
  report: (id: string, retry: (() => void) | null) => void;
} | null>(null);

function SavedActionStatusProvider({ children }: { children: ReactNode }) {
  const [failures, setFailures] = useState<Record<string, () => void>>({});
  const report = useCallback((id: string, retry: (() => void) | null) => {
    setFailures(current => {
      if (current[id] === retry || (!retry && !current[id])) return current;
      const next = { ...current };
      if (retry) next[id] = retry; else delete next[id];
      return next;
    });
  }, []);
  return <SavedActionStatus.Provider value={{ failures, report }}>{children}</SavedActionStatus.Provider>;
}

function SavedActionBanner() {
  const status = useContext(SavedActionStatus);
  if (!status || !Object.keys(status.failures).length) return null;
  return <div role="status" className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-muted/30 px-6 py-3 text-sm">
    <p>Saved actions could not be checked. Retry before proposing an action.</p>
    <button type="button" className="min-h-11 font-medium underline" onClick={() => Object.values(status.failures).forEach(retry => retry())}>Check again</button>
  </div>;
}

function projectionPayloadMatches(
  expected: ResolvedProjectionProfile,
  view: ResolvedWorkView,
  payload: AuthorizedProjectionPayload
): boolean {
  const profile = payload.workbench?.profile;
  const selected = profile?.selectedView;
  if (!profile?.dimensions || !payload.workbench || !payload.metadata) return false;
  return (
    profile.status === "configured" &&
    expected.status === "configured" &&
    profile.projectionId === expected.projectionId &&
    profile.dimensions.tenantId === expected.dimensions.tenantId &&
    profile.dimensions.workspaceId === expected.dimensions.workspaceId &&
    profile.dimensions.principalId === expected.dimensions.principalId &&
    profile.dimensions.policySnapshotId === expected.dimensions.policySnapshotId &&
    Boolean(profile.projectionId) &&
    profile.projectionId === payload.workbench.projection_id &&
    profile.dimensions.tenantId === payload.workbench.tenant_id &&
    profile.dimensions.workspaceId === payload.workbench.workspace_id &&
    (payload.metadata.source_tenants.length > 0 && payload.metadata.source_tenants.every((tenant) => tenant === payload.workbench.tenant_id)) &&
    Boolean(selected) &&
    selected?.id === view.id &&
    selected?.path === view.path &&
    selected?.kind === view.kind &&
    selected?.entity === view.entity
  );
}

function capabilityIdForBinding(binding: ResolvedBindingDescriptor): string | null {
  if (binding.capabilityRef?.trim()) return binding.capabilityRef.trim();
  if (binding.execution.kind === "executable_binding" && binding.execution.bindingRef.trim()) {
    return binding.execution.bindingRef.trim();
  }
  return null;
}

function BindingRow({
  binding,
  expectedViewId,
  expectedEntityId,
  authority,
}: {
  authority: { tenantId: string; workspaceId: string; principalId: string };
  binding: ResolvedBindingDescriptor;
  expectedViewId?: string;
  expectedEntityId?: string;
}) {
  const router = useRouter();
  const actionStatus = useContext(SavedActionStatus);
  const reportActionStatus = actionStatus?.report;
  const rowId = useId();
  const capabilityId = capabilityIdForBinding(binding);
  const [phase, setPhase] = useState<
    "idle" | "submitting" | "proposed" | "approving" | "acknowledged" | "reconciled" | "error"
  >("idle");
  const [liveMessage, setLiveMessage] = useState("");
  const [cancellationError, setCancellationError] = useState<string | null>(null);
  const [approvalFeedback, setApprovalFeedback] = useState<string | null>(null);
  const [planId, setPlanId] = useState<string | null>(null);
  const [closure, setClosure] = useState<WorkbenchApproveResponse | null>(null);

  const [inputOpen, setInputOpen] = useState(false);
  const [preparedPlan, setPreparedPlan] = useState<WorkbenchPlanDetails | PendingCapabilityPlan | null>(null);
  const resumed = usePendingCapabilityPlans(capabilityId && expectedViewId ? {
    ...authority, capabilityId, viewId: expectedViewId, entityId: expectedEntityId,
  } : null, inputOpen || phase === "approving", preparedPlan !== null);
  useEffect(() => {
    reportActionStatus?.(rowId, resumed.state === "error" && capabilityId ? resumed.refresh : null);
    return () => reportActionStatus?.(rowId, null);
  }, [reportActionStatus, rowId, resumed.state, resumed.refresh, capabilityId]);
  useEffect(() => {
    if (resumed.state !== "ready") {
      // A failed cancel refreshes the saved action. Keep the review and the
      // disabled "Review pending action" control until that read settles.
      if (resumed.state === "loading" && cancellationError) return;
      setInputOpen(false);
      setPreparedPlan(null);
      setPlanId(null);
      setPhase("idle");
      setLiveMessage(resumed.state === "error" ? "" : "Checking saved actions…");
      return;
    }
    const plan = resumed.plans[0];
    setPreparedPlan(plan ?? null);
    setPlanId(plan?.id ?? null);
    setClosure(null);
    const unconfirmedPending = Boolean(cancellationError) && plan?.status === "pending_approval";
    setPhase(unconfirmedPending ? "error" : plan ? (plan.status === "pending_approval" ? "proposed" : "acknowledged") : "idle");
    setLiveMessage(plan ? (plan.status === "pending_approval" ? "Saved action ready for review." : "This action was submitted. Verification is still pending.") : resumed.truncated ? "More saved actions need review. Refresh or contact your workspace administrator before proposing another action." : "");
  }, [cancellationError, resumed.state, resumed.plans, resumed.truncated]);
  function acceptPreparedPlan(plan: WorkbenchPlanDetails) {
    setInputOpen(false);
    setPreparedPlan(plan);
    setPlanId(plan.id);
    setClosure(null);
    setPhase("proposed");
    setLiveMessage(`${binding.label} proposed — pending approval`);
  }

  async function cancelExecution() {
    if (!planId || phase !== "proposed") return;
    setCancellationError(null);
    setPhase("approving");
    setLiveMessage("Cancelling pending action…");
    try {
      await cancelWorkbenchCapabilityPlan(planId);
      setPreparedPlan(null); setPlanId(null); setPhase("idle");
      setLiveMessage("Pending action cancelled.");
    } catch {
      setPhase("error"); setCancellationError("Cancellation was not confirmed. The saved action has been refreshed; review its status before continuing.");
    } finally { resumed.refresh(); }
  }

  async function approveExecution() {
    if (!planId || phase === "approving") return;
    setApprovalFeedback(null);
    setPhase("approving");
    setLiveMessage(`Approving ${binding.label}…`);
    try {
      const result = await approveWorkbenchCapabilityPlan(planId);
      setClosure(result);
      if (result.acknowledged === true && !isGovernedWorkbenchClosureComplete(result)) {
        setPhase("acknowledged");
        setApprovalFeedback(
          `${binding.label} acknowledged — verification pending (not marked complete)`
        );
        return;
      }
      if (!isGovernedWorkbenchClosureComplete(result)) {
        setPhase("error");
        setApprovalFeedback(`${binding.label} approval did not reach reconciled closure`);
        return;
      }
      setPhase("reconciled");
      const verifiedAt = result.verification?.verified_at ?? result.verification?.verifiedAt;
      setApprovalFeedback(
        verifiedAt
          ? `${binding.label} reconciled at ${verifiedAt} — refreshing projection`
          : `${binding.label} executed and reconciled — refreshing projection`
      );
      refreshWorkProjectionSurface(router);
    } catch (error) {
      setPhase("error");
      setApprovalFeedback(
        error instanceof ApiError ? error.message : `Could not approve ${binding.label}`
      );
    } finally {
      // A missing response never permits replay. Re-read the durable decision
      // before showing approval or a new proposal again.
      setPhase("acknowledged");
      resumed.refresh();
    }
  }

  return (
    <li className="flex flex-col gap-2 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-foreground">{binding.label}</p>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground text-pretty">
          {binding.description}
        </p>
        {liveMessage ? (
          <p
            className={cn(
              "mt-2 text-xs",
              phase === "error" ? "text-destructive" : "text-muted-foreground"
            )}
            aria-live="polite"
          >
            {liveMessage}
          </p>
        ) : null}
        {approvalFeedback && <p role="status" className="mt-2 text-xs text-muted-foreground">{approvalFeedback}</p>}
        {cancellationError && <p role="alert" className="mt-2 text-xs text-destructive">{cancellationError}</p>}
        {resumed.state === "ready" && preparedPlan && <dl aria-label="Proposed changes" className="mt-2 space-y-1 text-xs">
          {Object.entries(preparedPlan.review).map(([name, value]) => <div key={name} className="flex gap-2"><dt className="capitalize text-muted-foreground">{name.replace(/([a-z])([A-Z])/g, "$1 $2")}</dt><dd className="break-words">{Array.isArray(value) ? value.join(", ") : String(value)}</dd></div>)}
        </dl>}
        {resumed.state === "ready" && resumed.plans.length > 1 && <label className="mt-2 block text-xs">Saved action
          <select className="ml-2 rounded border border-border bg-background p-2" value={planId ?? ""} onChange={(event) => {
            const plan = resumed.plans.find((candidate) => candidate.id === event.target.value);
            if (!plan) return;
            setPreparedPlan(plan); setPlanId(plan.id); setClosure(null);
            setPhase(plan.status === "pending_approval" ? "proposed" : "acknowledged");
            setLiveMessage(plan.status === "pending_approval" ? "Saved action ready for review." : "This action was submitted. Verification is still pending.");
          }}>{resumed.plans.map((plan, index) => <option key={plan.id} value={plan.id}>Action {index + 1} · {plan.status === "pending_approval" ? "Awaiting approval" : "Verification pending"}</option>)}</select>
        </label>}
        {closure?.verification?.state ? (
          <p className="mt-1 font-mono text-[10px] text-muted-foreground">
            verification:{closure.verification.state}
            {closure.governed?.reconciliation_state
              ? ` · hermes:${closure.governed.reconciliation_state}`
              : ""}
          </p>
        ) : null}
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-2 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
        {binding.trigger ? (
          <span className="rounded bg-muted px-2 py-0.5 font-mono">{binding.trigger}</span>
        ) : null}
        <span className="rounded bg-muted px-2 py-0.5 font-mono">
          {capabilityId ? "Requires approval" : "Not available"}
        </span>
        {capabilityId ? (
          <>
            <button
              type="button"
              onClick={() => setInputOpen(true)}
              disabled={
                resumed.state !== "ready" || resumed.truncated || resumed.plans.length > 0 ||
                planId !== null ||
                phase === "submitting" ||
                phase === "proposed" ||
                phase === "approving" ||
                phase === "reconciled"
              }
              className="min-h-9 rounded-md border border-border bg-background px-3 text-xs font-medium normal-case tracking-normal text-foreground transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none"
            >
              {phase === "acknowledged"
                ? "Verification pending"
                : phase === "error" && planId
                  ? "Review pending action"
                  : phase === "submitting"
                ? "Proposing…"
                : phase === "proposed" || phase === "approving" || phase === "reconciled"
                  ? "Proposed"
                  : "Propose execution"}
            </button>
            {resumed.state === "ready" && planId && phase === "proposed" &&
              (!preparedPlan || !("canApprove" in preparedPlan) || (preparedPlan.canCancel ?? preparedPlan.canApprove)) &&
              <button type="button" className="min-h-9 rounded-md border border-border px-3 text-xs normal-case" onClick={() => void cancelExecution()}>Cancel pending action</button>}
            {resumed.state === "ready" && planId && phase === "proposed" &&
             (!preparedPlan || !("canApprove" in preparedPlan) || preparedPlan.canApprove) ? (
              <button
                type="button"
                data-testid={`approve-plan-${planId}`}
                onClick={() => void approveExecution()}
                className="min-h-9 rounded-md bg-primary px-3 text-xs font-medium normal-case tracking-normal text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
              >
                Approve
              </button>
            ) : null}
          </>
        ) : null}
      </div>
      {inputOpen && capabilityId && <CapabilityInputReview capabilityId={capabilityId} label={binding.label}
        expectedViewId={expectedViewId} expectedEntityId={expectedEntityId}
        onClose={() => setInputOpen(false)} onPrepared={acceptPreparedPlan} />}
    </li>
  );
}

function BindingSlot({
  title,
  bindings,
  scopeKey,
  expectedViewId,
  expectedEntityId,
  authority,
}: {
  authority: { tenantId: string; workspaceId: string; principalId: string };
  title: string;
  bindings: readonly ResolvedBindingDescriptor[];
  scopeKey: string;
  expectedViewId: string;
  expectedEntityId?: string;
}) {
  return (
    <section aria-label={title} className="space-y-4 px-6 py-8 sm:px-8">
      <h2 className="text-lg font-semibold tracking-tight text-pretty">{title}</h2>
      <p className="max-w-2xl text-sm text-muted-foreground text-pretty">
        Review the details before proposing an action. Approval is required before it runs.
      </p>
      <ul className="divide-y divide-border border-y border-border">
        {bindings.map((binding) => (
          <BindingRow key={`${scopeKey}:${binding.id}:${capabilityIdForBinding(binding)}:${expectedViewId}:${expectedEntityId ?? ""}`} binding={binding} authority={authority} expectedViewId={expectedViewId} expectedEntityId={expectedEntityId} />
        ))}
      </ul>
    </section>
  );
}

function TwinOodaSlot({ profile }: { profile: ResolvedProjectionProfile }) {
  const { controls, twinState } = profile.interactionPolicy;
  return (
    <section aria-label="Twin controls" className="space-y-4 px-6 py-8 sm:px-8">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="text-lg font-semibold tracking-tight text-pretty">Twin controls</h2>
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <span
            className={cn(
              "h-2 w-2 rounded-full",
              twinState === "material_signal"
                ? "bg-amber-500 motion-safe:animate-pulse"
                : "bg-muted-foreground/50"
            )}
            aria-hidden="true"
          />
          {twinState === "material_signal" ? "Needs attention" : "No new signals"}
        </span>
      </div>
      <p className="max-w-2xl text-sm text-muted-foreground text-pretty">
        Review suggestions here or open My Twin for a conversation. Actions still require your approval.
      </p>
      <ul className="flex flex-wrap gap-2">
        {controls.map((control) => (
          <li
            key={control.id}
            className="rounded-md border border-border bg-background px-3 py-1.5 text-xs font-medium"
          >
            {control.label}
          </li>
        ))}
      </ul>
    </section>
  );
}

type ContinuityPreview = {
  id: string;
  summary: string;
  plane: "org" | "user" | "work" | "compose";
  observedAt?: string;
};

function continuityFromActive(
  items: { memoryId: string; summary: string; observedAt: string }[] | undefined,
  plane: ContinuityPreview["plane"]
): ContinuityPreview[] {
  return (items ?? []).slice(0, 5).map((item) => ({
    id: item.memoryId,
    summary: item.summary,
    plane,
    observedAt: item.observedAt,
  }));
}

function continuityFromCompose(memory: unknown[]): ContinuityPreview[] {
  return memory.slice(0, 5).flatMap((entry, index) => {
    if (!entry || typeof entry !== "object") return [];
    const record = entry as Record<string, unknown>;
    const summary =
      typeof record.summary === "string"
        ? record.summary
        : typeof record.title === "string"
          ? record.title
          : typeof record.content === "string"
            ? record.content
            : null;
    if (!summary) return [];
    const id =
      typeof record.id === "string"
        ? record.id
        : typeof record.memoryId === "string"
          ? record.memoryId
          : `compose-${index}`;
    return [
      {
        id,
        summary,
        plane: "compose" as const,
        observedAt: typeof record.observedAt === "string" ? record.observedAt : undefined,
      },
    ];
  });
}

function MemorySlot({
  projectionId,
  profile,
  activeContext,
  authorizedPayload,
  activeContextState,
}: {
  projectionId: string;
  profile: ResolvedProjectionProfile;
  activeContext: ActiveContextBundle | null;
  authorizedPayload: AuthorizedProjectionPayload;
  activeContextState: ActiveContextState;
}) {
  const linkClass =
    "inline-flex min-h-9 items-center rounded-md border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none";

  const orgItems = continuityFromActive(activeContext?.memory?.organization, "org");
  const userItems = continuityFromActive(activeContext?.memory?.user, "user");
  const workItems = continuityFromActive(activeContext?.memory?.work, "work");
  const composeItems = continuityFromCompose(authorizedPayload.workbench.memory ?? []);
  const learnings = authorizedPayload.workbench.knowledge?.learnings ?? [];
  const proposals = authorizedPayload.workbench.twinContext?.recent_proposals ?? [];
  const { activeEntityId, activeWorkId } = profile.dimensions;
  const contextLabel =
    activeContextState === "available"
      ? "Work context ready"
      : activeContextState === "unavailable"
        ? "Work context unavailable"
        : activeContextState === "malformed"
          ? "Work context could not be read"
          : "Work context not loaded";

  function PreviewList({
    title,
    items,
    empty,
  }: {
    title: string;
    items: ContinuityPreview[];
    empty: string;
  }) {
    return (
      <div className="space-y-2">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{title}</p>
        {items.length === 0 ? (
          <p className="text-xs text-muted-foreground text-pretty">{empty}</p>
        ) : (
          <ul className="space-y-2">
            {items.map((item) => (
              <li
                key={`${item.plane}-${item.id}`}
                className="rounded-md border border-border bg-background/60 px-3 py-2"
              >
                <p className="text-sm text-foreground text-pretty">{item.summary}</p>
                {item.observedAt ? (
                  <p className="mt-1 font-mono text-[10px] text-muted-foreground">
                    {item.observedAt}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  }

  return (
    <section aria-label="Memory" className="space-y-6 px-6 py-8 sm:px-8">
      <div>
        <h2 className="text-lg font-semibold tracking-tight text-pretty">Memory</h2>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground text-pretty">
          Review the decisions and context saved for this work. Your private notes stay personal unless you choose to share them.
        </p>
      </div>
      <ul className="divide-y divide-border border-y border-border">
        <li className="flex flex-col gap-3 py-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
          <div className="min-w-0 flex-1 space-y-3">
            <div>
              <p className="text-sm font-medium text-foreground">Team history</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground text-pretty">
                Shared decisions and learnings are reviewed before they become part of your team’s history.
              </p>
            </div>
            <PreviewList
              title="In this Work context"
              items={[...orgItems, ...composeItems.filter((item) => item.plane === "compose")]}
              empty="No shared history is attached to this work yet."
            />
            {learnings.length > 0 ? (
              <p className="text-xs text-muted-foreground">
                {learnings.length} saved learning{learnings.length === 1 ? "" : "s"} for this work
              </p>
            ) : null}
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <span className="rounded bg-muted px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground font-mono">
              governed
            </span>
            <Link href="/platform/memory-continuity" className={linkClass}>
              Open Memory & Continuity
            </Link>
          </div>
        </li>
        <li className="flex flex-col gap-3 py-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
          <div className="min-w-0 flex-1 space-y-3">
            <div>
              <p className="text-sm font-medium text-foreground">Personal history</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground text-pretty">
                Your notes, knowledge and private working context.
              </p>
            </div>
            <PreviewList
              title="Personal continuity"
              items={userItems}
              empty="No personal history is available here yet. Open your notes or knowledge to get started."
            />
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <span className="rounded bg-muted px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground font-mono">
              personal
            </span>
            <Link href="/personal/notes" className={linkClass}>
              Open notes
            </Link>
            <Link href="/personal/knowledge" className={linkClass}>
              Open knowledge
            </Link>
          </div>
        </li>
        <li className="flex flex-col gap-3 py-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
          <div className="min-w-0 flex-1 space-y-3">
            <div>
              <p className="text-sm font-medium text-foreground">Work continuity</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground text-pretty">
                Your saved actions, workflows and Twin suggestions use the current account
                and work context. Review the supporting history before taking the next step.
              </p>
            </div>
            <dl className="grid gap-2 text-xs sm:grid-cols-2">
              <div className="rounded-md border border-border px-3 py-2">
                <dt className="text-muted-foreground">Active Work</dt>
                <dd className="mt-0.5 font-mono text-foreground">{activeWorkId ?? "none"}</dd>
              </div>
              <div className="rounded-md border border-border px-3 py-2">
                <dt className="text-muted-foreground">Active entity</dt>
                <dd className="mt-0.5 font-mono text-foreground">{activeEntityId ?? "none"}</dd>
              </div>
              <div className="rounded-md border border-border px-3 py-2">
                <dt className="text-muted-foreground">Context</dt>
                <dd className="mt-0.5 text-foreground">{contextLabel}</dd>
              </div>
              <div className="rounded-md border border-border px-3 py-2">
                <dt className="text-muted-foreground">Twin proposals</dt>
                <dd className="mt-0.5 font-mono text-foreground">{proposals.length}</dd>
              </div>
            </dl>
            <PreviewList
              title="Work-scoped memory"
              items={workItems}
              empty="No work-scoped memory yet — continuity accumulates as Work and Twin actions land."
            />
          </div>
          <span className="shrink-0 rounded bg-muted px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground font-mono">
            work
          </span>
        </li>
      </ul>
    </section>
  );
}

/** One route/mode owner. Reuses the recovered views; no role or tenant authority is chosen in the browser. */
export function WorkRegionSlots({
  profile,
  view,
  canvasBlocks: _canvasBlocks,
  authorizedPayload,
  activeContext,
  activeContextState,
  authorityKey,
  workbenchContent,
  readyResult,
  showModeBar = true,
}: {
  profile: ResolvedProjectionProfile;
  view: ResolvedWorkView;
  canvasBlocks?: CanvasBlockDefinition[];
  authorizedPayload: AuthorizedProjectionPayload;
  activeContext: ActiveContextBundle | null;
  activeContextState: ActiveContextState;
  authorityKey: string;
  workbenchContent?: ReactNode;
  readyResult?: Extract<ProjectionRouteResult, { status: "ready" }>;
  showModeBar?: boolean;
}) {
  const validProjection = projectionPayloadMatches(profile, view, authorizedPayload) &&
    (!readyResult || (readyResult.authorityKey === authorityKey &&
      projectionPayloadMatches(profile, view, readyResult.payload) &&
      projectionPayloadMatches(readyResult.profile, readyResult.view, authorizedPayload)));
  useLayoutEffect(() => {
    if (validProjection) publishRoutedDepartmentProfile(profile);
  }, [profile, validProjection]);
  const router = useRouter(),
    pathname = usePathname(),
    query = useSearchParams();
  const queryText = query.toString();
  const requestedMode = canonicalWorkbenchMode(query.get("mode") ?? query.get("surface"));
  const [pendingMode, setPendingMode] = useState<WorkbenchMode | null>(null);
  useLayoutEffect(() => {
    setPendingMode(null);
  }, [pathname, queryText]);
  const mode = pendingMode ?? requestedMode ?? "workbench";
  const path = pathname + (queryText ? `?${queryText}` : "");
  function changeMode(next: WorkbenchMode, entityId?: string) {
    let destination = workbenchModePath(path, next);
    if (destination && entityId && entities.some((entity) => entity.id === entityId)) {
      const url = new URL(destination, window.location.origin);
      url.searchParams.delete("entityId");
      url.searchParams.set("entity", entityId);
      destination = url.pathname + url.search;
    }
    if (!destination) return;
    setPendingMode(next);
    router.replace(destination, { scroll: false });
  }
  const entities = Object.values(authorizedPayload.workbench.entities).flat();
  const requestedEntityId =
    query.get("entityId") ?? query.get("entity") ?? profile.dimensions.activeEntityId;
  const focal = entities.find((entity) => entity.id === requestedEntityId) ?? null;
  const records: ProjectionRecord[] = entities.map((entity) => ({
    id: entity.id,
    title: entity.name,
    type: entity.entity_type,
    status: entity.status ?? "—",
    owner: typeof entity.metadata?.owner === "string" ? entity.metadata?.owner : "—",
    stage: typeof entity.metadata?.stage === "string" ? entity.metadata?.stage : "—",
    updated: entity.updated_at,
  }));
  const selected: SelectedEntity | null = focal
    ? { id: focal.id, title: focal.name, name: focal.name, type: focal.entity_type }
    : null;
  function selectEntity(entity: SelectedEntity) {
    // Only records present in this already-authorized slice can become focal context.
    if (!entities.some((item) => item.id === entity.id)) return;
    const params = new URLSearchParams(queryText);
    params.delete("entityId");
    params.set("entity", entity.id);
    router.replace(pathname + "?" + params, { scroll: false });
  }
  const L1View =
    getRuntimeDomainView(profile.projectionId ?? "", view.id) ??
    getRuntimeDomainView(profile.projectionId ?? "", view.path);
  // A valid Active Context may omit business alignment while other context is available.
  const businessKpis = activeContext?.businessContext?.kpis ?? [];
  const hasMetrics = businessKpis.length > 0;
  const unavailable: Partial<Record<WorkbenchMode, string>> = {
    ...(!L1View && !workbenchContent
      ? { workbench: "This view has no registered Workbench renderer." }
      : {}),
    ...(!hasMetrics
      ? { analytics: "No authorized analytics metrics are available for this view." }
      : {}),
    ...(!profile.workflows.length
      ? { automations: "No verified workflows are available in this scope." }
      : {}),
    ...(!readyResult ? { twin: "The contextual Twin requires the verified route result." } : {}),
  };
  const storageScope = {
    tenantId: profile.dimensions.tenantId,
    workspaceId: profile.dimensions.workspaceId,
    principalId: profile.dimensions.principalId,
    projectionId: profile.projectionId ?? "",
    viewId: view.id,
    entityId: focal?.id,
    workId:
      query.get("workId") ??
      activeContext?.workRoot?.workId ??
      profile.dimensions.activeWorkId ??
      undefined,
    scope: readyResult?.activeScope ?? "personal",
    teamId: readyResult?.activeTeamId,
  };
  const graphNodes = canvasNodesFromPayload(authorizedPayload, {
    limit: 50,
  });
  if (authorizedPayload?.workbench?.relationships) {
    for (const rel of authorizedPayload.workbench.relationships) {
      const sourceId =
        (rel as any).source_entity_id ?? (rel as any).source_id ?? (rel as any).from;
      const targetId =
        (rel as any).target_entity_id ?? (rel as any).target_id ?? (rel as any).to;
      if (sourceId && targetId) {
        const sourceNode = graphNodes.find((n) => n.id === sourceId);
        if (sourceNode && graphNodes.some((n) => n.id === targetId)) {
          sourceNode.connections = Array.from(
            new Set([...(sourceNode.connections ?? []), targetId])
          );
        }
      }
    }
  }
  const documentBlocks: CanvasBlock[] = [
    ...(businessKpis.length
      ? [
          {
            id: "context-metrics",
            type: "kpi_strip" as const,
            properties: {
              kpis: businessKpis.map((kpi) => ({
                metricKey: kpi.dimension,
                label: kpi.label,
                value: kpi.currentValue ?? "—",
                unit: kpi.unit,
                status: kpi.currentValue === undefined ? "unbound" : "current",
              })),
            },
          },
        ]
      : []),
    { id: "context-records", type: "table", properties: { title: view.label } },
  ];
  const documentActions = authorizedPayload.workbench.actions.filter(
    (action) =>
      authorizedPayload.workbench.capabilities.some(
        (capability) =>
          capability.id === action.capability_id &&
          (capability.status === "active" ||
            capability.status === "available" ||
            capability.status === "configured")
      ) &&
      (!action.owner ||
        (action.owner.entity_id === focal?.id && action.owner.entity_type === focal?.entity_type))
  );
  documentBlocks.push(
    ...documentActions.map((action) => ({
      id: `context-action-${action.id}`,
      type: "action_button" as const,
      content: action.label,
      properties: { actionId: action.id, capabilityId: action.capability_id },
    }))
  );
  async function proposeDocumentAction(block: CanvasBlock) {
    const action = documentActions.find(
      (candidate) =>
        candidate.id === block.properties.actionId &&
        candidate.capability_id === block.properties.capabilityId
    );
    if (!action)
      throw new Error("This action is unavailable in the current authorized projection.");
    const defaults = Object.fromEntries(
      (action.parameters ?? [])
        .filter((parameter) => parameter.default !== undefined)
        .map((parameter) => [parameter.name, parameter.default])
    );
    const response = await proposeWorkbenchCapability(action.capability_id, {
      ...defaults,
      ...(focal ? { id: focal.id, entityId: focal.id, entityType: focal.entity_type } : {}),
      source: "workbench-document",
      actionId: action.id,
      projectionId: profile.projectionId,
      viewId: view.id,
      ...(activeContext ? { contextId: activeContext.contextId } : {}),
    });
    return {
      status: response.status === "pending_approval" ? "pending_approval" : "submitted",
      message:
        "Submitted for server review. Approval, execution and reconciliation remain pending.",
    };
  }
  if (!validProjection)
    return (
      <section role="status" aria-label="Authorized projection unavailable" className="p-8">
        <h2 className="text-xl font-semibold">Authorized projection unavailable</h2>
        <p>The selected route and authorized projection do not match.</p>
      </section>
    );
  if (!requestedMode)
    return (
      <section role="status" className="p-8">
        Work mode unavailable
      </section>
    );
  return (
    <ProjectionDataProvider
      key={authorityKey}
      payload={authorizedPayload}
      projectionId={profile.projectionId}
      isGatewayConfigured
      activeContext={activeContext}
    >
      <SavedActionStatusProvider>
      <div data-testid="work-region-slots" className="flex h-full min-h-0 min-w-0 flex-col">
        <SavedActionBanner />
        {showModeBar && (
          <BlueprintModeBar
            activeMode={mode}
            onModeChange={changeMode}
            unavailable={unavailable}
          />
        )}
        {query.get("workId") &&
        query.get("workId") !==
          (activeContext?.workRoot?.workId ?? profile.dimensions.activeWorkId) ? (
          <p
            role="status"
            className="border-b border-border px-6 py-3 text-xs text-muted-foreground"
          >
            Requested Work context unavailable. This view uses the verified workspace context; the
            Work link is retained for navigation.
          </p>
        ) : null}
        <div
          id="workbench-mode-content"
          role="tabpanel"
          aria-label={`${mode} view`}
          tabIndex={0}
          className="min-h-0 min-w-0 flex-1 overflow-auto"
          data-workbench-mode={mode}
        >
          {unavailable[mode] ? (
            <section role="status" className="space-y-3 p-8">
              <h2 className="text-xl font-semibold">
                {mode.charAt(0).toUpperCase() + mode.slice(1)} unavailable
              </h2>
              <p className="text-sm text-muted-foreground">{unavailable[mode]}</p>
            </section>
          ) : (
            <>
              {mode === "workbench"
                ? (workbenchContent ??
                  (L1View ? (
                    <div data-testid="l1-domain-view" data-workbench-view={view.id}>
                      <L1View />
                    </div>
                  ) : null))
                : null}
              {mode === "canvas" ? (
                <section className="space-y-3 p-4 sm:p-6" aria-label={`${view.label} Canvas`}>
                  <p className="text-xs text-muted-foreground" data-testid="canvas-node-count">
                    {graphNodes.length
                      ? `${graphNodes.length} authorized entities`
                      : "No authorized entities on this canvas yet"}
                  </p>
                  <InteractiveCanvasSurface
                    initialNodes={graphNodes}
                    domain={profile.projectionId ?? ""}
                    title={`${view.label} Canvas`}
                    selectedEntityId={focal?.id}
                    onSelectEntity={(id) => {
                      if (!id) {
                        const params = new URLSearchParams(queryText);
                        params.delete("entity");
                        params.delete("entityId");
                        router.replace(pathname + (params.size ? "?" + params : ""), {
                          scroll: false,
                        });
                        return;
                      }
                      const entity = entities.find((item) => item.id === id);
                      if (entity) selectEntity({ id, type: entity.entity_type });
                    }}
                    scopeKey={JSON.stringify({ ...storageScope, entityId: undefined })}
                    onInvalidate={() => router.refresh()}
                    onAskTwin={(node) => changeMode("twin", node.entityRef ?? node.id)}
                  />
                </section>
              ) : null}
              {mode === "documents" || mode === "table" || mode === "graph" ? (
                <CanvasSurface
                  pageTitle={focal?.name ?? view.label}
                  breadcrumbs={[profile.projectionId ?? "Work", view.label]}
                  intro={view.description}
                  subpages={[]}
                  records={records}
                  onSelect={selectEntity}
                  selected={selected}
                  domain={profile.projectionId ?? ""}
                  defaultMode={
                    mode === "table" ? "database" : mode === "graph" ? "graph" : "document"
                  }
                  hideModeSwitcher
                  initialLibraryOpen={
                    query.get("library") === "blocks" ||
                    query.get("surface") === "library" ||
                    query.get("mode") === "library"
                  }
                  storageScope={storageScope}
                  onInvalidate={() => router.refresh()}
                  onProposeAction={documentActions.length ? proposeDocumentAction : undefined}
                  authorizedGraphNodes={graphNodes}
                  onDeselect={() => {
                    const params = new URLSearchParams(queryText);
                    params.delete("entity");
                    params.delete("entityId");
                    router.replace(pathname + (params.size ? "?" + params : ""), { scroll: false });
                  }}
                  initialBlocks={documentBlocks}
                />
              ) : null}
              {mode === "analytics" && activeContext ? (
                <section className="space-y-5 p-6" aria-label={`${view.label} Analytics`}>
                  <h2 className="text-xl font-semibold">{view.label} Analytics</h2>
                  <KpiStrip bundle={activeContext} />
                </section>
              ) : null}
              {mode === "automations" ? (
                <BindingSlot
                  title="Automations"
                  bindings={profile.workflows}
                  scopeKey={authorityKey}
                  authority={{ tenantId: profile.dimensions.tenantId ?? "", workspaceId: profile.dimensions.workspaceId ?? "", principalId: profile.dimensions.principalId ?? "" }}
                  expectedViewId={view.id}
                  expectedEntityId={focal?.id}
                />
              ) : null}
              {mode === "twin" && readyResult ? (
                <TwinProjectionSurface result={readyResult} tab={query.get("tab") ?? undefined} />
              ) : null}
            </>
          )}
        </div>
        <details className="shrink-0 border-t border-border" aria-label="Work context tools">
          <summary className="cursor-pointer px-6 py-3 text-xs font-medium">
            Memory, skills and context
          </summary>
          <MemorySlot
            projectionId={profile.projectionId ?? ""}
            profile={profile}
            activeContext={activeContext}
            authorizedPayload={authorizedPayload}
            activeContextState={activeContextState}
          />
          {profile.skills.length ? (
            <BindingSlot
              title="Skills"
              bindings={profile.skills}
              scopeKey={authorityKey}
                  authority={{ tenantId: profile.dimensions.tenantId ?? "", workspaceId: profile.dimensions.workspaceId ?? "", principalId: profile.dimensions.principalId ?? "" }}
                  expectedViewId={view.id}
                  expectedEntityId={focal?.id}
            />
          ) : null}
          {profile.agents.length ? (
            <BindingSlot
              title="Agents"
              bindings={profile.agents}
              scopeKey={authorityKey}
                  authority={{ tenantId: profile.dimensions.tenantId ?? "", workspaceId: profile.dimensions.workspaceId ?? "", principalId: profile.dimensions.principalId ?? "" }}
                  expectedViewId={view.id}
                  expectedEntityId={focal?.id}
            />
          ) : null}
          {profile.interactionPolicy.controls.length ? <TwinOodaSlot profile={profile} /> : null}
        </details>
      </div>
      </SavedActionStatusProvider>
    </ProjectionDataProvider>
  );
}
