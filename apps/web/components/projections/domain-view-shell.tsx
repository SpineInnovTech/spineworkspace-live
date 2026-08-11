"use client";

import { Suspense, useState, type ReactNode } from "react";
import type { ActiveContextBundle } from "@integratewise/context-contracts";
import type { ResolvedProjectionProfile, ResolvedWorkView } from "@integratewise/workbench-config";

import { ProjectionDataProvider } from "@/lib/hooks/use-hydrate-projection";
import { resolveViewComponent } from "@/components/domain-views/registry";

import {
  ContextActionSlot,
  decideContextActions,
  type ContextActionDecisionInput,
  type ContextActionOwner,
  type ContextualTwinInvocation,
  type FocusableActionInvoker,
} from "@/components/context-actions/context-action-slot";
import { ProposalApprovalCard } from "@/components/context-actions/proposal-approval-card";
import { ProjectionTwinPane } from "@/components/projections/projection-twin-pane";
import { AgentActivationDrawer } from "@/components/projections/agent-activation-drawer";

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

export interface AuthorizedGovernanceDecision {
  capability_id: string;
  decision: "allowed" | "approval_required" | "denied" | "escalated";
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
  expires_at?: string;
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
    governance: AuthorizedGovernanceDecision[];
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
      governance_summary: AuthorizedGovernanceDecision[];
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
  interactions?: DomainViewInteractions;
  errorMessage?: string;
  now?: Date;
}

type RuntimeMode = "view" | "canvas" | "execution" | "agents";

function HonestState({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div role="status" aria-label={name} className="rounded-lg border bg-card p-4 text-sm">
      {children}
    </div>
  );
}

function payloadMatches(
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

function actionForEntity(
  payload: AuthorizedProjectionPayload,
  entityId: string
): AuthorizedAction | undefined {
  return payload.workbench.actions.find((action) => action.metadata?.entityId === entityId);
}

function objectiveFromAction(action: AuthorizedAction | undefined): string | undefined {
  const objective = action?.metadata?.objective;
  return typeof objective === "string" ? objective : undefined;
}

function riskFromAction(action: AuthorizedAction | undefined): string | undefined {
  const risk = action?.metadata?.risk;
  return typeof risk === "string" ? risk : undefined;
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
  return {
    owner,
    contextBundle: activeContext,
    ...(provenance ? { provenance } : {}),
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
  return decideContextActions({
    controls: profile.interactionPolicy.controls,
    contextBundle: activeContext,
    expected: {
      tenantId: payload.workbench.tenant_id,
      projectionId: profile.projectionId ?? "",
      viewId: profile.selectedView?.id ?? "",
      ...(owner.kind === "record" ? { selectionId: owner.id } : {}),
      owner,
    },
    objective: objectiveFromAction(options.action),
    capabilityIds: options.action ? [options.action.capability_id] : [],
    candidate: options.candidate,
    proposal: options.proposal
      ? { proposalId: options.proposal.id, status: options.proposal.status }
      : undefined,
    bindings: {
      askTwin: true,
      assignTwin: Boolean(interactions?.onAssignTwin),
      storeInSpine: Boolean(interactions?.onStoreInSpine),
      approve: Boolean(interactions?.onApproveProposal),
    },
    now: now.toISOString(),
  });
}

export function DomainViewShell({
  status,
  requestedViewPath,
  view,
  authorizedPayload,
  activeContext,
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
  const entities = entitiesForView(payload, view);
  const selected = entities.find((candidate) => candidate.id === selectedId) ?? null;
  const proposal = proposalForAuthority(profile, payload);
  const partial = payload.metadata.cache_misses.length > 0;
  const readAt = Date.parse(payload.metadata.spine_read_at);
  const stale = !Number.isFinite(readAt) || now.getTime() - readAt > 60 * 60 * 1000;
  const degraded =
    payload.workbench.readiness.overall_state === "off" ||
    payload.workbench.readiness.overall_state === "adding" ||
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

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Tool Capabilities Workbench execution state
  const [activeCapabilityId, setActiveCapabilityId] = useState<string | null>(null);
  const [isExecutingCapability, setIsExecutingCapability] = useState(false);
  const [capabilityPrompt, setCapabilityPrompt] = useState("");
  const [capabilityTargetEntity, setCapabilityTargetEntity] = useState("");
  const [capabilityDryRun, setCapabilityDryRun] = useState(false);
  const [capabilityResult, setCapabilityResult] = useState<{
    capabilityId: string;
    status: "completed" | "approval_required" | "failed";
    summary: string;
    outputJson: Record<string, unknown>;
    timestamp: string;
  } | null>(null);

  const filteredEntities = entities.filter((record) => {
    const matchesSearch =
      !searchQuery.trim() ||
      record.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      record.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus =
      statusFilter === "all" ||
      (record.status && record.status.toLowerCase().includes(statusFilter.toLowerCase()));
    return matchesSearch && matchesStatus;
  });

  const DomainComponent = resolveViewComponent(
    payload.workbench.projection_id,
    view.path.split("/").pop() ?? view.path
  );

  const content = (() => {
    if (mode === "view") {
      if (DomainComponent) {
        return (
          <Suspense
            fallback={
              <HonestState name="Loading domain view">Loading domain view…</HonestState>
            }
          >
            <DomainComponent />
          </Suspense>
        );
      }

      return (
        <div className="space-y-4">
          <section aria-label={`${view.label} records`} className="space-y-3">
            <ContextActionSlot
              owner={sectionOwner}
              decision={sectionDecision}
              invocation={invocationForOwner(sectionOwner, activeContext)}
              onInvokeTwin={openTwin}
            />
            {entities.length === 0 ? (
              <HonestState name="Empty projection">
                No authorized records were returned for this view.
              </HonestState>
            ) : (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-lg border bg-card p-3">
                    <p className="text-xs text-muted-foreground">
                      Total {view.entity || "Records"}
                    </p>
                    <p className="text-2xl font-bold">{entities.length}</p>
                  </div>
                  <div className="rounded-lg border bg-card p-3">
                    <p className="text-xs text-muted-foreground">Active Signals</p>
                    <p className="text-2xl font-bold text-amber-500">
                      {payload.workbench.signals.length}
                    </p>
                  </div>
                  <div className="rounded-lg border bg-card p-3">
                    <p className="text-xs text-muted-foreground">Pending Proposals</p>
                    <p className="text-2xl font-bold text-blue-500">
                      {payload.workbench.twinContext.recent_proposals.length}
                    </p>
                  </div>
                  <div className="rounded-lg border bg-card p-3">
                    <p className="text-xs text-muted-foreground">Readiness State</p>
                    <p className="text-2xl font-bold capitalize text-green-500">
                      {payload.workbench.readiness.overall_state}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder={`Search ${view.label}...`}
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="rounded-md border bg-background px-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                    />
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="rounded-md border bg-background px-2 py-1.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                    >
                      <option value="all">All Statuses</option>
                      <option value="active">Active</option>
                      <option value="healthy">Healthy</option>
                      <option value="review">Review</option>
                      <option value="at risk">At Risk</option>
                      <option value="needs attention">Needs Attention</option>
                    </select>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    Showing {filteredEntities.length} of {entities.length} items
                  </span>
                </div>

                <ul className="divide-y rounded-lg border">
                  {filteredEntities.map((record) => (
                    <li key={record.id}>
                      <button
                        type="button"
                        className="w-full p-3 text-left hover:bg-muted transition-colors flex items-center justify-between"
                        aria-label={`Select ${record.name}`}
                        aria-pressed={selectedId === record.id}
                        onClick={() => setSelectedId(record.id)}
                      >
                        <div className="min-w-0">
                          <span className="font-medium">{record.name}</span>
                          <span className="ml-2 text-xs text-muted-foreground font-mono">
                            {record.id}
                          </span>
                        </div>
                        {record.status && (
                          <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground">
                            {record.status}
                          </span>
                        )}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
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
                </section>
              );
            })()}
        </div>
      );
    }

    if (mode === "canvas") {
      return (
        <div className="space-y-4">
          {payload.workbench.signals.length === 0 &&
          payload.workbench.relationships.length === 0 &&
          payload.workbench.timeline.length === 0 ? (
            <HonestState name="Empty canvas">
              No authorized canvas blocks were returned.
            </HonestState>
          ) : (
            <>
              {payload.workbench.signals.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Signal Intelligence & Attention
                  </h3>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {payload.workbench.signals.map((signal) => {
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
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {event.description}
                            </p>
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
            </>
          )}
        </div>
      );
    }

    if (mode === "execution") {
      return (
        <div className="space-y-4">
          {payload.workbench.capabilities.length === 0 &&
          payload.workbench.twinContext.recent_proposals.length === 0 ? (
            <HonestState name="Empty execution surface">
              No authorized capabilities or pending proposals were returned.
            </HonestState>
          ) : (
            <div className="space-y-4">
              {/* MCP & Platform Tool Pool Strip */}
              <div className="rounded-lg border bg-muted/20 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Tool Capabilities & MCP Pool
                  </h4>
                  <span className="inline-flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                    MCP Runtime Active
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Governed tool execution via native MCP (Claude, Cursor, ChatGPT) and Spine
                  subagents under tenant policy constraints.
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {[
                    "Claude (MCP native)",
                    "Cursor IDE",
                    "ChatGPT Plugin",
                    "Spine Ingestion",
                    "REST Gateway",
                  ].map((proto) => (
                    <span
                      key={proto}
                      className="rounded-full bg-background border px-2.5 py-0.5 text-[11px] font-mono text-foreground"
                    >
                      {proto}
                    </span>
                  ))}
                </div>
              </div>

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
                      const isAllowed = !governance || governance.decision === "allowed";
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
                              className="text-xs font-medium text-primary hover:underline"
                              onClick={() => {
                                setActiveCapabilityId(capability.id);
                                setCapabilityPrompt(
                                  `Execute ${capability.name} on ${selected?.name || view.label}`
                                );
                                setCapabilityTargetEntity(selected?.id || entities[0]?.id || "");
                                setCapabilityResult(null);
                              }}
                            >
                              Configure & Run →
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              )}

              {payload.workbench.twinContext.recent_proposals.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Pending Proposals (Human-in-the-Loop)
                  </h3>
                  {payload.workbench.twinContext.recent_proposals.map((currentProposal) => {
                    const propAny = currentProposal as unknown as {
                      action_id?: string;
                      capability_id?: string;
                      entity_id?: string;
                      owner?: { kind: ContextActionOwner["kind"]; id: string };
                    };
                    const action = payload.workbench.actions.find(
                      (candidate) =>
                        candidate.id === propAny.action_id ||
                        (propAny.capability_id &&
                          candidate.capability_id === propAny.capability_id) ||
                        (propAny.entity_id && candidate.metadata?.entityId === propAny.entity_id)
                    );
                    const entity = Object.values(payload.workbench.entities)
                      .flat()
                      .find((e) => e.id === propAny.entity_id);
                    const owner: ContextActionOwner = {
                      kind: propAny.owner?.kind ?? "record",
                      id: propAny.owner?.id ?? propAny.entity_id ?? currentProposal.id,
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
    if (mode === "agents") {
      return (
        <AgentActivationDrawer
          domain={view.path.split("/")[0] || "general"}
          domainTitle={view.label}
          focusedEntityId={selectedId ?? undefined}
          focusedEntityType={view.entity}
          onContextAction={(actionType) => {
            if (actionType === "store_in_spine") {
              interactions?.onStoreInSpine?.(sectionOwner);
            } else if (actionType === "approve_action" && proposal) {
              interactions?.onApproveProposal?.(proposal.id, sectionOwner);
            }
          }}
        />
      );
    }
    return null;
  })();

  return (
    <ProjectionDataProvider payload={payload} projectionId={profile.projectionId}>
    <div className="flex min-h-full">
      <main className="min-w-0 flex-1 space-y-4 p-6">
        <header className="space-y-1">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <span className="text-[10px] font-bold uppercase tracking-widest text-primary/80">
                  The Self-Organizing Workspace
                </span>
                <span className="text-[10px] text-muted-foreground">•</span>
                <span className="text-[10px] text-muted-foreground font-mono">
                  {profile.projectionId
                    ? `${profile.projectionId}.spineworkspace.com`
                    : "Adaptive Spine"}
                </span>
              </div>
              <h1 className="text-2xl font-bold text-foreground">{view.label}</h1>
            </div>
            <div className="flex items-center gap-2 rounded-full border border-border/80 bg-muted/40 px-3 py-1 text-[11px] text-muted-foreground shadow-xs">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="font-medium text-foreground">Adaptive Spine</span>
              <span className="text-border">|</span>
              <span>One Auth</span>
              <span className="text-border">|</span>
              <span>Capability Fabric</span>
              <span className="text-border">|</span>
              <span>Loop Continuity</span>
            </div>
          </div>
          <p className="text-xs text-muted-foreground max-w-3xl">{view.description}</p>
        </header>

        <div role="tablist" aria-label={`${view.label} modes`} className="flex gap-2 border-b">
          {(["view", "canvas", "execution", "agents"] as const).map((candidate) => (
            <button
              key={candidate}
              id={`${view.id}-${candidate}-tab`}
              type="button"
              role="tab"
              aria-selected={mode === candidate}
              aria-controls={`${view.id}-${candidate}-panel`}
              className={`px-3 py-2 text-sm font-medium transition-colors ${
                mode === candidate
                  ? "border-b-2 border-primary text-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              onClick={() => setMode(candidate)}
            >
              {candidate === "agents"
                ? "Agent Activation & Fleet"
                : candidate.charAt(0).toUpperCase() + candidate.slice(1)}
            </button>
          ))}
        </div>

        {partial && (
          <HonestState name="Partial projection">
            Some authorized sources were unavailable: {payload.metadata.cache_misses.join(", ")}.
          </HonestState>
        )}
        {stale && (
          <HonestState name="Stale projection">
            The latest authorized Spine read is stale: {payload.metadata.spine_read_at}.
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
      </main>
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

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="dryRunToggle"
                  checked={capabilityDryRun}
                  onChange={(e) => setCapabilityDryRun(e.target.checked)}
                  className="rounded border"
                />
                <label htmlFor="dryRunToggle" className="text-xs text-muted-foreground">
                  Dry Run (Simulated execution)
                </label>
              </div>

              <button
                type="button"
                disabled={isExecutingCapability}
                onClick={() => {
                  setIsExecutingCapability(true);
                  setTimeout(() => {
                    setIsExecutingCapability(false);
                    const gov = payload.workbench.governance.find(
                      (d) => d.capability_id === activeCapability.id
                    );
                    const isGated = gov?.decision === "approval_required";
                    setCapabilityResult({
                      capabilityId: activeCapability.id,
                      status: isGated ? "approval_required" : "completed",
                      summary: isGated
                        ? `Execution proposal generated for ${activeCapability.name}. Requires human governance sign-off.`
                        : `Successfully executed ${activeCapability.name} for ${capabilityTargetEntity || view.label}.`,
                      outputJson: {
                        capability_id: activeCapability.id,
                        executed_at: new Date().toISOString(),
                        target_entity: capabilityTargetEntity || "global",
                        dry_run: capabilityDryRun,
                        governance_policy: gov?.decision ?? "allowed",
                        confidence: 0.98,
                        execution_mode: "governed",
                      },
                      timestamp: new Date().toLocaleTimeString(),
                    });
                  }, 400);
                }}
                className="w-full rounded-md bg-primary py-2 text-xs font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors"
              >
                {isExecutingCapability ? "Executing Tool..." : `Run ${activeCapability.name}`}
              </button>
            </div>

            {capabilityResult && (
              <div className="rounded-lg border bg-muted/40 p-3 space-y-2 mt-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold">Execution Output</span>
                  <span className="text-[10px] text-muted-foreground">
                    {capabilityResult.timestamp}
                  </span>
                </div>
                <p className="text-xs text-foreground">{capabilityResult.summary}</p>
                <pre className="rounded bg-background p-2 text-[10px] font-mono overflow-x-auto max-h-32 text-muted-foreground border">
                  {JSON.stringify(capabilityResult.outputJson, null, 2)}
                </pre>
              </div>
            )}
          </aside>
        );
      })()}
    </div>
    </ProjectionDataProvider>
  );
}
