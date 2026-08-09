"use client";

import { useState, type ReactNode } from "react";
import type { ActiveContextBundle } from "@integratewise/context-contracts";
import type { ResolvedProjectionProfile, ResolvedWorkView } from "@integratewise/workbench-config";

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

interface DomainViewShellProps {
  status: DomainViewRuntimeStatus;
  requestedViewPath: string;
  view: ResolvedDomainView;
  authorizedPayload: AuthorizedProjectionPayload | null;
  activeContext: ActiveContextBundle | null;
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
    profile.projectionId === workbench.department &&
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
    },
    objective: objectiveFromAction(options.action),
    capabilityIds: options.action ? [options.action.capability_id] : [],
    candidate: options.candidate,
    proposal: options.proposal
      ? { proposalId: options.proposal.id, status: options.proposal.status }
      : undefined,
    now: now.toISOString(),
  });
}

export function DomainViewShell({
  status,
  requestedViewPath,
  view,
  authorizedPayload,
  activeContext,
  errorMessage,
  now = new Date(),
}: DomainViewShellProps) {
  const [mode, setMode] = useState<RuntimeMode>("view");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [twinInvocation, setTwinInvocation] = useState<ContextualTwinInvocation | null>(null);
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
  const sectionDecision = decisionForOwner(profile, payload, activeContext, sectionOwner, now);

  const openTwin = (
    _action: "ask" | "assign",
    invocation: ContextualTwinInvocation,
    invoker: FocusableActionInvoker
  ) => {
    setTwinInvoker(invoker);
    setTwinInvocation(invocation);
  };
  const closeTwin = () => {
    setTwinInvocation(null);
    const invoker = twinInvoker;
    setTwinInvoker(null);
    void Promise.resolve().then(() => invoker?.focus());
  };

  const content = (() => {
    if (mode === "view") {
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
              <ul className="divide-y rounded-lg border">
                {entities.map((record) => (
                  <li key={record.id}>
                    <button
                      type="button"
                      className="w-full p-3 text-left hover:bg-muted"
                      aria-label={`Select ${record.name}`}
                      aria-pressed={selectedId === record.id}
                      onClick={() => setSelectedId(record.id)}
                    >
                      <span className="font-medium">{record.name}</span>
                      {record.status && (
                        <span className="ml-2 text-sm text-muted-foreground">{record.status}</span>
                      )}
                    </button>
                  </li>
                ))}
              </ul>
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
              const decision = decisionForOwner(profile, payload, activeContext, owner, now, {
                entity: selected,
                action,
                proposal,
                candidate: { origin: "canonical", evidenceIds: [], canonical: true },
              });
              return (
                <section
                  className="space-y-3 rounded-lg border bg-card p-4"
                  aria-label={selected.name}
                >
                  <div>
                    <h2 className="font-semibold">{selected.name}</h2>
                    <p className="text-sm text-muted-foreground">
                      {selected.entity_type} · {selected.id}
                    </p>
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
                  />
                </section>
              );
            })()}
        </div>
      );
    }

    if (mode === "canvas") {
      return (
        <div className="space-y-3">
          {payload.workbench.signals.length === 0 &&
          payload.workbench.relationships.length === 0 &&
          payload.workbench.timeline.length === 0 ? (
            <HonestState name="Empty canvas">
              No authorized canvas blocks were returned.
            </HonestState>
          ) : (
            <>
              {payload.workbench.signals.map((signal) => {
                const owner: ContextActionOwner = {
                  kind: "signal",
                  id: signal.id,
                  label: signal.title,
                };
                const entityAction = actionForEntity(payload, signal.entity_id);
                return (
                  <article key={signal.id} className="space-y-2 rounded-lg border bg-card p-4">
                    <h2 className="font-medium">{signal.title}</h2>
                    <p className="text-sm text-muted-foreground">{signal.description}</p>
                    <ContextActionSlot
                      owner={owner}
                      decision={decisionForOwner(profile, payload, activeContext, owner, now, {
                        action: entityAction,
                      })}
                      invocation={invocationForOwner(owner, activeContext, {
                        action: entityAction,
                        signal,
                      })}
                      onInvokeTwin={openTwin}
                    />
                  </article>
                );
              })}
              {payload.workbench.relationships.map((relationship) => (
                <p
                  key={`${relationship.source_entity_id}-${relationship.relationship_type}-${relationship.target_entity_id}`}
                  className="rounded-lg border p-3 text-sm"
                >
                  {relationship.source_entity_id} {relationship.relationship_type}{" "}
                  {relationship.target_entity_id}
                </p>
              ))}
              {payload.workbench.timeline.map((event) => (
                <article key={event.id} className="rounded-lg border p-3">
                  <h2 className="font-medium">{event.title}</h2>
                  {event.description && (
                    <p className="text-sm text-muted-foreground">{event.description}</p>
                  )}
                </article>
              ))}
            </>
          )}
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {payload.workbench.capabilities.length === 0 &&
        payload.workbench.twinContext.recent_proposals.length === 0 ? (
          <HonestState name="Empty execution surface">
            No authorized capabilities or pending proposals were returned.
          </HonestState>
        ) : (
          <>
            {payload.workbench.capabilities.map((capability) => {
              const governance = payload.workbench.governance.find(
                (decision) => decision.capability_id === capability.id
              );
              return (
                <article key={capability.id} className="rounded-lg border bg-card p-4">
                  <h2 className="font-medium">{capability.name}</h2>
                  <p className="text-sm text-muted-foreground">{capability.description}</p>
                  <p className="mt-2 text-xs">
                    {governance?.decision.replaceAll("_", " ") ?? capability.status}
                  </p>
                </article>
              );
            })}
            {payload.workbench.twinContext.recent_proposals.map((currentProposal) => {
              const action = payload.workbench.actions.find(
                (candidate) => candidate.capability_id === payload.workbench.capabilities[0]?.id
              );
              const owner: ContextActionOwner = {
                kind: "canvas",
                id: currentProposal.id,
                label: currentProposal.title,
              };
              return (
                <ProposalApprovalCard
                  key={currentProposal.id}
                  proposal={currentProposal}
                  actions={
                    <ContextActionSlot
                      owner={owner}
                      decision={decisionForOwner(profile, payload, activeContext, owner, now, {
                        action,
                        proposal: currentProposal,
                      })}
                      invocation={invocationForOwner(owner, activeContext, {
                        action,
                        proposal: currentProposal,
                      })}
                      onInvokeTwin={openTwin}
                    />
                  }
                />
              );
            })}
          </>
        )}
      </div>
    );
  })();

  return (
    <div className="flex min-h-full">
      <main className="min-w-0 flex-1 space-y-4 p-6">
        <header>
          <h1 className="text-2xl font-semibold">{view.label}</h1>
          <p className="text-sm text-muted-foreground">{view.description}</p>
        </header>

        <div role="tablist" aria-label={`${view.label} modes`} className="flex gap-2 border-b">
          {(["view", "canvas", "execution"] as const).map((candidate) => (
            <button
              key={candidate}
              id={`${view.id}-${candidate}-tab`}
              type="button"
              role="tab"
              aria-selected={mode === candidate}
              aria-controls={`${view.id}-${candidate}-panel`}
              className="px-3 py-2 text-sm capitalize"
              onClick={() => setMode(candidate)}
            >
              {candidate.charAt(0).toUpperCase() + candidate.slice(1)}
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
    </div>
  );
}
