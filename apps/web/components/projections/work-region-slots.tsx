"use client";

/**
 * Work region composition (IA §5) — Views + Canvas + Memory are always present
 * so every Work host is a clean work state (stop tool/tab juggling). Skills /
 * Agents / Workflows / Twin-OODA appear when the projection declares them.
 */

import dynamic from "next/dynamic";
import { useLayoutEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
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
const InteractiveCanvasSurface = dynamic(
  () =>
    import("@/components/canvas/interactive-canvas-surface").then((m) => ({
      default: m.InteractiveCanvasSurface,
    })),
  { ssr: false }
);
import { AccountSuccessWorkSurface } from "@/components/projections/account-success-work-surface";
import { canvasNodesFromPayload } from "@/components/projections/canvas-nodes-from-payload";
import { ProjectionDataProvider } from "@/lib/hooks/use-hydrate-projection";
import type { CanvasBlockDefinition } from "@/lib/projection-registry/registry";
import { ApiError } from "@/lib/api-client";
import {
  approveWorkbenchCapabilityPlan,
  invokeInputForCapability,
  isGovernedWorkbenchClosureComplete,
  proposeWorkbenchCapability,
  refreshWorkProjectionSurface,
  type WorkbenchApproveResponse,
} from "@/lib/workbench/governed-capability-flow";
import { cn } from "@/lib/utils";

export type WorkSlotId =
  | "views"
  | "canvas"
  | "memory"
  | "skills"
  | "agents"
  | "workflows"
  | "twin-ooda";

type SlotDef = {
  id: WorkSlotId;
  label: string;
};

function projectionPayloadMatches(
  view: ResolvedWorkView,
  payload: AuthorizedProjectionPayload
): boolean {
  const profile = payload.workbench?.profile;
  const selected = profile?.selectedView;
  if (!profile?.dimensions || !payload.workbench || !payload.metadata) return false;
  return (
    profile.status === "configured" &&
    Boolean(profile.projectionId) &&
    profile.projectionId === payload.workbench.projection_id &&
    profile.dimensions.tenantId === payload.workbench.tenant_id &&
    profile.dimensions.workspaceId === payload.workbench.workspace_id &&
    payload.metadata.source_tenants.includes(payload.workbench.tenant_id) &&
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
  projectionId,
}: {
  binding: ResolvedBindingDescriptor;
  projectionId?: string;
}) {
  const router = useRouter();
  const capabilityId = capabilityIdForBinding(binding);
  const [phase, setPhase] = useState<
    "idle" | "submitting" | "proposed" | "approving" | "acknowledged" | "reconciled" | "error"
  >("idle");
  const [liveMessage, setLiveMessage] = useState("");
  const [planId, setPlanId] = useState<string | null>(null);
  const [closure, setClosure] = useState<WorkbenchApproveResponse | null>(null);

  async function proposeExecution() {
    if (!capabilityId || phase === "submitting") return;
    setPhase("submitting");
    setLiveMessage(`Proposing ${binding.label}…`);
    setPlanId(null);
    setClosure(null);
    try {
      const invokeInput = invokeInputForCapability(capabilityId, {
        source: "work-region-slot",
        bindingId: binding.id,
        ...(projectionId ? { projectionId } : {}),
      });
      const result = await proposeWorkbenchCapability(capabilityId, invokeInput);
      const pending = result.status === "pending_approval";
      const nextPlanId = result.plan?.id?.trim() || null;
      setPlanId(nextPlanId);
      setPhase("proposed");
      setLiveMessage(
        pending
          ? `${binding.label} proposed — pending approval`
          : `${binding.label} submitted for governance`
      );
    } catch (error) {
      setPhase("error");
      setLiveMessage(
        error instanceof ApiError ? error.message : `Could not propose ${binding.label}`
      );
    }
  }

  async function approveExecution() {
    if (!planId || phase === "approving") return;
    setPhase("approving");
    setLiveMessage(`Approving ${binding.label}…`);
    try {
      const result = await approveWorkbenchCapabilityPlan(planId);
      setClosure(result);
      if (result.acknowledged === true && !isGovernedWorkbenchClosureComplete(result)) {
        setPhase("acknowledged");
        setLiveMessage(
          `${binding.label} acknowledged — verification pending (not marked complete)`
        );
        return;
      }
      if (!isGovernedWorkbenchClosureComplete(result)) {
        setPhase("error");
        setLiveMessage(`${binding.label} approval did not reach reconciled closure`);
        return;
      }
      setPhase("reconciled");
      const verifiedAt = result.verification?.verified_at ?? result.verification?.verifiedAt;
      setLiveMessage(
        verifiedAt
          ? `${binding.label} reconciled at ${verifiedAt} — refreshing projection`
          : `${binding.label} executed and reconciled — refreshing projection`
      );
      refreshWorkProjectionSurface(router);
    } catch (error) {
      setPhase("error");
      setLiveMessage(
        error instanceof ApiError ? error.message : `Could not approve ${binding.label}`
      );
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
          {binding.execution?.kind === "executable_binding" ? "Executable" : "Descriptor"}
        </span>
        {capabilityId ? (
          <>
            <button
              type="button"
              onClick={() => void proposeExecution()}
              disabled={
                phase === "submitting" ||
                phase === "proposed" ||
                phase === "approving" ||
                phase === "reconciled"
              }
              className="min-h-9 rounded-md border border-border bg-background px-3 text-xs font-medium normal-case tracking-normal text-foreground transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none"
            >
              {phase === "submitting"
                ? "Proposing…"
                : phase === "proposed" ||
                    phase === "approving" ||
                    phase === "reconciled"
                  ? "Proposed"
                  : "Propose execution"}
            </button>
            {planId && phase === "proposed" ? (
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
    </li>
  );
}

function BindingSlot({
  title,
  bindings,
  projectionId,
}: {
  title: string;
  bindings: readonly ResolvedBindingDescriptor[];
  projectionId?: string;
}) {
  return (
    <section aria-label={title} className="space-y-4 px-6 py-8 sm:px-8">
      <h2 className="text-lg font-semibold tracking-tight text-pretty">{title}</h2>
      <p className="max-w-2xl text-sm text-muted-foreground text-pretty">
        Declared on this projection and filtered by the resolved authority profile.
        Propose routes through governed capability invoke — never direct Hermes.
      </p>
      <ul className="divide-y divide-border border-y border-border">
        {bindings.map((binding) => (
          <BindingRow key={binding.id} binding={binding} projectionId={projectionId} />
        ))}
      </ul>
    </section>
  );
}

function TwinOodaSlot({ profile }: { profile: ResolvedProjectionProfile }) {
  const { controls, twinState } = profile.interactionPolicy;
  return (
    <section aria-label="Twin OODA" className="space-y-4 px-6 py-8 sm:px-8">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="text-lg font-semibold tracking-tight text-pretty">Twin — OODA</h2>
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
          {twinState === "material_signal" ? "Material signal" : "Silent"}
        </span>
      </div>
      <p className="max-w-2xl text-sm text-muted-foreground text-pretty">
        The Twin observes this Work projection and acts only through these controls.
        It is contextual — never a sidebar destination.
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

function CanvasSlot({
  projectionId,
  view,
  blocks,
  authorizedPayload,
}: {
  projectionId: string;
  view: ResolvedWorkView;
  blocks?: CanvasBlockDefinition[];
  authorizedPayload: AuthorizedProjectionPayload;
}) {
  const canvasBlocks = blocks ?? [];
  const initialNodes = useMemo(
    () =>
      canvasNodesFromPayload(authorizedPayload, {
        entityHint: view.entity,
        limit: 24,
      }),
    [authorizedPayload, view.entity]
  );

  return (
    <section aria-label="Canvas" className="flex min-h-[360px] flex-col gap-4 px-6 py-8 sm:px-8">
      <div>
        <h2 className="text-lg font-semibold tracking-tight text-pretty">Canvas</h2>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground text-pretty">
          Operational canvas for {view.label}. Manifest blocks are listed first; nodes come
          only from authorized Spine entities (empty until compose hydrates).
        </p>
        <p className="mt-1 text-xs text-muted-foreground" data-testid="canvas-node-count">
          {initialNodes.length === 0
            ? "No authorized entities on canvas yet"
            : `${initialNodes.length} authorized entit${initialNodes.length === 1 ? "y" : "ies"}`}
        </p>
      </div>
      {canvasBlocks.length > 0 ? (
        <ul className="divide-y divide-border border-y border-border">
          {canvasBlocks.map((block) => (
            <li key={block.id} className="flex flex-wrap items-baseline justify-between gap-2 py-3">
              <p className="text-sm font-medium">{block.title}</p>
              <span className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground font-mono">
                {block.type}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
      <div className="min-h-[280px] overflow-hidden rounded-md border border-border">
        <InteractiveCanvasSurface
          initialNodes={initialNodes}
          domain={projectionId || "workbench"}
          title={`${view.label} Canvas`}
        />
      </div>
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
      ? "Active context assembled"
      : activeContextState === "unavailable"
        ? "Active context unavailable"
        : activeContextState === "malformed"
          ? "Active context malformed"
          : "Active context not requested";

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
                  <p className="mt-1 font-mono text-[10px] text-muted-foreground">{item.observedAt}</p>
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
          Continuity for this Work host — org memory is governed Business Context;
          user memory stays in the personal boundary and never silently becomes org truth.
          Canvas and the agentic workbench read the same projection state.
        </p>
      </div>
      <ul className="divide-y divide-border border-y border-border">
        <li className="flex flex-col gap-3 py-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
          <div className="min-w-0 flex-1 space-y-3">
            <div>
              <p className="text-sm font-medium text-foreground">Org memory</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground text-pretty">
                Staging → triage → governance → publish into org_memory. Platform Memory &
                Continuity is the governed read surface; internal plane at
                orgmemory.spineworkspace.com.
              </p>
            </div>
            <PreviewList
              title="In this Work context"
              items={[...orgItems, ...composeItems.filter((item) => item.plane === "compose")]}
              empty="No org-memory excerpts in the current compose — open Memory & Continuity for the full governed browser."
            />
            {learnings.length > 0 ? (
              <p className="text-xs text-muted-foreground">
                {learnings.length} knowledge learning{learnings.length === 1 ? "" : "s"} in compose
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
              <p className="text-sm font-medium text-foreground">User memory</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground text-pretty">
                Personal continuity for the signed-in operator — notes, knowledge, and private
                context under Personal / personal.spineworkspace.com.
              </p>
            </div>
            <PreviewList
              title="Personal continuity"
              items={userItems}
              empty="No personal memory excerpts in active context — open notes or knowledge in the Personal boundary."
            />
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <span className="rounded bg-muted px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground font-mono">
              personal
            </span>
            <Link href="/workspace/personal/notes" className={linkClass}>
              Open notes
            </Link>
            <Link href="/workspace/personal/knowledge" className={linkClass}>
              Open knowledge
            </Link>
          </div>
        </li>
        <li className="flex flex-col gap-3 py-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
          <div className="min-w-0 flex-1 space-y-3">
            <div>
              <p className="text-sm font-medium text-foreground">Work continuity</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground text-pretty">
                Projection <span className="font-mono">{projectionId || "work"}</span> carries
                active entity, Work, and Twin context so Skills · Agents · Workflows · Twin OODA
                sweep the same governed state — one clean work surface, not tab juggling.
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

export function WorkRegionSlots({
  profile,
  view,
  canvasBlocks,
  authorizedPayload,
  activeContext,
  activeContextState,
  authorityKey,
}: {
  profile: ResolvedProjectionProfile;
  view: ResolvedWorkView;
  canvasBlocks?: CanvasBlockDefinition[];
  authorizedPayload: AuthorizedProjectionPayload;
  activeContext: ActiveContextBundle | null;
  activeContextState: ActiveContextState;
  authorityKey: string;
}) {
  useLayoutEffect(() => {
    publishRoutedDepartmentProfile(profile);
  }, [profile]);

  const pairedWork = profile.projectionId === "account-success";
  const slots = useMemo(() => {
    // Views + Canvas + Memory are first-class on every Work host.
    // Account Success keeps both surfaces on one page: Dashboard and Canvas.
    const available: SlotDef[] = pairedWork
      ? [
          { id: "views", label: "Work" },
          { id: "memory", label: "Memory" },
        ]
      : [
          { id: "views", label: "Views" },
          { id: "canvas", label: "Canvas" },
          { id: "memory", label: "Memory" },
        ];
    if (profile.skills.length > 0) available.push({ id: "skills", label: "Skills" });
    if (profile.agents.length > 0) available.push({ id: "agents", label: "Agents" });
    if (profile.workflows.length > 0) available.push({ id: "workflows", label: "Workflows" });
    if (profile.interactionPolicy.controls.length > 0) {
      available.push({ id: "twin-ooda", label: "Twin OODA" });
    }
    return available;
  }, [pairedWork, profile]);

  const [activeSlot, setActiveSlot] = useState<WorkSlotId>("views");
  const resolvedSlot = slots.some((slot) => slot.id === activeSlot) ? activeSlot : "views";

  // Domain projections render the registered view in apps/web/components/l1.
  // Resolve by view id first, then path basename (registry path drift).
  const L1View =
    getRuntimeDomainView(profile.projectionId ?? "", view.id) ??
    getRuntimeDomainView(profile.projectionId ?? "", view.path);

  return (
    <div data-testid="work-region-slots" className="flex h-full min-h-0 flex-col">
      {slots.length > 1 ? (
        <nav
          aria-label="Work region slots"
          className="flex shrink-0 flex-wrap gap-1 border-b border-border px-4 py-2 sm:px-6"
        >
          {slots.map((slot) => (
            <button
              key={slot.id}
              type="button"
              aria-current={resolvedSlot === slot.id ? "page" : undefined}
              onClick={() => setActiveSlot(slot.id)}
              className={cn(
                "min-h-9 rounded-md px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
                resolvedSlot === slot.id
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
              )}
            >
              {slot.label}
            </button>
          ))}
        </nav>
      ) : null}

      <div className="min-h-0 flex-1 overflow-auto">
        {resolvedSlot === "views" && pairedWork ? (
          <AccountSuccessWorkSurface
            profile={profile}
            view={view}
            authorizedPayload={authorizedPayload}
            authorityKey={authorityKey}
            L1View={L1View}
            payloadMatches={projectionPayloadMatches(view, authorizedPayload)}
          />
        ) : null}
        {resolvedSlot === "views" && !pairedWork ? (
          L1View ? (
            <ProjectionDataProvider
              key={authorityKey}
              payload={authorizedPayload}
              projectionId={profile.projectionId}
              isGatewayConfigured
            >
              <div data-testid="l1-domain-view" className="min-h-0">
                <L1View />
              </div>
            </ProjectionDataProvider>
          ) : !projectionPayloadMatches(view, authorizedPayload) ? (
            <section
              role="status"
              aria-label="Authorized projection unavailable"
              className="mx-auto flex min-h-[280px] max-w-3xl flex-col justify-center px-6 py-12"
            >
              <h2 className="text-xl font-semibold tracking-tight text-foreground">
                Authorized projection unavailable
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                The selected route and authorized projection payload do not match.
              </p>
            </section>
          ) : (
            <section
              role="status"
              aria-label="Domain view unavailable"
              className="mx-auto flex min-h-[280px] max-w-3xl flex-col justify-center px-6 py-12"
            >
              <h2 className="text-xl font-semibold tracking-tight text-foreground">
                Domain view unavailable
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {view.label} is not a registered domain view
                {profile.projectionId ? ` for ${profile.projectionId}` : ""}.
              </p>
            </section>
          )
        ) : null}
        {resolvedSlot === "canvas" ? (
          <CanvasSlot
            projectionId={profile.projectionId ?? ""}
            view={view}
            blocks={canvasBlocks}
            authorizedPayload={authorizedPayload}
          />
        ) : null}
        {resolvedSlot === "memory" ? (
          <MemorySlot
            projectionId={profile.projectionId ?? ""}
            profile={profile}
            activeContext={activeContext}
            authorizedPayload={authorizedPayload}
            activeContextState={activeContextState}
          />
        ) : null}
        {resolvedSlot === "skills" ? (
          <BindingSlot
            title="Skills"
            bindings={profile.skills}
            projectionId={profile.projectionId ?? undefined}
          />
        ) : null}
        {resolvedSlot === "agents" ? (
          <BindingSlot title="Agents" bindings={profile.agents} />
        ) : null}
        {resolvedSlot === "workflows" ? (
          <BindingSlot title="Workflows" bindings={profile.workflows} />
        ) : null}
        {resolvedSlot === "twin-ooda" ? <TwinOodaSlot profile={profile} /> : null}
      </div>
    </div>
  );
}
