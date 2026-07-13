/**
 * WorkbenchApp — L1 Operational Workbench
 *
 * One workbench. Many entities. Many context lenses. One interaction grammar.
 *
 * The user never leaves this surface. Switching context lenses (Revenue →
 * Customer Success → Pipeline) is a filter over the same workbench shell —
 * not a navigation to a different app.
 *
 * Flow:
 *   WorkbenchShell (lens tabs, global search, user)
 *     → EntityCollection (metrics strip, filters, entity rows)
 *       → EntityDetail (header, state, activity, intelligence, actions, twin)
 *
 * Platform calls: platform.getEntities() / platform.getEntity360()
 * All calls go through lib/platform/index.ts — never directly to gateway URLs.
 */

import { useCallback, useEffect, useMemo, useReducer, useState } from "react";
import {
  platform,
  CONTEXT_LENSES,
  LENS_DEFAULT_ENTITY,
  ENTITY_STAGE_FILTERS,
} from "@/lib/platform";
import type {
  Entity,
  EntityType,
  Activity,
  Intelligence,
  Proposal,
  CapabilityState,
  PlatformEntitiesResult,
  PlatformEntity360Result,
} from "@/lib/platform";
import {
  WorkbenchShell,
  EntityCollection,
  EntityHeader,
  EntityState,
  EntityActivity,
  EntityIntelligence,
  EntityActions,
  TwinVerbs,
} from "@/components/workbench/primitives";
import type { SummaryMetric, LifecycleAction } from "@/components/workbench/primitives";

// ─── Entity metrics per type ─────────────────────────────────────────────────

function buildMetrics(entities: Entity[], type: EntityType): SummaryMetric[] {
  if (type === "lead") {
    const total = entities.length;
    const qualified = entities.filter((e) => e.stage === "qualified").length;
    const newLeads = entities.filter((e) => e.stage === "new").length;
    const converted = entities.filter((e) => e.stage === "converted").length;
    return [
      { label: "Total Leads", value: total },
      { label: "New", value: newLeads },
      { label: "Qualified", value: qualified },
      { label: "Converted", value: converted },
    ];
  }
  if (type === "account") {
    const total = entities.length;
    const atRisk = entities.filter((e) => e.stage === "at-risk").length;
    const active = entities.filter((e) => e.stage === "active").length;
    const arr = entities.reduce((sum, e) => sum + ((e.fields?.arr as number) ?? 0), 0);
    return [
      { label: "Accounts", value: total },
      { label: "Active", value: active },
      {
        label: "At Risk",
        value: atRisk,
        trend: atRisk > 0 ? "down" : "flat",
        subtext: atRisk > 0 ? "requires attention" : undefined,
      },
      {
        label: "Total ARR",
        value:
          arr >= 1_000_000
            ? `$${(arr / 1_000_000).toFixed(1)}M`
            : arr >= 1000
            ? `$${Math.round(arr / 1000)}K`
            : `$${arr}`,
      },
    ];
  }
  if (type === "opportunity") {
    const total = entities.length;
    const inPlay = entities.filter(
      (e) => e.stage !== "won" && e.stage !== "lost_deal"
    ).length;
    const totalValue = entities.reduce(
      (sum, e) => sum + ((e.fields?.value as number) ?? 0),
      0
    );
    return [
      { label: "Opportunities", value: total },
      { label: "In Play", value: inPlay },
      {
        label: "Pipeline Value",
        value:
          totalValue >= 1_000_000
            ? `$${(totalValue / 1_000_000).toFixed(1)}M`
            : `$${Math.round(totalValue / 1000)}K`,
        trend: "up",
      },
    ];
  }
  return [{ label: "Total", value: entities.length }];
}

// ─── Lifecycle actions per entity type / stage ───────────────────────────────

function buildLifecycleActions(entity: Entity): LifecycleAction[] {
  if (entity.type === "lead") {
    return [
      {
        label: "Mark Contacted",
        toStage: "contacted",
        disabled: entity.stage !== "new",
      },
      {
        label: "Qualify",
        toStage: "qualified",
        disabled: entity.stage === "qualified" || entity.stage === "converted",
      },
      {
        label: "Convert to Client",
        toStage: "converted",
        disabled: entity.stage === "converted",
        primary: true,
      },
    ];
  }
  if (entity.type === "account") {
    return [
      {
        label: "Mark Active",
        toStage: "active",
        disabled: entity.stage === "active",
      },
      {
        label: "Flag At Risk",
        toStage: "at-risk",
        disabled: entity.stage === "at-risk",
      },
      {
        label: "Mark Churned",
        toStage: "churned",
        disabled: entity.stage === "churned",
        primary: false,
      },
    ];
  }
  if (entity.type === "opportunity") {
    return [
      {
        label: "Move to Proposal",
        toStage: "proposal",
        disabled: entity.stage === "proposal" || entity.stage === "won",
      },
      {
        label: "Mark Won",
        toStage: "won",
        disabled: entity.stage === "won",
        primary: true,
      },
      {
        label: "Mark Lost",
        toStage: "lost_deal",
        disabled: entity.stage === "lost_deal",
      },
    ];
  }
  return [];
}

// ─── Collection titles / descriptions ────────────────────────────────────────

const COLLECTION_META: Record<
  EntityType,
  { title: string; description: string }
> = {
  lead: {
    title: "Leads",
    description: "Capture, qualify, and convert — your real pipeline",
  },
  account: {
    title: "Accounts",
    description: "Active customers, health scores, renewal signals",
  },
  contact: {
    title: "Contacts",
    description: "People across your accounts and pipeline",
  },
  opportunity: {
    title: "Opportunities",
    description: "Open deals, proposals, and pipeline value",
  },
  customer: {
    title: "Customers",
    description: "Contracted customers and lifecycle health",
  },
  "work-item": {
    title: "Work Items",
    description: "Tasks, issues, and work in progress",
  },
  deal: {
    title: "Deals",
    description: "Revenue opportunities and proposals",
  },
  campaign: {
    title: "Campaigns",
    description: "Marketing initiatives and engagement",
  },
  ticket: {
    title: "Tickets",
    description: "Support requests and service items",
  },
};

// ─── State ───────────────────────────────────────────────────────────────────

type View = "collection" | "detail";

interface WorkbenchState {
  activeLensId: string;
  activeEntityType: EntityType;
  view: View;
  selectedEntityId: string | null;
  search: string;
  // Collection data
  collectionEntities: Entity[];
  collectionState: CapabilityState;
  collectionLoading: boolean;
  // Detail data
  detailEntity: Entity | null;
  detailActivities: Activity[];
  detailIntelligence: Intelligence | null;
  detailProposals: Proposal[];
  detailState: CapabilityState;
  detailLoading: boolean;
  // Local pending sync count
  pendingSync: number;
}

type WorkbenchAction =
  | { type: "SET_LENS"; lensId: string; entityType: EntityType }
  | { type: "SET_SEARCH"; search: string }
  | { type: "SET_COLLECTION"; result: PlatformEntitiesResult }
  | { type: "SET_COLLECTION_LOADING"; loading: boolean }
  | { type: "SELECT_ENTITY"; id: string }
  | { type: "SET_DETAIL"; result: PlatformEntity360Result }
  | { type: "SET_DETAIL_LOADING"; loading: boolean }
  | { type: "BACK_TO_COLLECTION" }
  | { type: "APPLY_ENTITY_PATCH"; id: string; patch: Partial<Entity> }
  | { type: "PREPEND_ACTIVITY"; id: string; activity: Activity }
  | { type: "UPDATE_PROPOSAL"; proposalId: string; status: Proposal["status"] }
  | { type: "INC_PENDING_SYNC" };

function reducer(state: WorkbenchState, action: WorkbenchAction): WorkbenchState {
  switch (action.type) {
    case "SET_LENS":
      return {
        ...state,
        activeLensId: action.lensId,
        activeEntityType: action.entityType,
        view: "collection",
        selectedEntityId: null,
        collectionEntities: [],
        collectionLoading: true,
        collectionState: "context-assembling",
      };
    case "SET_SEARCH":
      return { ...state, search: action.search };
    case "SET_COLLECTION":
      return {
        ...state,
        collectionEntities: action.result.entities,
        collectionState: action.result.state,
        collectionLoading: false,
      };
    case "SET_COLLECTION_LOADING":
      return { ...state, collectionLoading: action.loading };
    case "SELECT_ENTITY":
      return {
        ...state,
        selectedEntityId: action.id,
        view: "detail",
        detailLoading: true,
        detailEntity: null,
        detailActivities: [],
        detailIntelligence: null,
        detailProposals: [],
        detailState: "context-assembling",
      };
    case "SET_DETAIL":
      return {
        ...state,
        detailEntity: action.result.entity,
        detailActivities: action.result.activities,
        detailIntelligence: action.result.intelligence,
        detailProposals: action.result.proposals,
        detailState: action.result.state,
        detailLoading: false,
      };
    case "SET_DETAIL_LOADING":
      return { ...state, detailLoading: action.loading };
    case "BACK_TO_COLLECTION":
      return { ...state, view: "collection", selectedEntityId: null };
    case "APPLY_ENTITY_PATCH": {
      const updated = state.collectionEntities.map((e) =>
        e.id === action.id ? { ...e, ...action.patch } : e
      );
      const detailEntity =
        state.detailEntity?.id === action.id
          ? { ...state.detailEntity, ...action.patch }
          : state.detailEntity;
      return { ...state, collectionEntities: updated, detailEntity };
    }
    case "PREPEND_ACTIVITY":
      return {
        ...state,
        detailActivities: [action.activity, ...state.detailActivities],
      };
    case "UPDATE_PROPOSAL":
      return {
        ...state,
        detailProposals: state.detailProposals.map((p) =>
          p.id === action.proposalId ? { ...p, status: action.status } : p
        ),
      };
    case "INC_PENDING_SYNC":
      return { ...state, pendingSync: state.pendingSync + 1 };
    default:
      return state;
  }
}

const initialState: WorkbenchState = {
  activeLensId: "revenue",
  activeEntityType: "lead",
  view: "collection",
  selectedEntityId: null,
  search: "",
  collectionEntities: [],
  collectionState: "context-assembling",
  collectionLoading: true,
  detailEntity: null,
  detailActivities: [],
  detailIntelligence: null,
  detailProposals: [],
  detailState: "context-assembling",
  detailLoading: false,
  pendingSync: 0,
};

// ─── WorkbenchApp ─────────────────────────────────────────────────────────────

export interface WorkbenchAppProps {
  userName?: string;
  role?: string;
  industry?: string;
  onLogout?: () => void;
}

export function WorkbenchApp({
  userName = "Nirmal",
  role = "Revenue Operations",
  industry = "SaaS · Sample workspace",
  onLogout,
}: WorkbenchAppProps) {
  const [state, dispatch] = useReducer(reducer, initialState);

  // ── Load collection whenever lens or entity type changes ──
  useEffect(() => {
    let cancelled = false;
    dispatch({ type: "SET_COLLECTION_LOADING", loading: true });
    platform
      .getEntities({ type: state.activeEntityType, search: "" })
      .then((result) => {
        if (!cancelled) dispatch({ type: "SET_COLLECTION", result });
      })
      .catch(() => {
        if (!cancelled)
          dispatch({
            type: "SET_COLLECTION",
            result: { entities: [], total: 0, state: "unavailable" },
          });
      });
    return () => {
      cancelled = true;
    };
  }, [state.activeLensId, state.activeEntityType]);

  // ── Load entity 360 when an entity is selected ──
  useEffect(() => {
    if (!state.selectedEntityId) return;
    let cancelled = false;
    platform
      .getEntity360(state.selectedEntityId, state.activeEntityType)
      .then((result) => {
        if (!cancelled) dispatch({ type: "SET_DETAIL", result });
      })
      .catch(() => {
        if (!cancelled)
          dispatch({
            type: "SET_DETAIL",
            result: {
              entity: {
                id: state.selectedEntityId!,
                type: state.activeEntityType,
                name: "Unknown",
                stage: "unknown",
                stageLabel: "Unknown",
                createdAt: "",
                updatedAt: "",
              },
              activities: [],
              intelligence: { state: "unavailable", confidence: 0, evidence: [], gaps: [] },
              proposals: [],
              state: "unavailable",
            },
          });
      });
    return () => {
      cancelled = true;
    };
  }, [state.selectedEntityId, state.activeEntityType]);

  // ── Handlers ──

  const handleLensChange = useCallback(
    (lensId: string, entityType: EntityType) => {
      dispatch({ type: "SET_LENS", lensId, entityType });
    },
    []
  );

  const handleSearchChange = useCallback((search: string) => {
    dispatch({ type: "SET_SEARCH", search });
  }, []);

  const handleEntitySelect = useCallback((id: string) => {
    dispatch({ type: "SELECT_ENTITY", id });
  }, []);

  const handleBack = useCallback(() => {
    dispatch({ type: "BACK_TO_COLLECTION" });
  }, []);

  const handleStageChange = useCallback(
    async (toStage: string) => {
      if (!state.selectedEntityId || !state.detailEntity) return;
      // Optimistic update
      const stageLabels: Record<string, string> = {
        new: "New",
        contacted: "Contacted",
        qualified: "Qualified",
        converted: "Converted",
        lost: "Unqualified",
        active: "Active",
        "at-risk": "At Risk",
        onboarding: "Onboarding",
        churned: "Churned",
        proposal: "Proposal",
        discovery: "Discovery",
        negotiation: "Negotiation",
        won: "Won",
        lost_deal: "Lost",
      };
      dispatch({
        type: "APPLY_ENTITY_PATCH",
        id: state.selectedEntityId,
        patch: { stage: toStage, stageLabel: stageLabels[toStage] ?? toStage },
      });
      dispatch({ type: "INC_PENDING_SYNC" });
      await platform.updateEntityStage(
        state.selectedEntityId,
        state.activeEntityType,
        toStage
      );
    },
    [state.selectedEntityId, state.detailEntity, state.activeEntityType]
  );

  const handleLogActivity = useCallback(
    async (summary: string) => {
      if (!state.selectedEntityId) return;
      const activity: Activity = {
        id: `act_local_${Date.now()}`,
        entityId: state.selectedEntityId,
        type: "note",
        summary,
        user: "You",
        timestamp: new Date().toISOString(),
        source: "you",
      };
      dispatch({
        type: "PREPEND_ACTIVITY",
        id: state.selectedEntityId,
        activity,
      });
      dispatch({ type: "INC_PENDING_SYNC" });
      await platform.logActivity(state.selectedEntityId, state.activeEntityType, summary);
    },
    [state.selectedEntityId, state.activeEntityType]
  );

  const handleApproveProposal = useCallback(
    async (proposalId: string) => {
      dispatch({ type: "UPDATE_PROPOSAL", proposalId, status: "executing" });
      await platform.approveProposal(proposalId);
      // Poll for completion after 3s (mock sets it after 3s)
      setTimeout(() => {
        dispatch({ type: "UPDATE_PROPOSAL", proposalId, status: "complete" });
      }, 3200);
    },
    []
  );

  const handleRejectProposal = useCallback(async (proposalId: string) => {
    dispatch({ type: "UPDATE_PROPOSAL", proposalId, status: "rejected" });
    await platform.rejectProposal(proposalId);
  }, []);

  // ── Derived data ──

  const metrics = useMemo(
    () => buildMetrics(state.collectionEntities, state.activeEntityType),
    [state.collectionEntities, state.activeEntityType]
  );

  const stageFilters = useMemo(
    () => ENTITY_STAGE_FILTERS[state.activeEntityType] ?? [{ id: "all", label: "All" }],
    [state.activeEntityType]
  );

  const lifecycleActions = useMemo(
    () => (state.detailEntity ? buildLifecycleActions(state.detailEntity) : []),
    [state.detailEntity]
  );

  const collectionMeta =
    COLLECTION_META[state.activeEntityType] ?? { title: "Entities", description: "" };

  // ── Render ──

  return (
    <WorkbenchShell
      activeLensId={state.activeLensId}
      onLensChange={handleLensChange}
      search={state.search}
      onSearchChange={handleSearchChange}
      userName={userName}
      role={role}
      industry={industry}
      onLogout={onLogout}
    >
      {state.view === "collection" && (
        <EntityCollection
          entityType={state.activeEntityType}
          title={collectionMeta.title}
          description={collectionMeta.description}
          entities={state.collectionEntities}
          isLoading={state.collectionLoading}
          capabilityState={state.collectionState}
          search={state.search}
          stageFilters={stageFilters}
          metrics={metrics}
          pendingSync={state.pendingSync}
          onEntitySelect={handleEntitySelect}
          onAddEntity={() => {/* Add entity flow TBD */}}
        />
      )}

      {state.view === "detail" && (
        <DetailView
          entity={state.detailEntity}
          activities={state.detailActivities}
          intelligence={state.detailIntelligence}
          proposals={state.detailProposals}
          detailState={state.detailState}
          isLoading={state.detailLoading}
          pendingSync={state.pendingSync}
          lifecycleActions={lifecycleActions}
          collectionTitle={collectionMeta.title}
          onBack={handleBack}
          onStageChange={handleStageChange}
          onLogActivity={handleLogActivity}
          onApproveProposal={handleApproveProposal}
          onRejectProposal={handleRejectProposal}
        />
      )}
    </WorkbenchShell>
  );
}

// ─── Detail view ─────────────────────────────────────────────────────────────
// Separated to keep WorkbenchApp render readable.

interface DetailViewProps {
  entity: Entity | null;
  activities: Activity[];
  intelligence: Intelligence | null;
  proposals: Proposal[];
  detailState: CapabilityState;
  isLoading: boolean;
  pendingSync: number;
  lifecycleActions: LifecycleAction[];
  collectionTitle: string;
  onBack: () => void;
  onStageChange: (toStage: string) => void;
  onLogActivity: (summary: string) => void;
  onApproveProposal: (id: string) => void;
  onRejectProposal: (id: string) => void;
}

function DetailView({
  entity,
  activities,
  intelligence,
  proposals,
  detailState,
  isLoading,
  pendingSync,
  lifecycleActions,
  collectionTitle,
  onBack,
  onStageChange,
  onLogActivity,
  onApproveProposal,
  onRejectProposal,
}: DetailViewProps) {
  if (isLoading || !entity) {
    return (
      <div className="p-6 space-y-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          ← Back to {collectionTitle}
        </button>
        <div className="animate-pulse space-y-4">
          <div className="h-14 w-14 rounded-full bg-muted" />
          <div className="h-6 w-64 rounded bg-muted" />
          <div className="h-4 w-40 rounded bg-muted" />
          <div className="h-32 rounded-xl bg-muted" />
          <div className="h-48 rounded-xl bg-muted" />
        </div>
      </div>
    );
  }

  const fallbackIntelligence: Intelligence = intelligence ?? {
    state: detailState === "context-assembling" ? "context-assembling" : "unavailable",
    confidence: 0,
    evidence: [],
    gaps: [],
  };

  return (
    <div className="p-6 space-y-5 max-w-3xl">
      {/* 1. Header */}
      <EntityHeader
        entity={entity}
        pendingSync={pendingSync}
        onBack={onBack}
        backLabel={`Back to ${collectionTitle}`}
      />

      {/* 2. State (score + lifecycle actions) */}
      <EntityState
        entity={entity}
        actions={lifecycleActions}
        onAction={onStageChange}
      />

      {/* 3. Operational Activity */}
      <EntityActivity activities={activities} onLog={onLogActivity} />

      {/* 4. Contextual Intelligence */}
      <EntityIntelligence intelligence={fallbackIntelligence} />

      {/* 5. Governed Actions (only rendered when proposals exist) */}
      <EntityActions
        proposals={proposals}
        onApprove={onApproveProposal}
        onReject={onRejectProposal}
      />

      {/* Twin verbs — always last, always present */}
      <TwinVerbs entity={entity} />
    </div>
  );
}
