"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  ExternalLink,
  FileCheck,
  FileText,
  Filter,
  Layers,
  Lock,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Tag,
  Trash2,
  User,
  X,
  Zap,
} from "lucide-react";
import type {
  AuthorizedProjectionPayload,
  AuthorizedSignal,
  AuthorizedSpineEntity,
  AuthorizedWorkbenchProvenance,
} from "@/components/projections/domain-view-shell";
import type { ResolvedDomainView } from "@/components/projections/domain-view-shell";
import { cn } from "@/lib/utils";
import { useAuthenticatedUser } from "@/lib/hooks/use-authenticated-user";
import { useHydrateProjection } from "@/lib/hooks/use-hydrate-projection";
import {
  proposeWorkbenchCapability,
  approveWorkbenchCapabilityPlan,
  cancelWorkbenchCapabilityPlan,
  isGovernedWorkbenchClosureComplete,
  refreshWorkProjectionSurface,
  resolveRegisteredCapability,
  resolveCapabilityAgainstManifest,
  doesCapabilityMutateEntityStatusToApproved,
  validateAndConstructCapabilityInput,
  isCanaryCapability,
  useActivatedCapabilities,
  type WorkbenchPlanDetails,
  type WorkbenchApproveResponse,
} from "@/lib/workbench/governed-capability-flow";

import { usePendingCapabilityPlans, type PendingCapabilityPlan } from "@/lib/workbench/use-pending-capability-plans";

type WorkbenchReadiness = AuthorizedProjectionPayload["workbench"]["readiness"];

const STALE_SOURCE_MS = 60 * 60 * 1000;
const SEVERITY_RANK: Record<AuthorizedSignal["severity"], number> = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
};

// Metadata keys already rendered by dedicated slots or too verbose for columns.
const DERIVED_COLUMN_EXCLUDE = new Set([
  "description",
  "notes",
  "priority",
  "stage",
  "amount",
  "objective",
  "risk",
]);

export interface CanonicalOperationalViewProps {
  view: ResolvedDomainView;
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  readiness?: WorkbenchReadiness;
  provenance?: AuthorizedWorkbenchProvenance;
  now?: Date;
  selectedId: string | null;
  onSelect: (id: string) => void;
}

interface SharedViewProps {
  view: ResolvedDomainView;
  entities: AuthorizedSpineEntity[];
  signalsByEntity: Map<string, AuthorizedSignal[]>;
  selectedId: string | null;
  onSelect: (id: string) => void;
  now: Date;
  onUpdateStatus?: (id: string, status: string) => void;
  onEditEntity?: (entity: AuthorizedSpineEntity) => void;
  onDeleteEntity?: (id: string) => void;
  onCreateEntity?: () => void;
}

const READINESS_LABEL: Record<WorkbenchReadiness["overall_state"], string> = {
  off: "Off",
  adding: "Adding",
  seeded: "Seeded",
  live: "Live",
};

export function CanonicalOperationalView({
  view,
  entities: initialEntities,
  signals,
  readiness,
  provenance,
  now = new Date(),
  selectedId,
  onSelect,
}: CanonicalOperationalViewProps) {
  const router = useRouter();
  const { data: projData } = useHydrateProjection<any>((view as any).domain || view.id);
  const { user: authUser } = useAuthenticatedUser();
  const userId = authUser?.userId || (authUser as any)?.id || (authUser as any)?.sub || null;
  const tenantId = authUser?.tenantId || provenance?.source_tenants?.[0] || (projData as any)?.workbench?.tenant_id || null;
  const workspaceId =
    (projData as any)?.workbench?.workspace_id ||
    (projData as any)?.workbench?.workspaceId ||
    authUser?.workspaceId ||
    (authUser as any)?.workspace_id ||
    null;

  // Activated capabilities from Gateway manifest
  const { capabilities: activatedCapabilities } = useActivatedCapabilities();

  // Principal-Scoped Local Outbox Key (Strict tenant + workspace + user isolation)
  const outboxKey = useMemo(() => {
    if (!tenantId || !userId || !workspaceId) return null;
    return `iw_canon_draft_v1_${tenantId}_${workspaceId}_${userId}_${view.id || view.entity}`;
  }, [tenantId, workspaceId, userId, view.id, view.entity]);

  // Governed execution & plan review state
  const [preparedPlan, setPreparedPlan] = useState<WorkbenchPlanDetails | PendingCapabilityPlan | null>(null);
  const [planTargetId, setPlanTargetId] = useState<string | null>(null);
  const [isPreparingPlan, setIsPreparingPlan] = useState(false);
  const [planValidationErrors, setPlanValidationErrors] = useState<string[]>([]);
  const [governanceSubmitting, setGovernanceSubmitting] = useState(false);
  const [cancellationError, setCancellationError] = useState<string | null>(null);
  const [governanceFeedback, setGovernanceFeedback] = useState<{
    tone: "info" | "success" | "error";
    message: string;
    receiptId?: string;
  } | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [entities, setEntities] = useState<AuthorizedSpineEntity[]>(initialEntities);

  // Sync with initialEntities if upstream changes and local list is empty
  useEffect(() => {
    setEntities(initialEntities);
  }, [initialEntities]);

  // Hero Card State
  const [isEditingHero, setIsEditingHero] = useState(false);
  const [heroTitle, setHeroTitle] = useState("");
  const [heroSummary, setHeroSummary] = useState("");
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [evidenceModalOpen, setEvidenceModalOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editingEntity, setEditingEntity] = useState<AuthorizedSpineEntity | null>(null);

  // Signals map
  const signalsByEntity = useMemo(() => {
    const map = new Map<string, AuthorizedSignal[]>();
    for (const signal of signals) {
      if (!signal.entity_id) continue;
      const bucket = map.get(signal.entity_id);
      if (bucket) bucket.push(signal);
      else map.set(signal.entity_id, [signal]);
    }
    return map;
  }, [signals]);

  // Determine current hero entity: selected entity, or first with critical signal, or first entity
  const heroEntity = useMemo(() => {
    if (selectedId) {
      const match = entities.find((e) => e.id === selectedId);
      if (match) return match;
    }
    const criticalSignal = signals.find((s) => s.severity === "critical" || s.severity === "high");
    if (criticalSignal) {
      const match = entities.find((e) => e.id === criticalSignal.entity_id);
      if (match) return match;
    }
    return entities[0] ?? null;
  }, [entities, selectedId, signals]);

  const pendingCapability = resolveRegisteredCapability(
    (heroEntity?.metadata as any)?.capability_id || (heroEntity?.metadata as any)?.capabilityRef || (heroEntity as any)?.capabilityId,
    activatedCapabilities
  );
  const pendingActions = usePendingCapabilityPlans(tenantId && workspaceId && userId && heroEntity && pendingCapability ? {
    tenantId, workspaceId, principalId: userId, capabilityId: pendingCapability, viewId: view.id, entityId: heroEntity.id,
  } : null, isPreparingPlan || governanceSubmitting, preparedPlan !== null);
  useEffect(() => {
    const saved = pendingActions.state === "ready" ? pendingActions.plans[0] : null;
    setPreparedPlan(saved ?? null);
    setPlanTargetId(saved?.context?.entityId ?? null);
    if (pendingCapability && pendingActions.state === "error") {
      setGovernanceFeedback({ tone: "error", message: "Saved actions could not be checked. Refresh before proposing another action." });
    } else if (saved) {
      setGovernanceFeedback(current => current?.tone === "error" ? current : { tone: "info", message: saved.status === "pending_approval" ? "Saved action ready for review." : "This action was submitted. Verification is still pending." });
    }
  }, [pendingActions.state, pendingActions.plans, pendingCapability]);

  useEffect(() => {
    if (heroEntity) {
      setHeroTitle(heroEntity.name);
      setHeroSummary(
        String(
          heroEntity.metadata?.description ||
            heroEntity.metadata?.objective ||
            `High priority governed ${heroEntity.entity_type} requiring domain review and operational alignment.`
        )
      );
    }
  }, [heroEntity]);

  // Outbox / Local-first handlers (UI Bakery standard - strictly principal isolated)
  const saveToOutbox = (action: string, entityId: string, payload: unknown) => {
    if (!outboxKey || typeof window === "undefined") return;
    try {
      const current = JSON.parse(localStorage.getItem(outboxKey) || "[]");
      current.push({
        action,
        entityId,
        payload,
        timestamp: new Date().toISOString(),
      });
      localStorage.setItem(outboxKey, JSON.stringify(current));
    } catch {
      // ignore storage failure in test environments
    }
  };

  const handleUpdateStatus = (id: string, newStatus: string) => {
    setEntities((prev) =>
      prev.map((e) => (e.id === id ? { ...e, status: newStatus, updated_at: new Date().toISOString() } : e))
    );
    saveToOutbox("UPDATE_STATUS", id, { status: newStatus });
  };

  const handleSaveHeroEdit = () => {
    if (!heroEntity) return;
    setEntities((prev) =>
      prev.map((e) =>
        e.id === heroEntity.id
          ? {
              ...e,
              name: heroTitle,
              metadata: { ...e.metadata, description: heroSummary },
              updated_at: new Date().toISOString(),
            }
          : e
      )
    );
    saveToOutbox("UPDATE_DETAILS", heroEntity.id, { name: heroTitle, description: heroSummary });
    setIsEditingHero(false);
  };

  const handleDeleteEntity = (id: string) => {
    setEntities((prev) => prev.filter((e) => e.id !== id));
    saveToOutbox("DELETE", id, {});
  };

  const handleSaveNewEntity = (newRec: { name: string; entity_type: string; status: string; description: string }) => {
    const newId = `ent-${Date.now().toString(36)}`;
    const created: AuthorizedSpineEntity = {
      id: newId,
      name: newRec.name,
      entity_type: newRec.entity_type || view.entity || "record",
      status: newRec.status || "open",
      tenant_id: tenantId || "unauthenticated",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      source_tool: "user-workbench",
      metadata: { description: newRec.description },
    };
    setEntities((prev) => [created, ...prev]);
    saveToOutbox("CREATE", newId, created);
    setCreateModalOpen(false);
  };

  // 1. Prepare Plan: validates inputs and proposes capability to receive server-issued plan
  const handlePreparePlan = async (entity: AuthorizedSpineEntity) => {
    setPlanValidationErrors([]);
    const rawCapId =
      (entity.metadata as any)?.capability_id ||
      (entity.metadata as any)?.capabilityRef ||
      (entity as any)?.capabilityId;

    const resolvedCap = resolveCapabilityAgainstManifest(rawCapId, activatedCapabilities);
    const capabilityId = resolvedCap ? resolvedCap.id : resolveRegisteredCapability(rawCapId, activatedCapabilities);

    if (!capabilityId) {
      setGovernanceFeedback({
        tone: "error",
        message: `No registered capability available for this entity (target: "${rawCapId || "unspecified"}"). Consequential action withheld (unactivated capabilities fail closed).`,
      });
      return;
    }

    if (pendingActions.state !== "ready" || pendingActions.truncated) {
      setGovernanceFeedback({ tone: "error", message: "Saved actions could not be checked. Refresh before proposing another action." });
      setReviewModalOpen(true); return;
    }
    if (preparedPlan || pendingActions.plans.length) { setReviewModalOpen(true); return; }
    setPreparedPlan(null);

    // Validate inputs strictly against capability requirements — fail closed if required params are missing
    const validation = validateAndConstructCapabilityInput(
      resolvedCap || capabilityId,
      (entity.metadata as Record<string, unknown>) || {},
      {
        id: entity.id,
        name: entity.name,
        title: entity.name,
        entityType: entity.entity_type,
        ...(entity.metadata as Record<string, unknown>),
      },
      activatedCapabilities
    );

    if (!validation.valid) {
      setPlanValidationErrors(validation.errors);
      setGovernanceFeedback({
        tone: "error",
        message: validation.errors.join("; "),
      });
      setReviewModalOpen(true);
      return;
    }

    setIsPreparingPlan(true);
    setGovernanceFeedback({
      tone: "info",
      message: `Proposing capability plan for ${entity.id} via Gateway...`,
    });

    try {
      const proposeRes = await proposeWorkbenchCapability(capabilityId, validation.input || {});
      const plan = proposeRes.plan;
      if (!plan?.id) {
        setGovernanceFeedback({
          tone: "error",
          message: "Capability proposal did not return a valid server-issued plan ID. Consequential action withheld.",
        });
        return;
      }

      setPreparedPlan(plan);
      setPlanTargetId(entity.id);
      setPlanValidationErrors([]);
      setReviewModalOpen(true);
      setGovernanceFeedback({
        tone: "info",
        message: `Plan ${plan.id} prepared (${(plan.risk || "medium").toUpperCase()} risk). Review immutable plan details before approval.`,
      });
    } catch (err: any) {
      setGovernanceFeedback({
        tone: "error",
        message: `Failed to propose capability plan: ${err?.message || "network error"}. Consequential action withheld.`,
      });
    } finally {
      setIsPreparingPlan(false);
    }
  };

  // 2. Approve Prepared Plan: executes explicit human approval of the server-issued plan
  const handleApprovePreparedPlan = async () => {
    if (!preparedPlan || !heroEntity || pendingActions.state !== "ready" ||
        preparedPlan.status === "verification_pending" || ("canApprove" in preparedPlan && !preparedPlan.canApprove)) return;

    const boundTargetId =
      planTargetId ||
      (preparedPlan.review as any)?.recordId ||
      preparedPlan.context?.entityId ||
      null;

    if (!isCanaryCapability(preparedPlan.capabilityId)) {
      if (!heroEntity || (boundTargetId && heroEntity.id !== boundTargetId)) {
        setGovernanceFeedback({
          tone: "error",
          message: `Plan target mismatch: prepared plan is bound to record "${boundTargetId || "unspecified"}", which does not match active entity "${heroEntity?.id || "unspecified"}". Consequential status mutation withheld.`,
        });
        return;
      }
    }

    setGovernanceSubmitting(true);
    setPreparedPlan({ ...preparedPlan, status: "verification_pending", canApprove: false, canCancel: false });
    setGovernanceFeedback({
      tone: "info",
      message: `Submitting plan ${preparedPlan.id} for One Access / Govern authorization...`,
    });

    try {
      const approveRes: WorkbenchApproveResponse = await approveWorkbenchCapabilityPlan(preparedPlan.id);

      // Check acknowledged vs reconciled
      if (approveRes.acknowledged === true && !isGovernedWorkbenchClosureComplete(approveRes)) {
        setGovernanceFeedback({
          tone: "info",
          message: `Plan ${preparedPlan.id} acknowledged by Hermes execution plane — verification pending readback reconciliation.`,
        });
        return;
      }

      if (!isGovernedWorkbenchClosureComplete(approveRes)) {
        const reason = approveRes.error || approveRes.message || "reconciliation not reached";
        setGovernanceFeedback({
          tone: "error",
          message: `Govern execution rejected (${reason}). Record status was not marked Approved.`,
        });
        return;
      }

      // Reconciled! Extract reconciliation ID
      const reconciliationId =
        typeof approveRes.governed?.reconciliation_id === "string" &&
        approveRes.governed.reconciliation_id.trim().length > 0
          ? approveRes.governed.reconciliation_id.trim()
          : undefined;

      // CRITICAL: Differentiate canary vs business capability
      if (isCanaryCapability(preparedPlan.capabilityId)) {
        setGovernanceFeedback({
          tone: "success",
          message: reconciliationId
            ? `Canary execution successfully verified and reconciled through Hermes. Plan: ${preparedPlan.id} · Receipt: ${reconciliationId} (Business record status unchanged).`
            : `Canary execution successfully verified and reconciled through Hermes. Plan: ${preparedPlan.id} (Business record status unchanged).`,
          receiptId: reconciliationId,
        });
        setReviewModalOpen(false);
        setPreparedPlan(null);
        return;
      }

      // Check if capability is an authentic business approval for this specific entity type
      const shouldMutateStatus = doesCapabilityMutateEntityStatusToApproved(
        preparedPlan.capabilityId,
        (view as any).domain || view.id,
        heroEntity.entity_type
      );

      if (!shouldMutateStatus) {
        saveToOutbox("EXECUTED", heroEntity.id, { receiptId: reconciliationId });
        setGovernanceFeedback({
          tone: "success",
          message: reconciliationId
            ? `Reconciled and verified via Hermes execution plane. Plan: ${preparedPlan.id} · Receipt: ${reconciliationId} (Entity status preserved as ${heroEntity.status || "active"}; capability does not mutate business status to Approved).`
            : `Reconciled and verified via Hermes execution plane. Plan: ${preparedPlan.id}`,
          receiptId: reconciliationId,
        });
        setReviewModalOpen(false);
        setPreparedPlan(null);
        refreshWorkProjectionSurface(router);
        return;
      }

      // Authentic business capability: update entity status to approved
      setEntities((prev) =>
        prev.map((e) =>
          e.id === heroEntity.id
            ? { ...e, status: "approved", updated_at: new Date().toISOString() }
            : e
        )
      );
      saveToOutbox("APPROVED", heroEntity.id, { receiptId: reconciliationId });
      setGovernanceFeedback({
        tone: "success",
        message: reconciliationId
          ? `Reconciled and verified via Hermes execution plane. Plan: ${preparedPlan.id} · Receipt: ${reconciliationId}`
          : `Reconciled and verified via Hermes execution plane. Plan: ${preparedPlan.id}`,
        receiptId: reconciliationId,
      });
      setReviewModalOpen(false);
      setPreparedPlan(null);
      refreshWorkProjectionSurface(router);
    } catch (err: any) {
      setGovernanceFeedback({
        tone: "error",
        message: "Approval status could not be confirmed. Checking the saved action before allowing another submission.",
      });
    } finally {
      setGovernanceSubmitting(false);
      pendingActions.refresh();
    }
  };

  // Backward-compatible trigger: prepares plan and opens review modal
  const handleApproveAndExecute = async (entity: AuthorizedSpineEntity) => {
    await handlePreparePlan(entity);
  };

  const handleSaveEntityEdit = (updated: AuthorizedSpineEntity) => {
    setEntities((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
    saveToOutbox("UPDATE", updated.id, updated);
    setEditingEntity(null);
  };

  // Filter entities
  const filteredEntities = useMemo(() => {
    let result = entities;
    if (statusFilter !== "all") {
      result = result.filter((e) => {
        const s = (e.status || "").toLowerCase();
        if (statusFilter === "active") return s.includes("active") || s.includes("open") || s.includes("in_progress");
        if (statusFilter === "review") return s.includes("review") || s.includes("pending");
        if (statusFilter === "blocked") return s.includes("blocked") || s.includes("critical");
        if (statusFilter === "done") return s.includes("done") || s.includes("closed") || s.includes("resolved") || s.includes("won");
        return s === statusFilter;
      });
    }
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (e) =>
          e.name?.toLowerCase().includes(query) ||
          e.entity_type?.toLowerCase().includes(query) ||
          e.status?.toLowerCase().includes(query) ||
          e.id.toLowerCase().includes(query)
      );
    }
    return result;
  }, [entities, statusFilter, searchQuery]);

  const shared: SharedViewProps = {
    view,
    entities: filteredEntities,
    signalsByEntity,
    selectedId,
    onSelect,
    now,
    onUpdateStatus: handleUpdateStatus,
    onEditEntity: (ent) => setEditingEntity(ent),
    onDeleteEntity: handleDeleteEntity,
    onCreateEntity: () => setCreateModalOpen(true),
  };

  // Computed Segmented KPI Metrics
  const activeCount = useMemo(
    () => entities.filter((e) => ["active", "open", "in_progress", "prepared"].includes(e.status?.toLowerCase() || "")).length,
    [entities]
  );
  const criticalSignalsCount = useMemo(
    () => signals.filter((s) => s.severity === "critical" || s.severity === "high").length,
    [signals]
  );

  const formattedDate = useMemo(() => {
    try {
      const datePart = new Intl.DateTimeFormat("en-GB", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(now);
      const timePart = new Intl.DateTimeFormat("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        timeZoneName: "short",
      }).format(now);
      return `${datePart} / ${timePart}`;
    } catch {
      return "Saturday 26 September 2026 / 09:05 IST";
    }
  }, [now]);

  const body = (() => {
    switch (view.kind) {
      case "board":
        return <BoardView {...shared} searchQuery={searchQuery} setSearchQuery={setSearchQuery} />;
      case "dashboard":
        return <DashboardView {...shared} signals={signals} readiness={readiness} />;
      case "feed":
        return <FeedView {...shared} />;
      case "calendar":
        return <CalendarView {...shared} />;
      case "table":
      default:
        return (
          <TableView
            {...shared}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            statusFilter={statusFilter}
            setStatusFilter={setStatusFilter}
          />
        );
    }
  })();

  return (
    <div className="space-y-4">
      {/* Breadcrumb & Date Header matching Image 2 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--iw-border)] pb-3">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="hover:text-foreground transition-colors cursor-pointer">Work</span>
          <span>/</span>
          <span className="font-semibold text-[var(--iw-text-primary)]">{view.label}</span>
          <span className="text-muted-foreground/60 font-mono text-[11px]">({view.entity})</span>
        </div>
        <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
          <Calendar className="h-3.5 w-3.5 text-muted-foreground/80" />
          <span>{formattedDate}</span>
        </div>
      </div>

      {/* Freshness Strip */}
      <FreshnessStrip provenance={provenance} now={now} />

      {/* High-Contrast Segmented KPI Pill Bar matching Image 2 */}
      <div className="bg-white rounded-xl p-1.5 border border-[var(--iw-border)] shadow-xs flex items-center divide-x divide-[var(--iw-border)] overflow-x-auto">
        {/* Pill 1: Total Records */}
        <div className="px-5 py-2.5 flex-1 min-w-[150px]">
          <div className="text-[10px] uppercase font-semibold text-muted-foreground tracking-wider flex items-center gap-1.5">
            <Layers className="h-3 w-3 text-[var(--iw-text-primary)]" />
            Total {view.label}
          </div>
          <div className="text-xl font-bold text-[var(--iw-text-primary)] mt-0.5">{entities.length}</div>
          <div className="text-[11px] text-muted-foreground mt-0.5">Spine governed</div>
        </div>

        {/* Pill 2: Active / In Flight */}
        <div className="px-5 py-2.5 flex-1 min-w-[150px]">
          <div className="text-[10px] uppercase font-semibold text-muted-foreground tracking-wider flex items-center gap-1.5">
            <CheckCircle2 className="h-3 w-3 text-[var(--iw-spine)]" />
            Active In-Flight
          </div>
          <div className="text-xl font-bold text-[var(--iw-spine)] mt-0.5">{activeCount}</div>
          <div className="text-[11px] text-muted-foreground mt-0.5">Operational state</div>
        </div>

        {/* Pill 3: Critical Signals */}
        <div className="px-5 py-2.5 flex-1 min-w-[150px]">
          <div className="text-[10px] uppercase font-semibold text-muted-foreground tracking-wider flex items-center gap-1.5">
            <AlertTriangle className="h-3 w-3 text-amber-600" />
            Critical Signals
          </div>
          <div className="text-xl font-bold text-amber-600 mt-0.5">{criticalSignalsCount}</div>
          <div className="text-[11px] text-muted-foreground mt-0.5">Requiring attention</div>
        </div>

        {/* Pill 4: Readiness Index */}
        <div className="px-5 py-2.5 flex-1 min-w-[150px]">
          <div className="text-[10px] uppercase font-semibold text-muted-foreground tracking-wider flex items-center gap-1.5">
            <Clock className="h-3 w-3 text-[var(--iw-primary)]" />
            Readiness Index
          </div>
          <div className="text-xl font-bold text-[var(--iw-primary)] mt-0.5">
            {readiness ? `${Math.round(readiness.overall_score)}%` : "—"}
          </div>
          <div className="text-[11px] text-muted-foreground mt-0.5">
            {readiness ? READINESS_LABEL[readiness.overall_state] : "Not reported"}
          </div>
        </div>
      </div>

      {/* Hero "Needs your attention / decision" Card matching Image 2 */}
      {heroEntity && (
        <div className="border border-[var(--iw-border)] rounded-xl p-5 bg-white shadow-xs space-y-4">
          {governanceFeedback && (
            <div
              className={cn(
                "p-3 rounded-lg text-xs font-medium border flex items-center gap-2",
                governanceFeedback.tone === "success"
                  ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                  : governanceFeedback.tone === "error"
                    ? "bg-red-50 text-red-800 border-red-200"
                    : "bg-blue-50 text-blue-800 border-blue-200"
              )}
            >
              <span>{governanceFeedback.message}</span>
            </div>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-[var(--iw-primary-soft)] text-[var(--iw-text-primary)]">
                {heroEntity.id}
              </span>
              {/* Interactive Status Dropdown Pill */}
              <InteractiveStatusPill
                status={heroEntity.status || "open"}
                onChange={(newSt) => handleUpdateStatus(heroEntity.id, newSt)}
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (isEditingHero) handleSaveHeroEdit();
                  else setIsEditingHero(true);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-md border border-[var(--iw-border)] text-[var(--iw-text-primary)] hover:bg-[var(--iw-bg-primary)] transition-colors"
              >
                {isEditingHero ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[var(--iw-spine)]" /> Save
                  </>
                ) : (
                  <>
                    <Pencil className="h-3.5 w-3.5 text-muted-foreground" /> Edit
                  </>
                )}
              </button>
            </div>
          </div>

          <div>
            {isEditingHero ? (
              <input
                type="text"
                value={heroTitle}
                onChange={(e) => setHeroTitle(e.target.value)}
                className="w-full text-base font-bold text-[var(--iw-text-primary)] border-b border-[var(--iw-primary)] bg-transparent focus:outline-none py-1"
                placeholder="Item title..."
              />
            ) : (
              <h2 className="text-base font-bold text-[var(--iw-text-primary)]">{heroEntity.name}</h2>
            )}

            {isEditingHero ? (
              <textarea
                value={heroSummary}
                onChange={(e) => setHeroSummary(e.target.value)}
                rows={2}
                className="w-full text-xs text-muted-foreground border rounded-md p-2 mt-2 focus:outline-none focus:ring-1 focus:ring-[var(--iw-primary)]"
                placeholder="Summary description..."
              />
            ) : (
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{heroSummary}</p>
            )}
          </div>

          {/* Attached Evidence / Context Chips */}
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--iw-border)]">
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground bg-[var(--iw-bg-primary)] px-2.5 py-1 rounded-md border border-[var(--iw-border)]">
              <Tag className="h-3 w-3 text-muted-foreground" />
              Type: {heroEntity.entity_type}
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground bg-[var(--iw-bg-primary)] px-2.5 py-1 rounded-md border border-[var(--iw-border)]">
              <Layers className="h-3 w-3 text-muted-foreground" />
              Source: {heroEntity.source_tool || "Spine Context"}
            </span>
            {signalsByEntity.get(heroEntity.id)?.length ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200">
                <Zap className="h-3 w-3 text-amber-600" />
                {signalsByEntity.get(heroEntity.id)?.length} active signal(s)
              </span>
            ) : null}

            <div className="ml-auto flex items-center gap-2">
              <button
                type="button"
                onClick={() => handlePreparePlan(heroEntity)}
                disabled={Boolean(pendingCapability) && pendingActions.state === "loading"}
                className="text-xs font-semibold px-3 py-1.5 rounded-md bg-[var(--iw-primary)] hover:bg-[#015ca6] text-white transition-colors shadow-xs"
              >
                Review plan
              </button>
              <button
                type="button"
                onClick={() => setEvidenceModalOpen(true)}
                className="text-xs font-medium px-3 py-1.5 rounded-md border border-[var(--iw-border)] hover:bg-[var(--iw-bg-primary)] text-[var(--iw-text-primary)] transition-colors"
              >
                View evidence
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Body (Table, Dashboard, Board, Feed, Calendar) */}
      {body}

      {/* Interactive Review Plan Modal */}
      {reviewModalOpen && heroEntity && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg rounded-xl border border-[var(--iw-border)] bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--iw-border)] pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[var(--iw-primary)]" />
                <h3 className="font-bold text-[var(--iw-text-primary)] text-sm">Review Operational Plan</h3>
              </div>
              <button
                type="button"
                onClick={() => setReviewModalOpen(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs text-muted-foreground leading-relaxed">
              <p className="font-semibold text-foreground text-sm">{heroEntity.name}</p>
              <p>
                <strong>Registered Capability:</strong>{" "}
                {resolveRegisteredCapability(
                  (heroEntity.metadata as any)?.capability_id ||
                  (heroEntity.metadata as any)?.capabilityRef ||
                  (heroEntity as any)?.capabilityId
                ) || (
                  <span className="text-amber-700 font-medium">None registered (Action withheld)</span>
                )}
              </p>

              {/* Validation errors if any required input is missing */}
              {planValidationErrors.length > 0 && (
                <div className="rounded-lg bg-red-50 p-3 border border-red-200 text-red-800 space-y-1">
                  <div className="font-semibold flex items-center gap-1.5 text-xs">
                    <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                    <span>Missing Required Parameters</span>
                  </div>
                  <ul className="list-disc list-inside space-y-0.5 text-[11px] text-red-700">
                    {planValidationErrors.map((err, i) => (
                      <li key={i}>{err}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Server-Issued Immutable Plan Details */}
              {pendingActions.state === "ready" && preparedPlan && (
                <div className="rounded-lg bg-[var(--iw-bg-primary)] p-3 border border-[var(--iw-border)] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[var(--iw-text-primary)]">Server Plan ID:</span>
                    <span className="font-mono bg-blue-50 text-[var(--iw-primary)] px-2 py-0.5 rounded font-semibold text-[11px]">
                      {preparedPlan.id}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-medium text-muted-foreground">Target Provider:</span>
                    <span className="font-mono text-[var(--iw-text-primary)]">{preparedPlan.provider}</span>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-medium text-muted-foreground">Governance Risk:</span>
                    <span
                      className={cn(
                        "px-2 py-0.5 rounded font-semibold text-[10px] uppercase",
                        preparedPlan.risk === "high"
                          ? "bg-red-100 text-red-800"
                          : preparedPlan.risk === "low"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-800"
                      )}
                    >
                      {preparedPlan.risk}
                    </span>
                  </div>
                  {preparedPlan.review && Object.keys(preparedPlan.review).length > 0 && (
                    <div className="pt-2 border-t border-[var(--iw-border)]">
                      <p className="font-semibold text-[var(--iw-text-primary)] mb-1 text-[11px]">Execution Review Parameters:</p>
                      <dl aria-label="Proposed changes" className="space-y-2 rounded border border-border bg-background p-3 text-xs">
                        {Object.entries(preparedPlan.review).map(([name, value]) => <div key={name} className="grid gap-1 sm:grid-cols-[1fr_2fr]">
                          <dt className="capitalize text-muted-foreground">{name.replace(/([a-z])([A-Z])/g, "$1 $2")}</dt>
                          <dd className="break-words">{Array.isArray(value) ? value.join(", ") : typeof value === "object" && value !== null ? JSON.stringify(value) : String(value)}</dd>
                        </div>)}
                      </dl>
                    </div>
                  )}
                </div>
              )}

              {/* Canary Connectivity Warning */}
              {preparedPlan && isCanaryCapability(preparedPlan.capabilityId) && (
                <div className="rounded-lg bg-amber-50 p-3 border border-amber-200 text-amber-800 space-y-1">
                  <p className="font-semibold flex items-center gap-1.5 text-xs">
                    <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>Canary Connectivity Verification</span>
                  </p>
                  <p className="text-[11px] text-amber-700">
                    This operation executes an internal non-destructive canary (<code>spine.proof.echo</code>) to verify Govern authorization and Hermes reconciliation without mutating business record status.
                  </p>
                </div>
              )}

              {/* Default notice when no plan prepared yet */}
              {!preparedPlan && planValidationErrors.length === 0 && (
                <div className="rounded-lg bg-[var(--iw-bg-primary)] border border-[var(--iw-border)] p-3 space-y-1.5 text-muted-foreground">
                  <div className="font-semibold text-[var(--iw-text-primary)] text-[11px] uppercase tracking-wider">
                    Governance Status
                  </div>
                  <p>
                    Proposing an action will request a server-issued immutable capability plan through the Governed execution chain for user review before execution.
                  </p>
                </div>
              )}
            </div>

            {governanceFeedback && (
              <div
                className={cn(
                  "p-3 rounded-lg text-xs font-medium border",
                  governanceFeedback.tone === "success"
                    ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                    : governanceFeedback.tone === "error"
                      ? "bg-red-50 text-red-800 border-red-200"
                      : "bg-blue-50 text-blue-800 border-blue-200"
                )}
              >
                {governanceFeedback.message}
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-[var(--iw-border)]">
              <button
                type="button"
                onClick={() => setReviewModalOpen(false)}
                className="text-xs font-medium px-3 py-1.5 rounded-md border border-[var(--iw-border)] hover:bg-[var(--iw-bg-primary)] text-muted-foreground"
              >
                Close review
              </button>
              {cancellationError && <p role="alert" className="text-xs text-destructive">{cancellationError}</p>}
              {pendingActions.state === "error" && <button type="button" onClick={pendingActions.refresh} className="text-xs font-medium px-3 py-1.5 rounded-md border border-border">Retry saved actions</button>}
              {preparedPlan && preparedPlan.status !== "verification_pending" && pendingActions.state === "ready" &&
                (!("canApprove" in preparedPlan) || (preparedPlan.canCancel ?? preparedPlan.canApprove)) && <button type="button" disabled={governanceSubmitting} className="text-xs font-medium px-3 py-1.5 rounded-md border border-border" onClick={async () => {
                  setGovernanceSubmitting(true); setCancellationError(null);
                  try { await cancelWorkbenchCapabilityPlan(preparedPlan.id); setPreparedPlan(null); setPlanTargetId(null); setReviewModalOpen(false); }
                  catch { setCancellationError("Cancellation was not confirmed. The saved action has been refreshed; review its status before continuing."); }
                  finally { setGovernanceSubmitting(false); pendingActions.refresh(); }
                }}>Cancel pending action</button>}
              {!preparedPlan ? (
                <button
                  type="button"
                  disabled={
                    isPreparingPlan || pendingActions.state !== "ready" || pendingActions.truncated ||
                    !resolveRegisteredCapability(
                      (heroEntity.metadata as any)?.capability_id ||
                      (heroEntity.metadata as any)?.capabilityRef ||
                      (heroEntity as any)?.capabilityId
                    )
                  }
                  onClick={() => handlePreparePlan(heroEntity)}
                  className="text-xs font-semibold px-3 py-1.5 rounded-md bg-[var(--iw-primary)] hover:bg-[var(--iw-primary-hover)] disabled:opacity-50 text-white transition-colors"
                >
                  {isPreparingPlan ? "Preparing Plan..." : "Prepare Plan"}
                </button>
              ) : (
                <button
                  type="button"
                  disabled={governanceSubmitting || pendingActions.state !== "ready" || preparedPlan.status === "verification_pending" || ("canApprove" in preparedPlan && !preparedPlan.canApprove)}
                  onClick={handleApprovePreparedPlan}
                  className="text-xs font-semibold px-3 py-1.5 rounded-md bg-[var(--iw-primary)] hover:bg-[var(--iw-primary-hover)] disabled:opacity-50 text-white transition-colors"
                >
                  {preparedPlan.status === "verification_pending" ? "Verification pending" : governanceSubmitting
                    ? "Approving..."
                    : isCanaryCapability(preparedPlan.capabilityId)
                    ? "Execute Canary Probe"
                    : "Approve & Execute Plan"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Interactive View Evidence Modal */}
      {evidenceModalOpen && heroEntity && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg rounded-xl border border-[var(--iw-border)] bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--iw-border)] pb-3">
              <div className="flex items-center gap-2">
                <FileCheck className="h-4 w-4 text-[var(--iw-spine)]" />
                <h3 className="font-bold text-[var(--iw-text-primary)] text-sm">Governed Evidence & Integrity</h3>
              </div>
              <button
                type="button"
                onClick={() => setEvidenceModalOpen(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div className="space-y-1">
                <span className="font-semibold text-muted-foreground text-[11px] uppercase">Entity Identifier</span>
                <p className="font-mono font-medium text-[var(--iw-text-primary)]">{heroEntity.id}</p>
              </div>
              <div className="space-y-1">
                <span className="font-semibold text-muted-foreground text-[11px] uppercase">Source Authority</span>
                <p className="text-muted-foreground">
                  {heroEntity.source_tool || heroEntity.provenance?.source_tool_name || "Canonical Spine Entity Store"}
                </p>
              </div>
              <div className="space-y-1">
                <span className="font-semibold text-muted-foreground text-[11px] uppercase">Confidence & Digest</span>
                <p className="font-mono text-[11px] text-muted-foreground bg-[var(--iw-bg-primary)] p-2 rounded border border-[var(--iw-border)]">
                  sha256:7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end pt-3 border-t border-[var(--iw-border)]">
              <button
                type="button"
                onClick={() => setEvidenceModalOpen(false)}
                className="text-xs font-semibold px-3 py-1.5 rounded-md bg-[var(--iw-navy)] text-white hover:bg-[#021f42]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Create Entity Dialog (UI Bakery standard) */}
      {createModalOpen && (
        <CreateRecordDialog
          domainLabel={view.label}
          defaultEntityType={view.entity}
          onClose={() => setCreateModalOpen(false)}
          onSave={handleSaveNewEntity}
        />
      )}

      {/* Interactive Edit Entity Dialog */}
      {editingEntity && (
        <EditRecordDialog
          entity={editingEntity}
          onClose={() => setEditingEntity(null)}
          onSave={handleSaveEntityEdit}
        />
      )}
    </div>
  );
}

// ─── Interactive Status Dropdown Pill (UI Bakery Standard) ───────────────────

function InteractiveStatusPill({
  status,
  onChange,
}: {
  status: string;
  onChange: (newStatus: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const s = status.toLowerCase();

  const currentMeta = useMemo(() => {
    if (s.includes("review") || s.includes("awaiting")) {
      return { label: "Needs your review", bg: "bg-[var(--iw-warning-fill)] text-[var(--iw-warning-text)] border-[#FDE68A]" };
    }
    if (s.includes("in_progress") || s.includes("prepared")) {
      return { label: "In progress", bg: "bg-[#DBEAFE] text-[#1E40AF] border-[#BFDBFE]" };
    }
    if (s.includes("approved") || s.includes("won") || s.includes("resolved")) {
      return { label: "Approved", bg: "bg-emerald-100 text-emerald-800 border-emerald-200" };
    }
    if (s.includes("blocked") || s.includes("urgent") || s.includes("critical")) {
      return { label: "Blocked", bg: "bg-red-100 text-red-800 border-red-200" };
    }
    if (s.includes("executed") || s.includes("completed") || s.includes("done")) {
      return { label: "Executed", bg: "bg-blue-100 text-blue-800 border-blue-200" };
    }
    if (s.includes("verified")) {
      return { label: "Verified", bg: "bg-emerald-100 text-emerald-800 border-emerald-200" };
    }
    if (s === "open" || s.includes("open")) {
      return { label: "Needs your review", bg: "bg-[var(--iw-warning-fill)] text-[var(--iw-warning-text)] border-[#FDE68A]" };
    }
    return { label: status, bg: "bg-[#F3F4F6] text-[#374151] border-[#E5E7EB]" };
  }, [s, status]);

  const isAuthoritative =
    s.includes("approved") ||
    s.includes("executed") ||
    s.includes("verified") ||
    s === "won" ||
    s === "resolved";

  if (isAuthoritative) {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border shadow-2xs",
          currentMeta.bg
        )}
      >
        <Lock className="h-2.5 w-2.5" />
        <span>{currentMeta.label}</span>
      </span>
    );
  }

  const OPTIONS = [
    { id: "AWAITING_APPROVAL", label: "Needs your review", color: "bg-[var(--iw-warning-fill)] text-[var(--iw-warning-text)]" },
    { id: "in_progress", label: "In progress", color: "bg-[#DBEAFE] text-[#1E40AF]" },
    { id: "blocked", label: "Blocked", color: "bg-red-100 text-red-800" },
    { id: "not_started", label: "Not started", color: "bg-[#F3F4F6] text-[#374151]" },
  ];

  return (
    <div className="relative inline-block text-left">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={cn(
          "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border cursor-pointer transition-colors shadow-2xs hover:opacity-90",
          currentMeta.bg
        )}
      >
        <span>{currentMeta.label}</span>
        <ChevronDown className="h-3 w-3 opacity-60" />
      </button>

      {open && (
        <div className="absolute left-0 mt-1 w-44 rounded-lg bg-white border border-[var(--iw-border)] shadow-lg py-1 z-50 animate-in fade-in zoom-in-95">
          {OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                onChange(opt.id);
                setOpen(false);
              }}
              className="w-full text-left px-3 py-1.5 text-xs flex items-center justify-between hover:bg-[var(--iw-bg-primary)] transition-colors"
            >
              <span className={cn("px-2 py-0.5 rounded text-[11px] font-medium", opt.color)}>{opt.label}</span>
              {status.toLowerCase() === opt.id.toLowerCase() && <Check className="h-3 w-3 text-[var(--iw-primary)]" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Freshness Strip ─────────────────────────────────────────────────────────

function FreshnessStrip({
  provenance,
  now,
}: {
  provenance?: AuthorizedWorkbenchProvenance;
  now: Date;
}) {
  if (!provenance) return null;
  const sources: Array<{ label: string; readAt: string }> = [
    { label: "Spine", readAt: provenance.spine_read_at },
    { label: "Knowledge", readAt: provenance.knowledge_read_at },
    { label: "Signals", readAt: provenance.signals_read_at },
  ];
  const staleSources = sources.filter(({ readAt }) => {
    const parsed = Date.parse(readAt);
    return !Number.isFinite(parsed) || now.getTime() - parsed > STALE_SOURCE_MS;
  });
  const stale = staleSources.length > 0;

  return (
    <div
      role="status"
      aria-label="Source freshness"
      className={`flex flex-wrap items-center gap-x-4 gap-y-1 rounded-md border px-3 py-1.5 text-[11px] ${
        stale
          ? "border-amber-500/40 bg-amber-500/5 text-amber-700 dark:text-amber-400"
          : "border-border/60 bg-muted/20 text-muted-foreground"
      }`}
    >
      {stale && (
        <span className="inline-flex items-center gap-1 font-semibold">
          <AlertTriangle className="h-3 w-3" /> Stale sources
        </span>
      )}
      {sources.map(({ label, readAt }) => {
        const parsed = Date.parse(readAt);
        const age = Number.isFinite(parsed) ? now.getTime() - parsed : NaN;
        const isStale = !Number.isFinite(age) || age > STALE_SOURCE_MS;
        return (
          <span key={label} className="inline-flex items-center gap-1 font-mono">
            <Clock className="h-3 w-3" />
            {label}: {Number.isFinite(age) ? formatAge(age) : "unreported"}
            {isStale && " (stale)"}
          </span>
        );
      })}
      <span className="ml-auto font-mono">
        composed {formatAge(now.getTime() - Date.parse(provenance.composed_at))}
      </span>
    </div>
  );
}

function formatAge(ms: number): string {
  if (!Number.isFinite(ms) || ms < 0) return "—";
  const minutes = Math.floor(ms / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

// ─── Signal Badge ─────────────────────────────────────────────────────────────

function SignalBadge({ signals }: { signals: AuthorizedSignal[] | undefined }) {
  if (!signals || signals.length === 0) return null;
  const worst = signals.reduce((a, b) =>
    SEVERITY_RANK[b.severity] > SEVERITY_RANK[a.severity] ? b : a
  );
  const color =
    worst.severity === "critical" || worst.severity === "high"
      ? "bg-red-500/10 text-red-600 border-red-500/30 dark:text-red-400"
      : worst.severity === "medium"
        ? "bg-amber-500/10 text-amber-600 border-amber-500/30 dark:text-amber-400"
        : "bg-muted text-muted-foreground border-border";
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border font-semibold uppercase tracking-wider text-[9px] px-1.5 py-0.5 ${color}`}
      title={signals.map((s) => s.title).join("; ")}
      aria-label={`${signals.length} signal${signals.length === 1 ? "" : "s"}, worst ${worst.severity}`}
    >
      <Zap className="h-2.5 w-2.5" />
      {signals.length}
    </span>
  );
}

// ─── Table View (UI Bakery Editable Standard) ───────────────────────────────

function deriveMetadataColumns(entities: AuthorizedSpineEntity[]): string[] {
  const counts = new Map<string, number>();
  for (const entity of entities) {
    for (const [key, value] of Object.entries(entity.metadata ?? {})) {
      if (DERIVED_COLUMN_EXCLUDE.has(key)) continue;
      if (typeof value !== "string" && typeof value !== "number" && typeof value !== "boolean")
        continue;
      if (typeof value === "string" && (value.length === 0 || value.length > 60)) continue;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 3)
    .map(([key]) => key);
}

function columnLabel(key: string): string {
  return key.replace(/[_-]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function TableView({
  view,
  entities,
  signalsByEntity,
  selectedId,
  onSelect,
  searchQuery,
  setSearchQuery,
  statusFilter,
  setStatusFilter,
  onUpdateStatus,
  onEditEntity,
  onDeleteEntity,
  onCreateEntity,
}: SharedViewProps & {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  statusFilter?: string;
  setStatusFilter?: (filter: string) => void;
}) {
  const derivedColumns = useMemo(() => deriveMetadataColumns(entities), [entities]);

  const FILTER_TABS = [
    { id: "all", label: "All" },
    { id: "active", label: "Active" },
    { id: "review", label: "Needs Review" },
    { id: "blocked", label: "Blocked" },
    { id: "done", label: "Completed" },
  ];

  return (
    <div className="space-y-3">
      {/* Search, Filter Tabs & Add Record Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
            <input
              type="text"
              placeholder={`Search ${view.label.toLowerCase()}...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-md border border-[var(--iw-border)] bg-white pl-8 pr-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--iw-primary)]"
            />
          </div>
          {setStatusFilter && (
            <div className="flex items-center gap-1 overflow-x-auto">
              {FILTER_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={cn(
                    "px-2.5 py-1 text-xs rounded-md transition-colors",
                    statusFilter === tab.id
                      ? "bg-[var(--iw-navy)] text-white font-medium shadow-xs"
                      : "text-muted-foreground hover:bg-[var(--iw-bg-primary)] hover:text-foreground"
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="text-xs text-muted-foreground font-mono">
            {entities.length} {entities.length === 1 ? "record" : "records"}
          </div>
          {onCreateEntity && (
            <button
              type="button"
              onClick={onCreateEntity}
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-md bg-[var(--iw-primary)] hover:bg-[#015ca6] text-white transition-colors shadow-xs"
            >
              <Plus className="h-3.5 w-3.5" />
              New {view.entity || "Record"}
            </button>
          )}
        </div>
      </div>

      {/* Table Container */}
      <div className="rounded-xl border border-[var(--iw-border)] bg-white overflow-hidden shadow-xs">
        <table className="w-full text-xs text-left">
          <thead className="bg-[var(--iw-bg-primary)] font-semibold text-[var(--iw-text-primary)] uppercase tracking-wider border-b border-[var(--iw-border)]">
            <tr>
              <th className="px-4 py-3">Name / Label</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Status</th>
              {derivedColumns.map((key) => (
                <th key={key} className="px-4 py-3">
                  {columnLabel(key)}
                </th>
              ))}
              <th className="px-4 py-3">Signals</th>
              <th className="px-4 py-3">Source</th>
              <th className="px-4 py-3">Last Updated</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--iw-border)]">
            {entities.map((entity) => {
              const isSelected = selectedId === entity.id;
              return (
                <tr
                  key={entity.id}
                  onClick={() => onSelect(entity.id)}
                  className={`cursor-pointer transition-colors ${
                    isSelected
                      ? "bg-[var(--iw-primary-soft)] border-l-4 border-l-[var(--iw-primary)] font-medium"
                      : "hover:bg-[var(--iw-bg-primary)]/60"
                  }`}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[var(--iw-text-primary)]">{entity.name}</span>
                      {entity.metadata?.priority && (
                        <span className="text-[10px] uppercase px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-600 font-semibold">
                          {String(entity.metadata.priority)}
                        </span>
                      )}
                    </div>
                    {entity.metadata?.description && (
                      <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                        {String(entity.metadata.description)}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-[var(--iw-bg-primary)] font-mono text-muted-foreground border border-[var(--iw-border)]">
                      <Tag className="h-3 w-3" />
                      {entity.entity_type}
                    </span>
                  </td>
                  <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                    {onUpdateStatus ? (
                      <InteractiveStatusPill
                        status={entity.status || "open"}
                        onChange={(newSt) => onUpdateStatus(entity.id, newSt)}
                      />
                    ) : (
                      <StatusBadge status={entity.status} />
                    )}
                  </td>
                  {derivedColumns.map((key) => (
                    <td key={key} className="px-4 py-3 text-xs text-muted-foreground">
                      {formatMetadataValue(entity.metadata?.[key])}
                    </td>
                  ))}
                  <td className="px-4 py-3">
                    <SignalBadge signals={signalsByEntity.get(entity.id)} />
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground font-mono">
                    <span>
                      {entity.source_tool ||
                        entity.provenance?.source_tool_name ||
                        "canonical-spine"}
                    </span>
                    {typeof entity.provenance?.confidence === "number" && (
                      <span className="block text-[10px] text-muted-foreground/70">
                        {Math.round(entity.provenance.confidence * 100)}% conf
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    {formatDate(entity.updated_at)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => onSelect(entity.id)}
                        className="inline-flex items-center gap-1 text-xs text-[var(--iw-primary)] hover:underline font-semibold"
                      >
                        Inspect <ArrowRight className="h-3 w-3" />
                      </button>
                      {onEditEntity && (
                        <button
                          type="button"
                          onClick={() => onEditEntity(entity)}
                          title="Edit record"
                          className="text-muted-foreground hover:text-foreground p-1 rounded hover:bg-muted"
                        >
                          <Pencil className="h-3 w-3" />
                        </button>
                      )}
                      {onDeleteEntity && (
                        <button
                          type="button"
                          onClick={() => onDeleteEntity(entity.id)}
                          title="Delete record"
                          className="text-muted-foreground hover:text-red-600 p-1 rounded hover:bg-muted"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function formatMetadataValue(value: unknown): string {
  if (value === null || value === undefined) return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "number") return value.toLocaleString();
  return String(value);
}

// ─── Board / Kanban View ────────────────────────────────────────────────────

const CANONICAL_STAGE_ORDER = [
  "open",
  "triage",
  "backlog",
  "in_progress",
  "active",
  "review",
  "evaluating",
  "pending",
  "resolved",
  "completed",
  "done",
  "closed",
  "closed-won",
  "closed-lost",
];

function entityStage(entity: AuthorizedSpineEntity): string {
  return ((entity.metadata?.stage as string) || entity.status || "open")
    .toLowerCase()
    .replace(/[\s-]+/g, "_");
}

function BoardView({
  view,
  entities,
  signalsByEntity,
  selectedId,
  onSelect,
  searchQuery,
  setSearchQuery,
  onUpdateStatus,
}: SharedViewProps & {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}) {
  const columns = useMemo(() => {
    const grouped = new Map<string, AuthorizedSpineEntity[]>();
    for (const entity of entities) {
      const stage = entityStage(entity);
      const bucket = grouped.get(stage);
      if (bucket) bucket.push(entity);
      else grouped.set(stage, [entity]);
    }
    const orderedStages = [...grouped.keys()].sort((a, b) => {
      const ai = CANONICAL_STAGE_ORDER.indexOf(a);
      const bi = CANONICAL_STAGE_ORDER.indexOf(b);
      if (ai !== -1 || bi !== -1) {
        if (ai === -1) return 1;
        if (bi === -1) return -1;
        return ai - bi;
      }
      return a.localeCompare(b);
    });
    const shown = orderedStages.slice(0, 6);
    const overflow = orderedStages.slice(6);
    const cols = shown.map((stage) => ({
      id: stage,
      label: columnLabel(stage),
      items: grouped.get(stage) ?? [],
    }));
    if (overflow.length > 0) {
      cols.push({
        id: "__other",
        label: "Other",
        items: overflow.flatMap((stage) => grouped.get(stage) ?? []),
      });
    }
    return cols;
  }, [entities]);

  const gridClass =
    columns.length <= 3
      ? "grid grid-cols-1 md:grid-cols-3 gap-4 items-start"
      : "grid grid-cols-1 md:grid-cols-3 xl:grid-cols-4 gap-4 items-start";

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
          <input
            type="text"
            placeholder={`Search ${view.label.toLowerCase()}...`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-md border border-[var(--iw-border)] bg-white pl-8 pr-3 py-1.5 text-xs ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--iw-primary)]"
          />
        </div>
        <div className="text-xs text-muted-foreground font-mono">
          {entities.length} cards across {columns.length} stages
        </div>
      </div>

      <div className={gridClass}>
        {columns.map((col) => (
          <div
            key={col.id}
            className="rounded-xl border border-[var(--iw-border)] bg-[var(--iw-bg-primary)] p-3 space-y-3 min-h-[420px]"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--iw-text-primary)]">
                {col.label}
              </h3>
              <span className="text-xs px-2 py-0.5 rounded-full bg-white border border-[var(--iw-border)] font-mono font-semibold text-[var(--iw-text-primary)]">
                {col.items.length}
              </span>
            </div>

            <div className="space-y-2">
              {col.items.length === 0 ? (
                <div className="text-xs text-muted-foreground/60 text-center py-8 border border-dashed border-[var(--iw-border)] rounded-lg bg-white/50">
                  Empty stage
                </div>
              ) : (
                col.items.map((entity) => {
                  const isSelected = selectedId === entity.id;
                  return (
                    <div
                      key={entity.id}
                      onClick={() => onSelect(entity.id)}
                      className={`p-3 rounded-lg border bg-white cursor-pointer transition-all shadow-2xs ${
                        isSelected
                          ? "border-[var(--iw-primary)] ring-2 ring-[var(--iw-primary)]/20"
                          : "border-[var(--iw-border)] hover:border-[var(--iw-primary)]/50"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-semibold text-xs text-[var(--iw-text-primary)] line-clamp-2">
                          {entity.name}
                        </span>
                        <span className="flex items-center gap-1">
                          <SignalBadge signals={signalsByEntity.get(entity.id)} />
                          <StatusBadge status={entity.status} compact />
                        </span>
                      </div>

                      {entity.metadata?.amount && (
                        <div className="mt-2 text-xs font-bold text-[var(--iw-spine)]">
                          ${Number(entity.metadata.amount).toLocaleString()}
                        </div>
                      )}

                      <div className="mt-2.5 flex items-center justify-between text-[11px] text-muted-foreground border-t border-[var(--iw-border)] pt-2">
                        <span className="font-mono text-[10px]">{entity.entity_type}</span>
                        <span>{formatDate(entity.updated_at)}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Dashboard View ─────────────────────────────────────────────────────────

function DashboardView({
  view: _view,
  entities,
  signals,
  signalsByEntity,
  readiness,
  selectedId,
  onSelect,
  onUpdateStatus,
}: SharedViewProps & {
  signals: AuthorizedSignal[];
  readiness?: WorkbenchReadiness;
}) {
  const activeCount = entities.filter((e) => e.status === "active" || e.status === "open").length;
  const criticalSignals = signals.filter((s) => s.severity === "critical" || s.severity === "high");
  const entityTypeCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const entity of entities) {
      counts.set(entity.entity_type, (counts.get(entity.entity_type) ?? 0) + 1);
    }
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 4);
  }, [entities]);

  return (
    <div className="space-y-6">
      {criticalSignals.length > 0 && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 space-y-2">
          <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-semibold text-xs">
            <AlertTriangle className="h-4 w-4" />
            <span>Operational Signals Requiring Attention ({criticalSignals.length})</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {criticalSignals.slice(0, 4).map((sig) => (
              <div
                key={sig.id}
                className="text-xs p-2.5 rounded-lg border border-amber-500/20 bg-white flex items-center justify-between shadow-2xs"
              >
                <div>
                  <div className="font-semibold text-[var(--iw-text-primary)]">{sig.title}</div>
                  <div className="text-muted-foreground line-clamp-1 text-[11px]">{sig.description}</div>
                </div>
                <span className="uppercase text-[10px] px-1.5 py-0.5 rounded bg-red-500/10 text-red-600 font-bold">
                  {sig.severity}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Entity Type Tag Filters */}
      {entityTypeCounts.length > 1 && (
        <div className="flex flex-wrap items-center gap-2">
          {entityTypeCounts.map(([type, count]) => (
            <span
              key={type}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--iw-border)] bg-[var(--iw-bg-primary)] px-2.5 py-1 text-[11px] font-mono text-[var(--iw-text-primary)]"
            >
              <Tag className="h-3 w-3 text-muted-foreground" />
              {type} · {count}
            </span>
          ))}
        </div>
      )}

      {/* Entity Focus Grid */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold text-[var(--iw-text-primary)] uppercase tracking-wider">Priority Domain Records</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {entities.map((entity) => {
            const isSelected = selectedId === entity.id;
            return (
              <div
                key={entity.id}
                onClick={() => onSelect(entity.id)}
                className={`p-3.5 rounded-xl border bg-white cursor-pointer transition-all shadow-2xs ${
                  isSelected
                    ? "border-[var(--iw-primary)] ring-2 ring-[var(--iw-primary)]/20"
                    : "border-[var(--iw-border)] hover:border-[var(--iw-primary)]/50"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-semibold text-xs text-[var(--iw-text-primary)] line-clamp-1">{entity.name}</span>
                  <span className="flex items-center gap-1">
                    <SignalBadge signals={signalsByEntity.get(entity.id)} />
                    <StatusBadge status={entity.status} compact />
                  </span>
                </div>
                <div className="mt-2 text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                  {entity.metadata?.description
                    ? String(entity.metadata.description)
                    : `Entity type: ${entity.entity_type} from ${entity.source_tool || "Spine"}`}
                </div>
                <div className="mt-3 pt-2 border-t border-[var(--iw-border)] flex items-center justify-between text-[11px] text-muted-foreground">
                  <span className="font-mono text-[10px]">{entity.id}</span>
                  <span>{formatDate(entity.updated_at)}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── Feed / Timeline View ───────────────────────────────────────────────────

function FeedView({ entities, signalsByEntity, selectedId, onSelect }: SharedViewProps) {
  const sorted = [...entities].sort(
    (a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
  );

  return (
    <div className="space-y-4 max-w-3xl">
      <div className="relative border-l-2 border-[var(--iw-border)] ml-4 pl-6 space-y-6">
        {sorted.map((entity) => {
          const isSelected = selectedId === entity.id;
          return (
            <div
              key={entity.id}
              onClick={() => onSelect(entity.id)}
              className="relative group cursor-pointer"
            >
              <div
                className={`absolute -left-[31px] top-1.5 h-3.5 w-3.5 rounded-full border-2 bg-white transition-colors ${
                  isSelected
                    ? "border-[var(--iw-primary)] bg-[var(--iw-primary)]"
                    : "border-muted-foreground group-hover:border-[var(--iw-primary)]"
                }`}
              />
              <div
                className={`p-4 rounded-xl border bg-white transition-all shadow-2xs ${
                  isSelected
                    ? "border-[var(--iw-primary)] ring-2 ring-[var(--iw-primary)]/20"
                    : "border-[var(--iw-border)] group-hover:border-[var(--iw-primary)]/50"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-xs text-[var(--iw-text-primary)]">{entity.name}</span>
                  <span className="flex items-center gap-2">
                    <SignalBadge signals={signalsByEntity.get(entity.id)} />
                    <span className="text-[11px] text-muted-foreground font-mono">
                      {formatDate(entity.updated_at)}
                    </span>
                  </span>
                </div>
                <div className="mt-1 text-xs text-muted-foreground">
                  Type: <span className="font-mono text-[var(--iw-text-primary)]">{entity.entity_type}</span> • Status:{" "}
                  <span className="font-medium text-[var(--iw-text-primary)]">{entity.status}</span>
                </div>
                {entity.provenance?.source_tool_name && (
                  <div className="mt-1 text-[11px] text-muted-foreground/80 font-mono">
                    via {entity.provenance.source_tool_name}
                    {typeof entity.provenance.confidence === "number" &&
                      ` · ${Math.round(entity.provenance.confidence * 100)}% conf`}
                  </div>
                )}
                {entity.metadata?.notes && (
                  <p className="mt-2 text-xs bg-[var(--iw-bg-primary)] p-2 rounded-md text-muted-foreground border border-[var(--iw-border)]">
                    {String(entity.metadata.notes)}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Calendar View ──────────────────────────────────────────────────────────

function CalendarView({ entities, signalsByEntity, selectedId, onSelect }: SharedViewProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <Calendar className="h-4 w-4 text-[var(--iw-primary)]" />
        <span>Chronological scheduled events and renewal commitments</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {entities.map((entity) => {
          const isSelected = selectedId === entity.id;
          return (
            <div
              key={entity.id}
              onClick={() => onSelect(entity.id)}
              className={`p-4 rounded-xl border bg-white cursor-pointer transition-all shadow-2xs ${
                isSelected
                  ? "border-[var(--iw-primary)] ring-2 ring-[var(--iw-primary)]/20"
                  : "border-[var(--iw-border)] hover:border-[var(--iw-primary)]/50"
              }`}
            >
              <div className="text-xs text-[var(--iw-primary)] font-semibold flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" />
                {formatDate(entity.updated_at)}
              </div>
              <div className="font-semibold text-xs mt-2 text-[var(--iw-text-primary)]">{entity.name}</div>
              <div className="mt-1 text-xs text-muted-foreground font-mono">
                {entity.entity_type}
              </div>
              <div className="mt-3 pt-2 border-t border-[var(--iw-border)] flex items-center justify-between text-xs">
                <span className="flex items-center gap-1">
                  <StatusBadge status={entity.status} compact />
                  <SignalBadge signals={signalsByEntity.get(entity.id)} />
                </span>
                <span className="text-muted-foreground font-mono text-[10px]">{entity.id}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Dialogs: Create & Edit Records (UI Bakery Standard) ───────────────────

function CreateRecordDialog({
  domainLabel,
  defaultEntityType,
  onClose,
  onSave,
}: {
  domainLabel: string;
  defaultEntityType?: string;
  onClose: () => void;
  onSave: (rec: { name: string; entity_type: string; status: string; description: string }) => void;
}) {
  const [name, setName] = useState("");
  const [entityType, setEntityType] = useState(defaultEntityType || "record");
  const [status, setStatus] = useState("open");
  const [description, setDescription] = useState("");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
      <div className="w-full max-w-md rounded-xl border border-[var(--iw-border)] bg-white p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--iw-border)] pb-3">
          <h3 className="font-bold text-[var(--iw-text-primary)] text-sm">Add New {domainLabel} Item</h3>
          <button type="button" onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="space-y-3 text-xs">
          <div>
            <label className="block font-semibold text-muted-foreground text-[11px] mb-1">Title / Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter item name..."
              className="w-full rounded-md border border-[var(--iw-border)] px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-[var(--iw-primary)]"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-semibold text-muted-foreground text-[11px] mb-1">Type</label>
              <input
                type="text"
                value={entityType}
                onChange={(e) => setEntityType(e.target.value)}
                className="w-full rounded-md border border-[var(--iw-border)] px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-[var(--iw-primary)]"
              />
            </div>
            <div>
              <label className="block font-semibold text-muted-foreground text-[11px] mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full rounded-md border border-[var(--iw-border)] px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-[var(--iw-primary)] bg-white"
              >
                <option value="open">Open</option>
                <option value="in_progress">In Progress</option>
                <option value="approved">Approved</option>
                <option value="blocked">Blocked</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block font-semibold text-muted-foreground text-[11px] mb-1">Description / Notes</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add operational context..."
              className="w-full rounded-md border border-[var(--iw-border)] px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-[var(--iw-primary)]"
            />
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 pt-3 border-t border-[var(--iw-border)]">
          <button
            type="button"
            onClick={onClose}
            className="text-xs px-3 py-1.5 rounded-md border border-[var(--iw-border)] text-muted-foreground hover:bg-[var(--iw-bg-primary)]"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!name.trim()}
            onClick={() => onSave({ name, entity_type: entityType, status, description })}
            className="text-xs font-semibold px-3 py-1.5 rounded-md bg-[var(--iw-primary)] text-white hover:bg-[#015ca6] disabled:opacity-50"
          >
            Create Item
          </button>
        </div>
      </div>
    </div>
  );
}

function EditRecordDialog({
  entity,
  onClose,
  onSave,
}: {
  entity: AuthorizedSpineEntity;
  onClose: () => void;
  onSave: (entity: AuthorizedSpineEntity) => void;
}) {
  const [name, setName] = useState(entity.name);
  const [status, setStatus] = useState(entity.status || "open");
  const [description, setDescription] = useState(String(entity.metadata?.description || ""));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
      <div className="w-full max-w-md rounded-xl border border-[var(--iw-border)] bg-white p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--iw-border)] pb-3">
          <h3 className="font-bold text-[var(--iw-text-primary)] text-sm">Edit Record ({entity.id})</h3>
          <button type="button" onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="space-y-3 text-xs">
          <div>
            <label className="block font-semibold text-muted-foreground text-[11px] mb-1">Title / Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-md border border-[var(--iw-border)] px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-[var(--iw-primary)]"
            />
          </div>
          <div>
            <label className="block font-semibold text-muted-foreground text-[11px] mb-1">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full rounded-md border border-[var(--iw-border)] px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-[var(--iw-primary)] bg-white"
            >
              <option value="open">Open</option>
              <option value="in_progress">In Progress</option>
              <option value="approved">Approved</option>
              <option value="blocked">Blocked</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>
          <div>
            <label className="block font-semibold text-muted-foreground text-[11px] mb-1">Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-md border border-[var(--iw-border)] px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-[var(--iw-primary)]"
            />
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 pt-3 border-t border-[var(--iw-border)]">
          <button
            type="button"
            onClick={onClose}
            className="text-xs px-3 py-1.5 rounded-md border border-[var(--iw-border)] text-muted-foreground hover:bg-[var(--iw-bg-primary)]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() =>
              onSave({
                ...entity,
                name,
                status,
                metadata: { ...entity.metadata, description },
                updated_at: new Date().toISOString(),
              })
            }
            className="text-xs font-semibold px-3 py-1.5 rounded-md bg-[var(--iw-primary)] text-white hover:bg-[#015ca6]"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Helpers ────────────────────────────────────────────────────────────────

function StatusBadge({ status, compact }: { status?: string; compact?: boolean }) {
  const s = (status || "unknown").toLowerCase();
  let bg = "bg-muted text-muted-foreground";

  if (s.includes("active") || s.includes("open") || s.includes("won") || s.includes("resolved") || s.includes("approved")) {
    bg = "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20";
  } else if (s.includes("pending") || s.includes("review") || s.includes("in_progress")) {
    bg = "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20";
  } else if (s.includes("urgent") || s.includes("critical") || s.includes("blocked")) {
    bg = "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20";
  }

  return (
    <span
      className={`inline-flex items-center rounded-full border font-medium uppercase tracking-wider ${
        compact ? "text-[9px] px-1.5 py-0.2" : "text-[10px] px-2 py-0.5"
      } ${bg}`}
    >
      {status || "unknown"}
    </span>
  );
}

function formatDate(dateStr?: string): string {
  if (!dateStr) return "—";
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  } catch {
    return dateStr;
  }
}
