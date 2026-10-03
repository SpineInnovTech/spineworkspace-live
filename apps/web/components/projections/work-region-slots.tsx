"use client";

/**
 * Work region composition (IA §5) — Views + Canvas + Memory are always present
 * so every Work host is a clean work state (stop tool/tab juggling). Skills /
 * Agents / Workflows / Twin-OODA appear when the projection declares them.
 */

import { useMemo, useState } from "react";
import Link from "next/link";
import type {
  ResolvedBindingDescriptor,
  ResolvedProjectionProfile,
  ResolvedWorkView,
} from "@spineworkspace/workbench-config";

import {
  DomainViewShell,
  type AuthorizedProjectionPayload,
} from "@/components/projections/domain-view-shell";
import { getRuntimeDomainView } from "@/components/l1/domain-view-runtime-registry";
import type { ActiveContextBundle } from "@spineworkspace/context-contracts";
import type { ActiveContextState } from "@/lib/projection-route-loader";
import { InteractiveCanvasSurface } from "@/components/canvas/interactive-canvas-surface";
import { getProjectionOrNull } from "@/lib/projection-registry/registry";
import { ApiError, apiFetch } from "@/lib/api-client";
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

function capabilityIdForBinding(binding: ResolvedBindingDescriptor): string | null {
  if (binding.capabilityRef?.trim()) return binding.capabilityRef.trim();
  if (binding.execution.kind === "executable_binding" && binding.execution.bindingRef.trim()) {
    return binding.execution.bindingRef.trim();
  }
  return null;
}

function BindingRow({ binding }: { binding: ResolvedBindingDescriptor }) {
  const capabilityId = capabilityIdForBinding(binding);
  const [phase, setPhase] = useState<"idle" | "submitting" | "proposed" | "error">("idle");
  const [liveMessage, setLiveMessage] = useState("");

  async function proposeExecution() {
    if (!capabilityId || phase === "submitting") return;
    setPhase("submitting");
    setLiveMessage(`Proposing ${binding.label}…`);
    try {
      const result = await apiFetch<{ status?: string }>(
        `/api/v1/workbench/capabilities/${encodeURIComponent(capabilityId)}/invoke`,
        {
          method: "POST",
          body: {
            input: {
              source: "work-region-slot",
              bindingId: binding.id,
            },
          },
        }
      );
      const pending = result.status === "pending_approval";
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
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-2 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
        {binding.trigger ? (
          <span className="rounded bg-muted px-2 py-0.5 font-mono">{binding.trigger}</span>
        ) : null}
        <span className="rounded bg-muted px-2 py-0.5 font-mono">
          {binding.execution.kind === "executable_binding" ? "Executable" : "Descriptor"}
        </span>
        {capabilityId ? (
          <button
            type="button"
            onClick={() => void proposeExecution()}
            disabled={phase === "submitting" || phase === "proposed"}
            className="min-h-9 rounded-md border border-border bg-background px-3 text-xs font-medium normal-case tracking-normal text-foreground transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none"
          >
            {phase === "submitting"
              ? "Proposing…"
              : phase === "proposed"
                ? "Proposed"
                : "Propose execution"}
          </button>
        ) : null}
      </div>
    </li>
  );
}

function BindingSlot({
  title,
  bindings,
}: {
  title: string;
  bindings: readonly ResolvedBindingDescriptor[];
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
          <BindingRow key={binding.id} binding={binding} />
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
}: {
  projectionId: string;
  view: ResolvedWorkView;
  blocks: NonNullable<ReturnType<typeof getProjectionOrNull>>["views"][number]["canvas"];
}) {
  const canvasBlocks = blocks ?? [];

  return (
    <section aria-label="Canvas" className="flex min-h-[360px] flex-col gap-4 px-6 py-8 sm:px-8">
      <div>
        <h2 className="text-lg font-semibold tracking-tight text-pretty">Canvas</h2>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground text-pretty">
          Operational canvas for {view.label}. Manifest blocks are listed first; the surface
          stays empty until Spine entities hydrate nodes.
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
          initialNodes={[]}
          domain={projectionId || "workbench"}
          title={`${view.label} Canvas`}
        />
      </div>
    </section>
  );
}

function MemorySlot({ projectionId }: { projectionId: string }) {
  const linkClass =
    "inline-flex min-h-9 items-center rounded-md border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none";

  return (
    <section aria-label="Memory" className="space-y-6 px-6 py-8 sm:px-8">
      <div>
        <h2 className="text-lg font-semibold tracking-tight text-pretty">Memory</h2>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground text-pretty">
          Continuity for this Work host — org memory is governed Business Context;
          user memory stays in the personal boundary and never silently becomes org truth.
        </p>
      </div>
      <ul className="divide-y divide-border border-y border-border">
        <li className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
          <div className="min-w-0">
            <p className="text-sm font-medium text-foreground">Org memory</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground text-pretty">
              Staging → triage → governance → publish into org_memory. Platform Memory &
              Continuity is the governed read surface; internal plane at
              orgmemory.spineworkspace.com.
            </p>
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
        <li className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
          <div className="min-w-0">
            <p className="text-sm font-medium text-foreground">User memory</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground text-pretty">
              Personal continuity for the signed-in operator — notes, knowledge, and private
              context under Personal / personal.spineworkspace.com.
            </p>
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
        <li className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
          <div className="min-w-0">
            <p className="text-sm font-medium text-foreground">Work continuity</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground text-pretty">
              Projection <span className="font-mono">{projectionId || "work"}</span> carries
              active entity, Work, and Twin context so the agentic workbench (Skills · Agents ·
              Workflows · Twin OODA) can sweep the same governed state.
            </p>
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
  authorizedPayload,
  activeContext,
  activeContextState,
  authorityKey,
}: {
  profile: ResolvedProjectionProfile;
  view: ResolvedWorkView;
  authorizedPayload: AuthorizedProjectionPayload;
  activeContext: ActiveContextBundle | null;
  activeContextState: ActiveContextState;
  authorityKey: string;
}) {
  const registryView = useMemo(() => {
    const manifest = getProjectionOrNull(profile.projectionId ?? "");
    return (
      manifest?.views.find((candidate) => candidate.id === view.id || candidate.path === view.path) ??
      null
    );
  }, [profile.projectionId, view.id, view.path]);

  const slots = useMemo(() => {
    // Views + Canvas + Memory are first-class on every Work host.
    const available: SlotDef[] = [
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
  }, [profile]);

  const [activeSlot, setActiveSlot] = useState<WorkSlotId>("views");
  const resolvedSlot = slots.some((slot) => slot.id === activeSlot) ? activeSlot : "views";

  // Prefer registered L1 domain views (Role×Dept×Industry rich surfaces) when
  // present; fall back to DomainViewShell (donor / generic projection body).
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
        {resolvedSlot === "views" ? (
          L1View ? (
            <div key={authorityKey} data-testid="l1-domain-view" className="min-h-0">
              <L1View />
            </div>
          ) : (
            <DomainViewShell
              key={authorityKey}
              status="ready"
              requestedViewPath={view.path}
              view={view}
              authorizedPayload={authorizedPayload}
              activeContext={activeContext}
              activeContextState={activeContextState}
            />
          )
        ) : null}
        {resolvedSlot === "canvas" ? (
          <CanvasSlot
            projectionId={profile.projectionId ?? ""}
            view={view}
            blocks={registryView?.canvas}
          />
        ) : null}
        {resolvedSlot === "memory" ? (
          <MemorySlot projectionId={profile.projectionId ?? ""} />
        ) : null}
        {resolvedSlot === "skills" ? (
          <BindingSlot title="Skills" bindings={profile.skills} />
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
