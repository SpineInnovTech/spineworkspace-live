"use client";

// Domain View Shell — User path (Product owns). This is the Work section renderer.
// Takes ActiveContextBundle from context-fetch → renders Views + Canvas + Twin + Governance actions.
// Self-organizing loop: Workbench selection → context:fetch → bundle assembled →
// Views rendered → user acts → governed capability → receipt → Spine updated → next tool continues.
// From tools we extract context and business context, not raw dumps.

import type { GovernanceDecisionOutcome } from "@spineworkspace/capability";
import { useRef, useState, type ElementRef, type KeyboardEvent, type ReactNode } from "react";
import type { ActiveContextBundle } from "@spineworkspace/context-contracts";
import type {
  ResolvedBindingDescriptor,
  ResolvedProjectionProfile,
  ResolvedWorkView} from "@spineworkspace/workbench-config";
import type { CanvasBlockDefinition } from "@/lib/projection-registry/types";

import { ProjectionDataProvider } from "@/lib/hooks/use-hydrate-projection";
import { DomainViewAdapter } from "@/components/domain-views/domain-view-adapter";
import { CanonicalOperationalView } from "./canonical-operational-view";
import { EditableDomainView } from "@/components/l1/shared/editable-domain-view";
import { getDonorRuntimeBinding } from "@/lib/projection-registry/view-bindings";
import { getProjectionOrNull } from "@/lib/projection-registry/registry";

import {
  ContextActionSlot,
  orderByBusinessPriority,
  type ContextActionDecisionInput,
  type ContextActionOwner,
  type ContextualTwinInvocation,
  type FocusableActionInvoker} from "@/components/context-actions/context-action-slot";
import { ProposalApprovalCard } from "@/components/context-actions/proposal-approval-card";
import { assembleContextActionDecision } from "@/components/context-actions/use-context-actions";
import { ProjectionTwinPane } from "@/components/projections/projection-twin-pane";
import { KpiStrip, WorkContextRail } from "@/components/projections/work-context-rail";
import { WorkbenchScopedContextRibbon } from "@/components/workbench/workbench-scoped-context-ribbon";
import { WorkEntityDetail } from "@/components/projections/work-entity-detail";
import { FounderContextBrief } from "@/components/projections/founder-context-brief";
import {
  InteractiveCanvasSurface,
  type CanvasNode} from "@/components/canvas/interactive-canvas-surface";

export type ResolvedDomainView = ResolvedWorkView;

export interface AuthorizedEntityProvenance {
  source_tool_id: string;
  source_tool_name: string;
  raw_id: string;
  synced_at: string;
  confidence: number;
}

export interface AuthorizedSpineEntity {
  id: string;
  entity_type: string;
  name: string;
  status?: string;
  metadata: Record<string, unknown>;
  source_tool?: string;
  source_id?: string;
  tenant_id: string;
  created_at: string;
  updated_at: string;
  provenance?: AuthorizedEntityProvenance;
}

export interface AuthorizedRelationship {
  source_entity_id: string;
  target_entity_id: string;
  relationship_type: string;
  strength: number;
  source: "spine" | "knowledge" | "signal" | "manual";
  metadata?: Record<string, unknown>;
}

export interface AuthorizedTimelineEvent {
  id: string;
  type: string;
  title: string;
  description?: string;
  entity_id?: string;
  entity_type?: string;
  actor?: string;
  timestamp: string;
  metadata?: Record<string, unknown>;
}

export interface AuthorizedSignal {
  id: string;
  type: string;
  severity: "critical" | "high" | "medium" | "low";
  entity_id: string;
  entity_type: string;
  title: string;
  description: string;
  data: Record<string, unknown>;
  created_at: string;
  acknowledged: boolean;
}

export interface AuthorizedCapability {
  id: string;
  name: string;
  description: string;
  category: string;
  status: "available" | "configured" | "active" | "degraded" | "unavailable";
  required_connectors: string[];
  connected_connectors: string[];
  metadata?: Record<string, unknown>;
}

/**
 * Projected governance state for one capability, in the canonical Governance
 * vocabulary. It tells the surface what to show; it is never an authorization.
 * Acting still requires a Governance decision on an immutable execution plan.
 */
export interface GovernanceStateProjection {
  capability_id: string;
  decision: GovernanceDecisionOutcome;
  reason: string;
  approver?: string;
  expires_at?: string;
  conditions?: string[];
}

export interface AuthorizedAction {
  id: string;
  capability_id: string;
  label: string;
  description: string;
  type: "button" | "menu" | "inline" | "bulk";
  requires_approval: boolean;
  parameters?: Array<{
    name: string;
    type: "string" | "number" | "boolean" | "select";
    label: string;
    required: boolean;
    options?: string[];
    default?: unknown;
  }>;
  binding_id?: string;
  owner?: {
    kind: ContextActionOwner["kind"];
    id: string;
    entity_id: string;
    entity_type: string;
  };
  objective?: string;
  risk?: string;
  metadata?: Record<string, unknown>;
}

export interface AuthorizedProposal {
  id: string;
  type: string;
  title: string;
  description: string;
  status: "pending" | "approved" | "rejected" | "expired";
  created_by: string;
  created_at: string;
  expires_at: string;
  owner: Pick<ContextActionOwner, "kind" | "id">;
  entity_id: string;
  entity_type: string;
  capability_id: string;
  action_id: string;
  metadata?: Record<string, unknown>;
}

export interface AuthorizedKnowledgeContext {
  topic_summaries: unknown[];
  learnings: unknown[];
  recent_conversations: unknown[];
  embeddings_available: boolean;
}

export interface AuthorizedWorkbenchProvenance {
  spine_read_at: string;
  knowledge_read_at: string;
  signals_read_at: string;
  composed_at: string;
  projection_version: string;
  source_tenants: string[];
  entity_counts: Record<string, number>;
  signal_counts: Record<string, number>;
  knowledge_topics: number;
  compose_duration_ms: number;
  cache_hits: string[];
  cache_misses: string[];
}

export interface AuthorizedProjectionPayload {
  workbench: {
    workspace_id: string;
    tenant_id: string;
    projection_id: string;
    department: string;
    domain: string;
    profile: ResolvedProjectionProfile;
    entities: Record<string, AuthorizedSpineEntity[]>;
    relationships: AuthorizedRelationship[];
    timeline: AuthorizedTimelineEvent[];
    memory: unknown[];
    knowledge: AuthorizedKnowledgeContext;
    signals: AuthorizedSignal[];
    capabilities: AuthorizedCapability[];
    governance: GovernanceStateProjection[];
    actions: AuthorizedAction[];
    twinContext: {
      department: string;
      domain: string;
      entities: AuthorizedSpineEntity[];
      relationships: AuthorizedRelationship[];
      signals: AuthorizedSignal[];
      memory: unknown[];
      knowledge: AuthorizedKnowledgeContext;
      recent_proposals: AuthorizedProposal[];
      active_capabilities: AuthorizedCapability[];
      governance_summary: GovernanceStateProjection[];
    };
    readiness: {
      department: string;
      overall_score: number;
      overall_state: "off" | "adding" | "seeded" | "live";
      buckets: unknown[];
      calculated_at: string;
    };
    provenance: AuthorizedWorkbenchProvenance;
    composed_at: string;
    composed_by: string;
    projection_version: string;
  };
  metadata: AuthorizedWorkbenchProvenance;
}

export type DomainViewRuntimeStatus = "loading" | "ready" | "forbidden" | "error";

export interface DomainViewInteractions {
  onAssignTwin?: (invocation: ContextualTwinInvocation & { intent: "assign" }) => void;
  onStoreInSpine?: (owner: ContextActionOwner) => void;
  onApproveProposal?: (proposalId: string, owner: ContextActionOwner) => void;
}

export interface DomainViewShellProps {
  status: DomainViewRuntimeStatus;
  requestedViewPath: string;
  view: ResolvedDomainView;
  authorizedPayload: AuthorizedProjectionPayload | null;
  activeContext: ActiveContextBundle | null;
  activeContextState?: "available" | "not_requested" | "unavailable" | "malformed";
  interactions?: DomainViewInteractions;
  errorMessage?: string;
  now?: Date;
}

type RuntimeMode = "view" | "canvas" | "execution";

function HonestState({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div role="status" aria-label={name} className="rounded-lg border bg-card p-4 text-sm">
      {children}
    </div>
  );
}

export function payloadMatches(
  requestedViewPath: string,
  view: ResolvedDomainView,
  payload: AuthorizedProjectionPayload | null
): payload is AuthorizedProjectionPayload {
  if (!payload || requestedViewPath !== view.path) return false;
  const { workbench, metadata } = payload;
  const profile = workbench.profile;
  const selected = profile.selectedView;
  return (
    profile.status === "configured" &&
    Boolean(profile.projectionId) &&
    profile.projectionId === workbench.projection_id &&
    profile.dimensions.tenantId === workbench.tenant_id &&
    profile.dimensions.workspaceId === workbench.workspace_id &&
    metadata.source_tenants.includes(workbench.tenant_id) &&
    Boolean(selected) &&
    selected?.id === view.id &&
    selected.path === view.path &&
    selected.kind === view.kind &&
    selected.entity === view.entity
  );
}

function entitiesForView(
  payload: AuthorizedProjectionPayload,
  view: ResolvedDomainView
): AuthorizedSpineEntity[] {
  const direct = payload.workbench.entities[view.entity];
  if (direct) return direct;
  const entry = Object.entries(payload.workbench.entities).find(
    ([entityType]) => entityType.toLowerCase() === view.entity.toLowerCase()
  );
  return entry?.[1] ?? [];
}

// Synthesis slicing: the adapter receives only records whose entity type is
// declared in the binding's allowedKinds, grouped by declared kind. Undeclared
// kinds in the authorized payload never reach the adapter; a declared kind
// absent from the payload simply has no group.
export function synthesisEntitiesForView(
  payload: { workbench: { entities: Record<string, AuthorizedSpineEntity[]> } },
  binding: { payloadContract?: { allowedKinds: readonly string[] } }
): Record<string, AuthorizedSpineEntity[]> {
  const grouped: Record<string, AuthorizedSpineEntity[]> = {};
  for (const kind of binding.payloadContract?.allowedKinds ?? []) {
    const records =
      payload.workbench.entities[kind] ??
      Object.entries(payload.workbench.entities).find(
        ([entityType]) => entityType.toLowerCase() === kind.toLowerCase()
      )?.[1] ??
      [];
    if (records.length > 0) grouped[kind] = records;
  }
  return grouped;
}

function actionForEntity(
  payload: AuthorizedProjectionPayload,
  entityId: string
): AuthorizedAction | undefined {
  return payload.workbench.actions.find(
    (action) => action.owner?.entity_id === entityId && action.owner.id === entityId
  );
}

function _objectiveFromAction(action: AuthorizedAction | undefined): string | undefined {
  const objective = action?.metadata?.objective;
  return typeof objective === "string" ? objective : undefined;
}

function riskFromAction(action: AuthorizedAction | undefined): string | undefined {
  const risk = action?.metadata?.risk;
  return typeof risk === "string" ? risk : undefined;
}

const SIGNAL_SEVERITY_RANK: Record<AuthorizedSignal["severity"], number> = {
  critical: 1,
  high: 2,
  medium: 3,
  low: 4,
};

/**
 * Sort bands keep the two rank scales COHERENT in one sort space (G-12).
 *
 * The business priorityRank (1–5, from computePriorityRank) and signal severity
 * (1–4) are different scales, so comparing them directly is incoherent: a
 * selected entity's P5 (lowest business priority) would otherwise sort BEHIND a
 * `low`-severity (4) sibling, defeating the intent that the focused entity's
 * business priority leads. Instead we place the selected entity's business rank
 * in a band that ALWAYS precedes the severity band, so the focused entity leads
 * regardless of scale, while both scales stay monotonic within their band.
 */
const SELECTED_ENTITY_BAND = 0; // business rank 1–5 → 1..5
const SEVERITY_BAND = 10; // severity 1–4 → 11..14 (always after the selected entity)

/**
 * Business-priority rank for a work item on the surface (canon §1A, G-12).
 * The selected entity's resolved business priorityRank leads (band 0, values
 * 1–5); every other signal is ordered by its own severity in a strictly later
 * band (band 10, values 11–14). This makes the two scales comparable in a
 * single ascending sort without cross-scale inversion. Returns undefined only
 * when a non-selected signal has no severity, so it is never promoted over
 * genuinely ranked work.
 */
export function signalPriorityRank(
  signal: AuthorizedSignal,
  activeContext: ActiveContextBundle | null
): number | undefined {
  const businessRank = activeContext?.businessContext?.priorityRank;
  if (typeof businessRank === "number" && activeContext?.selection.entityId === signal.entity_id) {
    return SELECTED_ENTITY_BAND + businessRank;
  }
  const severityRank = SIGNAL_SEVERITY_RANK[signal.severity];
  return typeof severityRank === "number" ? SEVERITY_BAND + severityRank : undefined;
}

function proposalForAuthority(
  profile: ResolvedProjectionProfile,
  payload: AuthorizedProjectionPayload
): AuthorizedProposal | undefined {
  const proposalId = profile.interactionPolicy.controls.find(
    (control) => control.id === "approve-twin-action"
  )?.proposalId;
  return proposalId
    ? payload.workbench.twinContext.recent_proposals.find((proposal) => proposal.id === proposalId)
    : undefined;
}

function invocationForOwner(
  owner: ContextActionOwner,
  activeContext: ActiveContextBundle | null,
  options: {
    entity?: AuthorizedSpineEntity;
    action?: AuthorizedAction;
    proposal?: AuthorizedProposal;
    signal?: AuthorizedSignal;
  } = {}
): ContextualTwinInvocation {
  const entityProvenance = options.entity?.provenance;
  const provenance = entityProvenance
    ? [
        {
          sourceRef: `${entityProvenance.source_tool_id}:${entityProvenance.raw_id}`,
          observedAt: entityProvenance.synced_at,
          confidence: entityProvenance.confidence,
        },
      ]
    : undefined;
  const businessAlignment = activeContext?.businessContext
    ? {
        ...(activeContext.businessContext.objectiveLabel
          ? { objectiveLabel: activeContext.businessContext.objectiveLabel }
          : {}),
        ...(activeContext.businessContext.goalLabel
          ? { goalLabel: activeContext.businessContext.goalLabel }
          : {}),
        ...(typeof activeContext.businessContext.priorityRank === "number"
          ? { priorityRank: activeContext.businessContext.priorityRank }
          : {}),
        kpis: activeContext.businessContext.kpis.map((k) => ({
          label: k.label,
          currentValue: k.currentValue as number,
          ...(k.unit ? { unit: k.unit } : {}),
        })),
        chainComplete: activeContext.businessContext.chainComplete,
      }
    : undefined;
  return {
    owner,
    contextBundle: activeContext,
    ...(provenance ? { provenance } : {}),
    ...(businessAlignment ? { businessAlignment } : {}),
    ...(options.action ? { capabilityRoute: options.action.capability_id } : {}),
    ...(riskFromAction(options.action) || options.signal?.severity
      ? { risk: riskFromAction(options.action) ?? options.signal?.severity }
      : {}),
    ...(options.proposal ? { approvalState: options.proposal.status } : {}),
  };
}

function decisionForOwner(
  profile: ResolvedProjectionProfile,
  payload: AuthorizedProjectionPayload,
  activeContext: ActiveContextBundle | null,
  owner: ContextActionOwner,
  now: Date,
  interactions?: DomainViewInteractions,
  options: {
    entity?: AuthorizedSpineEntity;
    action?: AuthorizedAction;
    proposal?: AuthorizedProposal;
    candidate?: ContextActionDecisionInput["candidate"];
  } = {}
) {
  // Canonical OODA assembly — shared with useContextActions so every surface
  // decides ambient context actions identically.
  return assembleContextActionDecision({
    profile,
    payload,
    activeContext,
    owner,
    interactions: interactions
      ? {
          onAssignTwin: interactions.onAssignTwin,
          onStoreInSpine: interactions.onStoreInSpine,
          onApproveProposal: interactions.onApproveProposal,
        }
      : undefined,
    entity: options.entity,
    action: options.action,
    proposal: options.proposal,
    candidate: options.candidate,
    now,
  });
}

export function DomainViewShell({
  status,
  requestedViewPath,
  view,
  authorizedPayload,
  activeContext,
  activeContextState = activeContext ? "available" : "not_requested",
  interactions,
  errorMessage,
  now = new Date(),
}: DomainViewShellProps) {
  const [mode, setMode] = useState<RuntimeMode>("view");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [twinInvocation, setTwinInvocation] = useState<ContextualTwinInvocation | null>(null);
  const [assignedInvocation, setAssignedInvocation] = useState<
    (ContextualTwinInvocation & { intent: "assign"; action?: AuthorizedAction }) | null
  >(null);
  const [twinInvoker, setTwinInvoker] = useState<FocusableActionInvoker | null>(null);
  const tabRefs = useRef<Array<ElementRef<"button"> | null>>([]);

  if (status === "loading") {
    return (
      <HonestState name="Loading authorized projection">Loading authorized projection…</HonestState>
    );
  }
  if (status === "forbidden") {
    return (
      <HonestState name="Projection forbidden">
        This projection was not authorized for the current session.
      </HonestState>
    );
  }
  if (status === "error") {
    return (
      <HonestState name="Projection error">
        {errorMessage ?? "The authorized projection could not be loaded."}
      </HonestState>
    );
  }
  if (!payloadMatches(requestedViewPath, view, authorizedPayload)) {
    return (
      <HonestState name="Authorized projection unavailable">
        The selected route and authorized projection payload do not match.
      </HonestState>
    );
  }

  const payload = authorizedPayload;
  const profile = payload.workbench.profile;
  const runtimeBinding = getDonorRuntimeBinding(profile.projectionId ?? "", view.id);
  // The binding pins the projection's canonical host. The request host may be a
  // normalization alias (cs -> account-success), so the check accepts either the
  // request hostname or the resolved projection's canonical host — the binding
  // key already ties it to the authorized projectionId.
  const canonicalProjectionHost = (() => {
    const manifest = profile.projectionId ? getProjectionOrNull(profile.projectionId) : null;
    return manifest ? `${manifest.host}.spineworkspace.com` : null;
  })();
  const hasExactDonorBinding =
    Boolean(runtimeBinding) &&
    (runtimeBinding?.host === profile.dimensions.hostname ||
      (canonicalProjectionHost !== null && runtimeBinding?.host === canonicalProjectionHost)) &&
    runtimeBinding?.viewKind === view.kind &&
    (runtimeBinding?.viewEntity === view.entity ||
      runtimeBinding?.entityKinds.includes(view.entity));

  // Founder overview and Founder Ops still have no accepted workspace adapter.
  // Do not relabel arbitrary domain records as a company summary.
  if (
    profile.projectionId === "founder" &&
    (view.id === "company-overview" || view.id === "founder-ops") &&
    !hasExactDonorBinding
  ) {
    return (
      <div role="status" aria-label="Founder overview unavailable" className="flex flex-col flex-1 overflow-y-auto">
        <div className="border-b border-border bg-muted/40 p-4 text-xs text-muted-foreground flex items-center justify-between">
          <span>This view needs an authorized company overview contract before it can show Business Context and Work. Rendering clean blank workspace with structured context slots.</span>
        </div>
        <EditableDomainView
          domainId={profile.projectionId}
          domainLabel={profile.projectionId || "founder"}
          viewId={view.id}
          viewTitle={view.label || "Company Overview"}
          viewDescription={view.description || "Operational intent and company overview context"}
        />
      </div>
    );
  }

  if (!hasExactDonorBinding && view.description === "Not yet accepted") {
    return (
      <div role="status" aria-label="Authorized donor adapter unavailable" className="flex flex-col flex-1 overflow-y-auto">
        <div className="border-b border-border bg-muted/40 p-4 text-xs text-muted-foreground flex items-center justify-between">
          <span>This authorized view has no exact reviewed runtime adapter. Rendering clean blank workspace with structured context slots.</span>
        </div>
        <EditableDomainView
          domainId={profile.projectionId}
          domainLabel={profile.projectionId || "authorized-domain"}
          viewId={view.id}
          viewTitle={view.label || "Authorized View"}
          viewDescription={view.description || "Operational intent and authorized context"}
        />
      </div>
    );
  }
  const entitiesByKind =
    runtimeBinding?.payloadContract !== undefined
      ? synthesisEntitiesForView(payload, runtimeBinding)
      : undefined;
  const entities = entitiesByKind
    ? Object.values(entitiesByKind).flat()
    : entitiesForView(payload, view);
  const selected = entities.find((candidate) => candidate.id === selectedId) ?? null;
  const proposal = proposalForAuthority(profile, payload);
  const partial = payload.metadata.cache_misses.length > 0 || activeContextState !== "available";
  const sourceReads = [
    payload.metadata.spine_read_at,
    payload.metadata.knowledge_read_at,
    payload.metadata.signals_read_at,
  ];
  const staleSources = sourceReads.filter((timestamp) => {
    const readAt = Date.parse(timestamp);
    return !Number.isFinite(readAt) || now.getTime() - readAt > 60 * 60 * 1000;
  });
  const stale = staleSources.length > 0 || activeContext?.freshness.status === "stale";
  const degraded =
    payload.workbench.readiness.overall_state === "off" ||
    payload.workbench.readiness.overall_state === "adding" ||
    payload.workbench.readiness.overall_state === "seeded" ||
    payload.workbench.capabilities.some((capability) =>
      ["degraded", "unavailable"].includes(capability.status)
    );

  const sectionOwner: ContextActionOwner = {
    kind: "section",
    id: view.id,
    label: `${view.label} section`,
  };
  const sectionDecision = decisionForOwner(
    profile,
    payload,
    activeContext,
    sectionOwner,
    now,
    interactions
  );

  const openTwin = (
    action: "ask" | "assign",
    invocation: ContextualTwinInvocation,
    invoker: FocusableActionInvoker
  ) => {
    if (action === "assign") {
      const assignPayload = { ...invocation, intent: "assign" as const };
      interactions?.onAssignTwin?.(assignPayload);
      setAssignedInvocation({
        ...assignPayload,
        action: actionForEntity(payload, invocation.owner.id),
      });
    } else {
      setTwinInvoker(invoker);
      setTwinInvocation(invocation);
    }
  };
  const closeTwin = () => {
    setTwinInvocation(null);
    const invoker = twinInvoker;
    setTwinInvoker(null);
    void Promise.resolve().then(() => invoker?.focus());
  };

  const [activeCapabilityId, setActiveCapabilityId] = useState<string | null>(null);
  const [capabilityPrompt, setCapabilityPrompt] = useState("");
  const [capabilityTargetEntity, setCapabilityTargetEntity] = useState("");

  const content = (() => {
    if (mode === "view") {
      return (
        <div className="space-y-4">
          {profile.projectionId === "founder" && hasExactDonorBinding && (
            <FounderContextBrief
              profile={profile}
              view={view}
              entities={entities}
              signals={payload.workbench.signals}
              context={activeContext}
            />
          )}
          <section aria-label={`${view.label} records`} className="space-y-3">
            <ContextActionSlot
              owner={sectionOwner}
              decision={sectionDecision}
              invocation={invocationForOwner(sectionOwner, activeContext)}
              onInvokeTwin={openTwin}
            />
            {entities.length === 0 ? (
              <HonestState name="Empty projection">
                No authorized records were returned for this view. Check another Work view, or ask your workspace administrator whether this source has been connected.
              </HonestState>
            ) : hasExactDonorBinding && runtimeBinding ? (
              <DomainViewAdapter
                binding={runtimeBinding}
                viewLabel={view.label}
                entities={entities}
                entitiesByKind={entitiesByKind}
                signals={payload.workbench.signals}
                provenance={payload.metadata}
                selectedId={selectedId}
                onSelect={setSelectedId}
                now={now}
              />
            ) : (
              <CanonicalOperationalView
                view={view}
                entities={entities}
                signals={payload.workbench.signals}
                readiness={payload.workbench.readiness}
                provenance={payload.metadata}
                now={now}
                selectedId={selectedId}
                onSelect={setSelectedId}
              />
            )}
          </section>

          {selected &&
            (() => {
              const action = actionForEntity(payload, selected.id);
              const owner: ContextActionOwner = {
                kind: "record",
                id: selected.id,
                label: selected.name,
              };
              const decision = decisionForOwner(
                profile,
                payload,
                activeContext,
                owner,
                now,
                interactions,
                {
                  entity: selected,
                  action,
                  proposal,
                  candidate: { origin: "canonical", evidenceIds: [], canonical: true },
                }
              );
              return (
                <section
                  className="space-y-3 rounded-lg border bg-card p-4"
                  aria-label={selected.name}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h2 className="font-semibold text-lg">{selected.name}</h2>
                      <p className="text-sm text-muted-foreground">
                        {selected.entity_type} · {selected.id}
                      </p>
                    </div>
                    {selected.status && (
                      <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                        {selected.status}
                      </span>
                    )}
                  </div>
                  <ContextActionSlot
                    owner={owner}
                    decision={decision}
                    invocation={invocationForOwner(owner, activeContext, {
                      entity: selected,
                      action,
                      proposal,
                      signal: payload.workbench.signals.find(
                        (signal) => signal.entity_id === selected.id
                      ),
                    })}
                    onInvokeTwin={openTwin}
                    onStoreInSpine={(o) => interactions?.onStoreInSpine?.(o)}
                    onApprove={(proposalId, o) => interactions?.onApproveProposal?.(proposalId, o)}
                  />
                  {selected.entity_type === "work" && (
                    <WorkEntityDetail
                      entity={selected}
                      evidenceEntities={payload.workbench.entities["execution_evidence"] ?? []}
                    />
                  )}
                </section>
              );
            })()}
        </div>
      );
    }

    if (mode === "canvas") {
      // Manifest-declared canvas blocks (ViewManifest.canvas) — carried from
      // the registry the server resolved this view from; each block maps to
      // its authorized payload family. Empty families render honest notes,
      // never fabricated data.
      const manifestView = getProjectionOrNull(profile.projectionId)?.views.find(
        (candidate) => candidate.id === view.id || candidate.path === view.path
      );
      const declaredBlocks = manifestView?.canvas ?? [];

      const emptyBlockData = (label: string): ReactNode => (
        <p className="text-[11px] text-muted-foreground italic">
          No authorized {label} returned for this view.
        </p>
      );

      const canvasBlockContent = (block: CanvasBlockDefinition): ReactNode => {
        switch (block.type) {
          case "metric":
          case "chart": {
            const metrics = view.metrics ?? [];
            return metrics.length > 0 ? (
              <ul className="space-y-1">
                {metrics.slice(0, 6).map((metric) => (
                  <li key={metric.id} className="flex items-center justify-between text-xs">
                    <span className="text-foreground">{metric.label}</span>
                    <span className="text-[10px] uppercase text-muted-foreground">
                      {metric.format ?? metric.source}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              emptyBlockData("metrics")
            );
          }
          case "table": {
            const records = payload.workbench.entities[view.entity] ?? entities;
            return records.length > 0 ? (
              <ul className="space-y-1">
                {records.slice(0, 6).map((entity) => (
                  <li key={entity.id} className="flex items-center justify-between text-xs">
                    <span className="text-foreground">{entity.name}</span>
                    <span className="text-[10px] uppercase text-muted-foreground">
                      {entity.status ?? entity.entity_type}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              emptyBlockData("records")
            );
          }
          case "timeline": {
            return payload.workbench.timeline.length > 0 ? (
              <ul className="space-y-1">
                {payload.workbench.timeline.slice(0, 6).map((event) => (
                  <li key={event.id} className="flex items-center justify-between text-xs">
                    <span className="text-foreground">{event.title}</span>
                    <span className="text-[10px] text-muted-foreground">{event.timestamp}</span>
                  </li>
                ))}
              </ul>
            ) : (
              emptyBlockData("timeline events")
            );
          }
          case "signals": {
            return payload.workbench.signals.length > 0 ? (
              <ul className="space-y-1">
                {payload.workbench.signals.slice(0, 6).map((signal) => (
                  <li key={signal.id} className="flex items-center justify-between text-xs">
                    <span className="text-foreground">{signal.title}</span>
                    <span className="text-[10px] uppercase text-muted-foreground">
                      {signal.severity}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              emptyBlockData("signals")
            );
          }
          case "notes": {
            const topics = payload.workbench.knowledge.topic_summaries;
            return topics.length > 0 ? (
              <ul className="space-y-1">
                {topics.slice(0, 4).map((topic, index) => (
                  <li key={index} className="text-xs text-muted-foreground">
                    {typeof topic === "string" ? topic : JSON.stringify(topic)}
                  </li>
                ))}
              </ul>
            ) : (
              emptyBlockData("knowledge topics")
            );
          }
          case "twin": {
            return profile.interactionPolicy.controls.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {profile.interactionPolicy.controls.map((control) => (
                  <span
                    key={control.id}
                    className="rounded-full border px-2 py-0.5 text-[10px] font-medium text-foreground"
                  >
                    {control.label}
                  </span>
                ))}
              </div>
            ) : (
              emptyBlockData("Twin controls")
            );
          }
          case "business-context": {
            // Derive business context from entities and signals
            const goalEntities = entities.filter(e => e.entity_type === "goal" || e.entity_type === "objective");
            const kpiEntities = entities.filter(e => e.entity_type === "kpi" || e.entity_type === "metric");
            const highSignals = payload.workbench.signals.filter(s => s.severity === "critical" || s.severity === "high");
            const hasContext = goalEntities.length || kpiEntities.length || highSignals.length;
            return hasContext ? (
              <div className="space-y-2">
                {goalEntities.length > 0 && (
                  <div>
                    <span className="text-[10px] uppercase text-muted-foreground">Goals</span>
                    {goalEntities.slice(0, 3).map((g) => (
                      <p key={g.id} className="text-xs text-foreground">{g.name}</p>
                    ))}
                  </div>
                )}
                {kpiEntities.length > 0 && (
                  <div>
                    <span className="text-[10px] uppercase text-muted-foreground">KPIs</span>
                    {kpiEntities.slice(0, 3).map((k) => (
                      <p key={k.id} className="text-xs text-foreground">{k.name} {String((k.metadata as Record<string, unknown>)?.current_value ?? "")}</p>
                    ))}
                  </div>
                )}
                {highSignals.length > 0 && (
                  <div>
                    <span className="text-[10px] uppercase text-muted-foreground">Attention</span>
                    {highSignals.slice(0, 3).map((s) => (
                      <p key={s.id} className="text-xs text-foreground">{s.title}</p>
                    ))}
                  </div>
                )}
              </div>
            ) : emptyBlockData("business context");
          }
          case "goal": {
            const goals = entities.filter(e => e.entity_type === "goal" || e.entity_type === "objective");
            return goals.length > 0 ? (
              <ul className="space-y-1">
                {goals.slice(0, 5).map((g) => (
                  <li key={g.id} className="text-xs text-foreground">{g.name} {g.status ? `(${g.status})` : ""}</li>
                ))}
              </ul>
            ) : emptyBlockData("goals");
          }
          case "kpi": {
            const kpis = entities.filter(e => e.entity_type === "kpi" || e.entity_type === "metric");
            return kpis.length > 0 ? (
              <ul className="space-y-1">
                {kpis.slice(0, 5).map((k) => (
                  <li key={k.id} className="flex items-center justify-between text-xs">
                    <span className="text-foreground">{k.name}</span>
                    <span className="text-[10px] text-muted-foreground">{String((k.metadata as Record<string, unknown>)?.current_value ?? "—")}</span>
                  </li>
                ))}
              </ul>
            ) : emptyBlockData("KPIs");
          }
          case "work": {
            const workItems = (payload.workbench.entities["work_item"] ?? entities).filter(e => e.entity_type === "work_item" || e.entity_type === "task");
            return workItems.length > 0 ? (
              <ul className="space-y-1">
                {workItems.slice(0, 5).map((w) => (
                  <li key={w.id} className="flex items-center justify-between text-xs">
                    <span className="text-foreground">{w.name}</span>
                    <span className="text-[10px] uppercase text-muted-foreground">{w.status ?? "active"}</span>
                  </li>
                ))}
              </ul>
            ) : emptyBlockData("work items");
          }
          case "entity": {
            return entities.length > 0 ? (
              <ul className="space-y-1">
                {entities.slice(0, 6).map((entity) => (
                  <li key={entity.id} className="flex items-center justify-between text-xs">
                    <span className="text-foreground">{entity.name}</span>
                    <span className="text-[10px] uppercase text-muted-foreground">{entity.entity_type}</span>
                  </li>
                ))}
              </ul>
            ) : emptyBlockData("entities");
          }
          case "evidence": {
            const prov = payload.workbench.provenance;
            // Extract document entities from the projection
            const docs = entities.filter(e =>
              e.entity_type === "document" || e.entity_type === "file" ||
              e.entity_type === "knowledge_article" || e.entity_type === "report"
            );
            return (
              <div className="space-y-3">
                {prov && (
                  <div className="space-y-1 text-xs text-muted-foreground">
                    <p>Spine read: {prov.spine_read_at}</p>
                    <p>Sources: {prov.source_tenants.join(", ")}</p>
                    <p>Entities: {Object.values(prov.entity_counts).reduce((a, b) => a + b, 0)}</p>
                  </div>
                )}
                {docs.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-[10px] uppercase text-muted-foreground">Documents</span>
                    {docs.slice(0, 5).map((doc) => (
                      <div key={doc.id} className="flex items-center gap-2 text-xs p-2 rounded border">
                        <span className="text-muted-foreground">
                          {doc.entity_type === "document" ? "📄" : doc.entity_type === "file" ? "📎" : "📊"}
                        </span>
                        <span className="text-foreground truncate">{doc.name}</span>
                        <span className="text-[10px] text-muted-foreground ml-auto">{doc.entity_type}</span>
                      </div>
                    ))}
                  </div>
                )}
                {!prov && docs.length === 0 && emptyBlockData("evidence")}
              </div>
            );
          }
          case "action": {
            const actions = payload.workbench.actions;
            return actions.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {actions.slice(0, 5).map((a) => (
                  <span key={a.id} className="rounded-full border px-2 py-0.5 text-[10px] font-medium text-foreground">
                    {a.label}
                    {a.requires_approval && <span className="ml-1 text-amber-500">🔒</span>}
                  </span>
                ))}
              </div>
            ) : emptyBlockData("actions");
          }
          default:
            return null;
        }
      };

      const generatedNodes: CanvasNode[] = [];
      const currentX = 60;
      const currentY = 80;

      entities.slice(0, 4).forEach((entity, idx) => {
        generatedNodes.push({
          id: `entity-${entity.id}`,
          type: "entity",
          title: entity.name,
          description: `Entity type: ${entity.entity_type}. Status: ${entity.status || "active"}`,
          x: currentX,
          y: currentY + idx * 120,
          status: "active",
          tags: [entity.entity_type, view.path],
        });
      });

      payload.workbench.signals.slice(0, 3).forEach((signal, idx) => {
        generatedNodes.push({
          id: `signal-${signal.id}`,
          type: "insight",
          title: signal.title,
          description: signal.description,
          x: currentX + 380,
          y: currentY + idx * 140,
          status: signal.severity === "critical" ? "at-risk" : "active",
          tags: [signal.severity, "signal"],
          connections: entities[0] ? [`entity-${entities[0].id}`] : undefined,
        });
      });

      payload.workbench.twinContext.recent_proposals.slice(0, 2).forEach((prop, idx) => {
        generatedNodes.push({
          id: `proposal-${prop.id}`,
          type: "task",
          title: prop.title,
          description: `Capability: ${prop.capability_id}. Proposed mutation ready for sign-off.`,
          x: currentX + 760,
          y: currentY + idx * 140,
          status: "draft",
          tags: ["governed", "proposal"],
          proposalsCount: 1,
        });
      });

      return (
        <div className="space-y-6">
          <InteractiveCanvasSurface
            initialNodes={generatedNodes.length > 0 ? generatedNodes : undefined}
            domain={profile.projectionId || "workbench"}
            title={`${view.label} Operational Canvas`}
            onStoreInSpine={(node) =>
              interactions?.onStoreInSpine?.({
                kind: "canvas",
                id: node.id,
                label: node.title,
              })
            }
            onAskTwin={(node, _prompt) =>
              openTwin(
                "ask",
                {
                  owner: { kind: "canvas", id: node.id, label: node.title },
                  contextBundle: activeContext,
                },
                { focus: () => {} }
              )
            }
            onAssignTwin={(node, _objective) =>
              openTwin(
                "assign",
                {
                  owner: { kind: "canvas", id: node.id, label: node.title },
                  contextBundle: activeContext,
                },
                { focus: () => {} }
              )
            }
            onApproveAction={(node) =>
              interactions?.onApproveProposal?.(node.id, {
                kind: "canvas",
                id: node.id,
                label: node.title,
              })
            }
          />

          {declaredBlocks.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Declared Canvas Blocks
              </h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {declaredBlocks.map((block) => (
                  <article
                    key={block.id}
                    className="rounded-lg border bg-card p-4 space-y-2 shadow-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-medium text-sm">{block.title}</h4>
                      <span className="rounded bg-muted px-2 py-0.5 text-[10px] uppercase font-mono text-muted-foreground">
                        {block.type}
                      </span>
                    </div>
                    {canvasBlockContent(block)}
                  </article>
                ))}
              </div>
            </div>
          )}

          {payload.workbench.signals.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Signal Intelligence & Attention
              </h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {orderByBusinessPriority(payload.workbench.signals, (signal) =>
                  signalPriorityRank(signal, activeContext)
                ).map((signal) => {
                  const owner: ContextActionOwner = {
                    kind: "signal",
                    id: signal.id,
                    label: signal.title,
                  };
                  const entityAction = actionForEntity(payload, signal.entity_id);
                  return (
                    <article
                      key={signal.id}
                      className="space-y-2 rounded-lg border bg-card p-4 shadow-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h2 className="font-medium text-sm">{signal.title}</h2>
                        <span className="rounded px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider bg-amber-500/10 text-amber-600 dark:text-amber-400">
                          {signal.severity}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">{signal.description}</p>
                      <ContextActionSlot
                        owner={owner}
                        decision={decisionForOwner(
                          profile,
                          payload,
                          activeContext,
                          owner,
                          now,
                          interactions,
                          {
                            action: entityAction,
                          }
                        )}
                        invocation={invocationForOwner(owner, activeContext, {
                          action: entityAction,
                          signal,
                        })}
                        onInvokeTwin={openTwin}
                        onStoreInSpine={(o) => interactions?.onStoreInSpine?.(o)}
                        onApprove={(proposalId, o) =>
                          interactions?.onApproveProposal?.(proposalId, o)
                        }
                      />
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {payload.workbench.relationships.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Cross-Entity Topology
              </h3>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {payload.workbench.relationships.map((relationship) => (
                  <p
                    key={`${relationship.source_entity_id}-${relationship.relationship_type}-${relationship.target_entity_id}`}
                    className="rounded-lg border bg-card p-3 text-xs flex items-center justify-between"
                  >
                    <span className="font-mono text-foreground">
                      {relationship.source_entity_id}
                    </span>
                    <span className="rounded bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">
                      {relationship.relationship_type}
                    </span>
                    <span className="font-mono text-foreground">
                      {relationship.target_entity_id}
                    </span>
                  </p>
                ))}
              </div>
            </div>
          )}

          {payload.workbench.timeline.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Business Episode Timeline
              </h3>
              <div className="space-y-2">
                {payload.workbench.timeline.map((event) => (
                  <article
                    key={event.id}
                    className="rounded-lg border bg-card p-3 flex items-start justify-between gap-3"
                  >
                    <div>
                      <h2 className="font-medium text-sm">{event.title}</h2>
                      {event.description && (
                        <p className="text-xs text-muted-foreground mt-0.5">{event.description}</p>
                      )}
                    </div>
                    <span className="text-[11px] text-muted-foreground whitespace-nowrap">
                      {event.timestamp}
                    </span>
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>
      );
    }

    if (mode === "execution") {
      // Manifest-declared bindings resolved for this projection — already
      // permission-filtered by the server profile. Rendered as embedded
      // sections of the execution surface, never navigation entries.
      const bindingSection = (title: string, bindings: ResolvedBindingDescriptor[]) =>
        bindings.length === 0 ? null : (
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {title} ({bindings.length})
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {bindings.map((binding) => (
                <article
                  key={binding.id}
                  className="rounded-lg border bg-card p-4 space-y-2 shadow-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-medium text-sm">{binding.label}</h2>
                    <div className="flex items-center gap-1.5">
                      {binding.trigger && (
                        <span className="rounded bg-muted px-2 py-0.5 text-[10px] uppercase font-mono text-muted-foreground">
                          {binding.trigger}
                        </span>
                      )}
                      <span className="rounded bg-muted px-2 py-0.5 text-[10px] uppercase font-mono text-muted-foreground">
                        {binding.execution.kind === "executable_binding"
                          ? "Executable"
                          : "Declared"}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">{binding.description}</p>
                </article>
              ))}
            </div>
          </div>
        );

      return (
        <div className="space-y-4">
          {payload.workbench.capabilities.length === 0 &&
          payload.workbench.twinContext.recent_proposals.length === 0 &&
          profile.skills.length === 0 &&
          profile.agents.length === 0 &&
          profile.workflows.length === 0 &&
          profile.pipelines.length === 0 ? (
            <HonestState name="Empty execution surface">
              No authorized capabilities, bindings, or pending proposals were returned.
            </HonestState>
          ) : (
            <div className="space-y-4">
              {/* Twin OODA surface — the resolved interaction policy, embedded
                  in Work. The Twin stays contextual; controls appear only in
                  the slots each owner offers. */}
              {profile.interactionPolicy.controls.length > 0 && (
                <div className="rounded-lg border bg-muted/20 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Twin — Contextual Controls
                    </h4>
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          profile.interactionPolicy.twinState === "material_signal"
                            ? "bg-amber-500 animate-pulse"
                            : "bg-muted-foreground/50"
                        }`}
                      />
                      {profile.interactionPolicy.twinState === "material_signal"
                        ? "Material signal"
                        : "Silent"}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    The Twin observes this projection and acts only through these controls, offered
                    contextually on the work — never a sidebar destination.
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {profile.interactionPolicy.controls.map((control) => (
                      <span
                        key={control.id}
                        className="rounded-full bg-background border px-2.5 py-0.5 text-[11px] font-medium text-foreground"
                      >
                        {control.label}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {payload.workbench.capabilities.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Domain Tool Capabilities ({payload.workbench.capabilities.length})
                  </h3>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {payload.workbench.capabilities.map((capability) => {
                      const governance = payload.workbench.governance.find(
                        (decision) => decision.capability_id === capability.id
                      );
                      return (
                        <article
                          key={capability.id}
                          className="rounded-lg border bg-card p-4 space-y-2 shadow-xs"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <h2 className="font-medium text-sm">{capability.name}</h2>
                            <span className="rounded bg-muted px-2 py-0.5 text-[10px] uppercase font-mono text-muted-foreground">
                              {capability.category || "Tool"}
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground">{capability.description}</p>
                          <div className="pt-2 flex items-center justify-between border-t text-xs">
                            <div className="flex items-center gap-1.5">
                              <span className="text-muted-foreground">Policy:</span>
                              <span className="font-medium capitalize text-foreground">
                                {governance?.decision.replaceAll("_", " ") ?? capability.status}
                              </span>
                            </div>
                            <button
                              type="button"
                              disabled={
                                !payload.workbench.actions.some(
                                  (action) => action.capability_id === capability.id
                                )
                              }
                              className="text-xs font-medium text-primary hover:underline disabled:cursor-not-allowed disabled:text-muted-foreground disabled:no-underline"
                              onClick={() => {
                                setActiveCapabilityId(capability.id);
                                setCapabilityPrompt(
                                  `Execute ${capability.name} on ${selected?.name || view.label}`
                                );
                                setCapabilityTargetEntity(selected?.id || entities[0]?.id || "");
                              }}
                            >
                              Inspect governed action →
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              )}

              {bindingSection("Twin Skills", profile.skills)}
              {bindingSection("Agents", profile.agents)}
              {bindingSection("Workflows", profile.workflows)}
              {bindingSection("Pipelines", profile.pipelines)}

              {payload.workbench.twinContext.recent_proposals.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Pending Proposals (Human-in-the-Loop)
                  </h3>
                  {payload.workbench.twinContext.recent_proposals.map((currentProposal) => {
                    const action = payload.workbench.actions.find(
                      (candidate) =>
                        candidate.id === currentProposal.action_id &&
                        candidate.capability_id === currentProposal.capability_id &&
                        candidate.owner?.kind === currentProposal.owner.kind &&
                        candidate.owner.id === currentProposal.owner.id &&
                        candidate.owner.entity_id === currentProposal.entity_id &&
                        candidate.owner.entity_type === currentProposal.entity_type
                    );
                    const entity = Object.values(payload.workbench.entities)
                      .flat()
                      .find(
                        (candidate) =>
                          candidate.id === currentProposal.entity_id &&
                          candidate.entity_type === currentProposal.entity_type
                      );
                    const owner: ContextActionOwner = {
                      kind: currentProposal.owner.kind,
                      id: currentProposal.owner.id,
                      label: entity?.name ?? currentProposal.title,
                    };
                    return (
                      <ProposalApprovalCard
                        key={currentProposal.id}
                        proposal={currentProposal}
                        actions={
                          <ContextActionSlot
                            owner={owner}
                            decision={decisionForOwner(
                              profile,
                              payload,
                              activeContext,
                              owner,
                              now,
                              interactions,
                              {
                                action,
                                proposal: currentProposal,
                              }
                            )}
                            invocation={invocationForOwner(owner, activeContext, {
                              action,
                              proposal: currentProposal,
                            })}
                            onInvokeTwin={openTwin}
                            onStoreInSpine={(o) => interactions?.onStoreInSpine?.(o)}
                            onApprove={(proposalId, o) =>
                              interactions?.onApproveProposal?.(proposalId, o)
                            }
                          />
                        }
                      />
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      );
    }
    return null;
  })();

  return (
    <ProjectionDataProvider payload={payload} projectionId={profile.projectionId}
      activeContext={activeContext}>
      <div className="flex min-h-full">
        <div className="min-w-0 flex-1 space-y-4 p-4 sm:p-6 lg:p-8">
          <header className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {payload.workbench.department} context
            </p>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground">
                {view.label}
              </h1>
            </div>
            <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
              {view.description}
            </p>
            <div
              aria-hidden="true"
              className="h-0.5 w-16 rounded-full bg-gradient-to-r from-[var(--iw-primary)] to-[var(--iw-ice)]"
            />
          </header>

          <WorkbenchScopedContextRibbon
            goalsContext={activeContext?.goalsContext}
            domainLabel={view.label}
            accountId={
              activeContext?.selection.entityType?.toLowerCase() === "account"
                ? activeContext.selection.entityId
                : undefined
            }
          />
          {activeContext ? <KpiStrip bundle={activeContext} /> : null}

          <div role="tablist" aria-label={`${view.label} modes`} className="flex gap-2 border-b">
            {(["view", "canvas", "execution"] as const).map((candidate, index, tabs) => (
              <button
                key={candidate}
                ref={(node) => {
                  tabRefs.current[index] = node;
                }}
                id={`${view.id}-${candidate}-tab`}
                type="button"
                role="tab"
                aria-selected={mode === candidate}
                aria-controls={`${view.id}-${candidate}-panel`}
                tabIndex={mode === candidate ? 0 : -1}
                className={`px-3 py-2 text-sm font-medium transition-colors ${
                  mode === candidate
                    ? "border-b-2 border-primary text-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                onClick={() => setMode(candidate)}
                onKeyDown={(event: KeyboardEvent<ElementRef<"button">>) => {
                  const targetIndex =
                    event.key === "Home"
                      ? 0
                      : event.key === "End"
                        ? tabs.length - 1
                        : event.key === "ArrowRight"
                          ? (index + 1) % tabs.length
                          : event.key === "ArrowLeft"
                            ? (index - 1 + tabs.length) % tabs.length
                            : null;
                  if (targetIndex === null) return;
                  event.preventDefault();
                  setMode(tabs[targetIndex]);
                  tabRefs.current[targetIndex]?.focus();
                }}
              >
                {candidate.charAt(0).toUpperCase() + candidate.slice(1)}
              </button>
            ))}
          </div>

          {partial && (
            <HonestState name="Partial projection">
              Some authorized sources or active context were unavailable:
              {payload.metadata.cache_misses.length
                ? ` ${payload.metadata.cache_misses.join(", ")}`
                : ` context ${activeContextState}`}
              .
            </HonestState>
          )}
          {stale && (
            <HonestState name="Stale projection">
              One or more authorized reads are stale: {staleSources.join(", ") || "active context"}.
            </HonestState>
          )}
          {degraded && (
            <HonestState name="Degraded projection">
              Projection readiness is {payload.workbench.readiness.overall_state}.
            </HonestState>
          )}

          <section
            id={`${view.id}-${mode}-panel`}
            role="tabpanel"
            aria-labelledby={`${view.id}-${mode}-tab`}
          >
            {content}
          </section>
        </div>
        <WorkContextRail
          payload={payload}
          activeContext={activeContext}
          onApproveProposal={interactions?.onApproveProposal}
        />
        {twinInvocation && <ProjectionTwinPane invocation={twinInvocation} onClose={closeTwin} />}
        {assignedInvocation && (
          <aside
            role="dialog"
            aria-modal="false"
            aria-label={`Twin assignment for ${assignedInvocation.owner.label}`}
            className="w-full border-l bg-card p-4 lg:w-96"
          >
            <div className="flex items-start justify-between gap-4 border-b pb-3">
              <div>
                <p className="font-semibold">Twin assignment</p>
                <p className="text-sm text-muted-foreground">{assignedInvocation.owner.label}</p>
              </div>
              <button
                type="button"
                className="text-xs text-muted-foreground"
                onClick={() => setAssignedInvocation(null)}
              >
                Close
              </button>
            </div>
            <div className="py-4 text-sm">
              <p className="font-medium">
                {(assignedInvocation.action?.metadata?.objective as string) ??
                  assignedInvocation.action?.description ??
                  "Prepare the governed follow-up"}
              </p>
            </div>
          </aside>
        )}
        {(() => {
          const activeCapability = payload.workbench.capabilities.find(
            (c) => c.id === activeCapabilityId
          );
          if (!activeCapability) return null;
          return (
            <aside
              role="dialog"
              aria-modal="false"
              aria-label={`Tool Capability: ${activeCapability.name}`}
              className="w-full border-l bg-card p-4 lg:w-96 space-y-4 overflow-y-auto"
            >
              <div className="flex items-start justify-between border-b pb-3">
                <div>
                  <p className="font-semibold text-base">{activeCapability.name}</p>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider font-mono">
                    {activeCapability.category || "Tool Capability"}
                  </p>
                </div>
                <button
                  type="button"
                  className="text-xs text-muted-foreground hover:text-foreground"
                  onClick={() => setActiveCapabilityId(null)}
                >
                  Close
                </button>
              </div>
              <p className="text-xs text-muted-foreground">{activeCapability.description}</p>

              <div className="space-y-3 pt-1">
                <div>
                  <label className="text-xs font-medium text-muted-foreground">
                    Target Entity Context
                  </label>
                  <select
                    className="w-full mt-1 rounded-md border bg-background px-2.5 py-1.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                    value={capabilityTargetEntity}
                    onChange={(e) => setCapabilityTargetEntity(e.target.value)}
                  >
                    <option value="">Global View Scope ({view.label})</option>
                    {entities.map((e) => (
                      <option key={e.id} value={e.id}>
                        {e.name} ({e.id})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-medium text-muted-foreground">
                    Execution Instructions
                  </label>
                  <textarea
                    rows={3}
                    className="w-full mt-1 rounded-md border bg-background p-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                    placeholder="Enter parameters or instructions for tool invocation..."
                    value={capabilityPrompt}
                    onChange={(e) => setCapabilityPrompt(e.target.value)}
                  />
                </div>

                <button
                  type="button"
                  disabled
                  aria-describedby="capability-execution-reason"
                  className="w-full rounded-md bg-primary py-2 text-xs font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Execute {activeCapability.name}
                </button>
                <p id="capability-execution-reason" className="text-xs text-muted-foreground">
                  Execution is disabled until the Gateway supplies an authority-bound proposal,
                  approval artifact, and execution handler for this exact action and context.
                </p>
              </div>
            </aside>
          );
        })()}
      </div>
    </ProjectionDataProvider>
  );
}
