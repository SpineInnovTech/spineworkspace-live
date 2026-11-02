"use client";

/**
 * EditableDomainView — High-fidelity UI Bakery-style editable operational view engine.
 *
 * Implements:
 * 1. Breadcrumb + live Date/Time header with search and action buttons.
 * 2. High-contrast Segmented KPI Pill Bar with brand design tokens (var(--iw-primary), var(--iw-navy), var(--iw-spine), var(--iw-border), rounded-xl).
 * 3. Hero "Needs your attention" card with governed status controls, inline editing, and honest evidence modals.
 * 4. UI Bakery Interactive Table with client-safe status options, inline edits, draft creation, and tenant-scoped outbox.
 *
 * CANONICAL SAFETY INVARIANTS:
 * - Unconditional React hook order across all hydration lifecycles.
 * - Zero synthetic business truth: all live entities and KPIs hydrate from authorized Spine projections.
 * - Tenant & workspace boundary isolation for local storage keys.
 * - Governed approval: "Approved", "Executed", and "Verified" require authoritative lifecycle receipts;
 *   client status dropdown is restricted to non-consequential workflow states.
 */

import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FileCheck,
  FileText,
  Lock,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  Tag,
  Trash2,
  User,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { resolveOperationalKpi } from "./operational-kpi-values";
import { useHydrateProjection } from "@/components/core/hydration/use-hydrate-projection";
import { useAuthenticatedUser } from "@/lib/hooks/use-authenticated-user";
import {
  proposeWorkbenchCapability,
  approveWorkbenchCapabilityPlan,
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

export type OperationalStatus =
  | "Needs your review"
  | "In progress"
  | "Approved"
  | "Blocked"
  | "Executed"
  | "Verified"
  | "Not started";

export interface OperationalRecord {
  id: string;
  title: string;
  status: OperationalStatus | string;
  owner: string;
  date: string;
  category?: string;
  amount?: string;
  priority?: "critical" | "high" | "medium" | "low";
  summary?: string;
  evidenceCount?: number;
  isDraft?: boolean;
  governanceReceipt?: string;
  capabilityId?: string;
  rawEntity?: Record<string, unknown>;
}

export interface OperationalKPI {
  id: string;
  /** Stable metric binding; never inferred from the tile position. */
  metricId?: string;
  summaryKey?: string;
  label: string;
  value: string;
  subtext?: string;
  trend?: "up" | "down" | "neutral";
  trendValue?: string;
  highlight?: boolean;
}

export interface EditableDomainViewProps {
  domainId: string;
  domainLabel: string;
  viewId: string;
  viewTitle: string;
  viewDescription: string;
  kpis?: OperationalKPI[];
  initialRecords?: OperationalRecord[];
  heroRecord?: OperationalRecord;
  columns?: { key: string; label: string; align?: "left" | "right" | "center" }[];
}

// Client-editable statuses (consequential states "Approved", "Executed", "Verified" require governance receipts)
export const CLIENT_EDITABLE_STATUSES: { id: OperationalStatus; label: string; badgeClass: string }[] = [
  { id: "Needs your review", label: "Needs your review", badgeClass: "bg-[var(--iw-warning-fill)] text-[var(--iw-warning-text)] border-[#FDE68A]" },
  { id: "In progress", label: "In progress", badgeClass: "bg-[#DBEAFE] text-[#1E40AF] border-[#BFDBFE]" },
  { id: "Blocked", label: "Blocked", badgeClass: "bg-red-100 text-red-800 border-red-200" },
  { id: "Not started", label: "Not started", badgeClass: "bg-[#F3F4F6] text-[#374151] border-[#E5E7EB]" },
];

export const AUTHORITATIVE_STATUSES: { id: OperationalStatus; label: string; badgeClass: string }[] = [
  { id: "Approved", label: "Approved", badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200" },
  { id: "Executed", label: "Executed", badgeClass: "bg-blue-100 text-blue-800 border-blue-200" },
  { id: "Verified", label: "Verified", badgeClass: "bg-purple-100 text-purple-800 border-purple-200" },
];

export const ALL_STATUS_OPTIONS = [...CLIENT_EDITABLE_STATUSES, ...AUTHORITATIVE_STATUSES];

export function getStatusBadge(status: string) {
  const match = ALL_STATUS_OPTIONS.find((s) => s.id.toLowerCase() === (status || "").toLowerCase());
  return match ?? { id: status as OperationalStatus, label: status, badgeClass: "bg-[#F3F4F6] text-[#374151] border-[#E5E7EB]" };
}

export function isAuthoritativeStatus(status: string): boolean {
  return AUTHORITATIVE_STATUSES.some((s) => s.id.toLowerCase() === (status || "").toLowerCase());
}

export function EditableDomainView({
  domainId: requestedDomainId,
  domainLabel,
  viewId: requestedViewId,
  viewTitle,
  viewDescription,
  kpis,
  initialRecords: _initialRecords = [],
  heroRecord: _initialHero,
  columns = [
    { key: "id", label: "ID", align: "left" },
    { key: "title", label: "Name / Title", align: "left" },
    { key: "status", label: "Status", align: "left" },
    { key: "owner", label: "Owner", align: "left" },
    { key: "date", label: "Due / Date", align: "left" },
  ],
}: EditableDomainViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const query = useSearchParams();

  // 1. Projection Hydration Hook
  const { data: projData, loading, status } = useHydrateProjection<any>(requestedDomainId);
  const domainId = typeof projData?.projectionId === "string" ? projData.projectionId : requestedDomainId;
  const viewId = typeof projData?.activeViewId === "string" ? projData.activeViewId : requestedViewId;

  // 2. Authentication and Tenant Context
  const { user: authUser } = useAuthenticatedUser();
  const userId = projData?.workbench?.profile?.dimensions?.principalId || authUser?.userId || (authUser as any)?.id || (authUser as any)?.sub || null;
  const tenantId = projData?.workbench?.tenant_id || authUser?.tenantId || null;
  const workspaceId =
    (projData as any)?.workbench?.workspace_id ||
    (projData as any)?.workbench?.workspaceId ||
    authUser?.workspaceId ||
    (authUser as any)?.workspace_id ||
    null;

  // 3. Activated Workbench Capabilities from Gateway Manifest
  const { capabilities: activatedCapabilities } = useActivatedCapabilities();

  // 4. Principal-Scoped Local Outbox Key (Strict tenant + workspace + user isolation)
  const outboxStorageKey = useMemo(() => {
    if (!tenantId || !userId || !workspaceId) return null;
    return `iw_draft_v1_${tenantId}_${workspaceId}_${userId}_${domainId}_${viewId}`;
  }, [tenantId, workspaceId, userId, domainId, viewId]);

  // 4. Local User Drafts State
  const [outbox, setOutbox] = useState<{ key: string | null; records: OperationalRecord[] }>({ key: null, records: [] });
  const drafts = outbox.key === outboxStorageKey ? outbox.records : [];
  const setDrafts = useCallback((records: OperationalRecord[]) => {
    setOutbox({ key: outboxStorageKey, records });
  }, [outboxStorageKey]);

  // Load drafts on mount / storage key change
  useEffect(() => {
    if (typeof window === "undefined" || !outboxStorageKey) {
      setDrafts([]);
      return;
    }
    try {
      const cached = localStorage.getItem(outboxStorageKey);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          setDrafts(parsed.filter(record => record?.isDraft === true));
          return;
        }
      }
    } catch {
      // ignore storage parse error
    }
    setDrafts([]);
  }, [outboxStorageKey, setDrafts]);

  // Save drafts to principal-scoped localStorage
  const persistDrafts = useCallback((nextDrafts: OperationalRecord[]) => {
    const localDrafts = nextDrafts.filter(record => record.isDraft === true);
    setDrafts(localDrafts);
    if (typeof window === "undefined" || !outboxStorageKey) return;
    try {
      localStorage.setItem(outboxStorageKey, JSON.stringify(localDrafts));
    } catch {
      // ignore storage write error
    }
  }, [outboxStorageKey, setDrafts]);

  // 5. Live Entities from Authorized Projection Data (Zero synthetic fixture data)
  const liveEntities = useMemo<OperationalRecord[]>(() => {
    if (!projData) return [];

    const viewKey = viewId.toLowerCase().replace(/[^a-z0-9]/g, "_");
    let rawList: any[] = [];

    if (Array.isArray(projData.selectedRecords)) {
      rawList = projData.selectedRecords;
    } else if (Array.isArray(projData[viewKey]) && projData[viewKey].length > 0) {
      rawList = projData[viewKey];
    } else if (Array.isArray(projData[`${viewKey}s`]) && projData[`${viewKey}s`].length > 0) {
      rawList = projData[`${viewKey}s`];
    } else if (Array.isArray(projData[domainId]) && projData[domainId].length > 0) {
      rawList = projData[domainId];
    } else if (Array.isArray(projData.entities) && projData.entities.length > 0) {
      rawList = projData.entities;
    } else {
      // Scan for any array of entity objects in projection data
      for (const [k, v] of Object.entries(projData)) {
        if (
          !["signals", "capabilities", "timeline", "relationships", "actions", "memory", "governance", "summary", "metrics", "kpis"].includes(k) &&
          Array.isArray(v) &&
          v.length > 0 &&
          typeof v[0] === "object" &&
          v[0] !== null &&
          ("id" in v[0] || "title" in v[0] || "name" in v[0])
        ) {
          rawList = v;
          break;
        }
      }
    }

    return rawList.map((ent: any, index: number): OperationalRecord => {
      const entSignals = Array.isArray(projData.signals)
        ? projData.signals.filter((s: any) => s.entity_id === ent.id)
        : [];

      return {
        id: String(ent.id || `REC-${index + 1}`),
        title: String(ent.name || ent.title || ent.id || `Record ${index + 1}`),
        status: String(ent.status || "Needs your review"),
        owner: String(
          ent.metadata?.owner ||
          ent.owner ||
          ent.metadata?.assigned_to ||
          ent.source_tool ||
          "Spine Context"
        ),
        date: String(
          ent.metadata?.due_date ||
          ent.due_date ||
          ent.date ||
          ent.updated_at?.slice(0, 10) ||
          ent.created_at?.slice(0, 10) ||
          ""
        ),
        category: String(
          ent.metadata?.category ||
          ent.category ||
          ent.entity_type ||
          domainLabel
        ),
        amount: ent.metadata?.amount != null ? String(ent.metadata.amount) : (ent.amount != null ? String(ent.amount) : undefined),
        priority: (ent.metadata?.priority || ent.priority || "medium") as any,
        summary: String(ent.metadata?.description || ent.summary || ent.description || ""),
        evidenceCount: entSignals.length > 0 ? entSignals.length : (ent.provenance ? 1 : 0),
        isDraft: false,
        rawEntity: ent,
      };
    });
  }, [projData, viewId, domainId, domainLabel]);

  // Combined records: Local user drafts + live projection entities (no synthetic business fixtures)
  const allRecords = useMemo<OperationalRecord[]>(() => {
    if (liveEntities.length > 0) {
      const draftIds = new Set(drafts.map((d) => d.id));
      const nonOverridden = liveEntities.filter((e) => !draftIds.has(e.id));
      return [...drafts, ...nonOverridden];
    }
    return drafts;
  }, [drafts, liveEntities]);

  // Selected item state
  const requestedEntityId = query?.get("entityId") ?? query?.get("entity") ?? projData?.workbench?.profile?.dimensions?.activeEntityId;
  const selectionKey = `${outboxStorageKey}:${requestedEntityId ?? ""}`;
  const [localSelection, setLocalSelection] = useState({ key: selectionKey, id: "" });
  const localSelectedId = localSelection.key === selectionKey ? localSelection.id : "";
  const setLocalSelectedId = useCallback((id: string) => setLocalSelection({ key: selectionKey, id }), [selectionKey]);
  const selectedId = drafts.some(record => record.id === localSelectedId)
    ? localSelectedId
    : requestedEntityId
      ? (liveEntities.some(record => record.id === requestedEntityId) ? requestedEntityId : "")
      : (allRecords.some(record => record.id === localSelectedId) ? localSelectedId : allRecords[0]?.id ?? "");
  const selectRecord = useCallback((record: OperationalRecord) => {
    if (record.isDraft) { setLocalSelectedId(record.id); return; }
    if (!liveEntities.some(entity => entity.id === record.id)) return;
    setLocalSelectedId("");
    const params = new URLSearchParams(query?.toString());
    params.delete("entityId");
    params.set("entity", record.id);
    router.replace(`${pathname}?${params}`, { scroll: false });
  }, [liveEntities, pathname, query, router]);

  // UI state
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [isEditingHero, setIsEditingHero] = useState(false);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [evidenceModalOpen, setEvidenceModalOpen] = useState(false);

  // View Goal metadata storage key (stored in draft metadata)
  const metaStorageKey = useMemo(() => {
    return outboxStorageKey ? `${outboxStorageKey}_meta` : null;
  }, [outboxStorageKey]);

  const [viewGoal, setViewGoal] = useState<string>(
    viewDescription || `Operational intent and domain objective for ${viewTitle}.`
  );
  const [isEditingGoal, setIsEditingGoal] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !metaStorageKey) return;
    try {
      const cached = localStorage.getItem(metaStorageKey);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed?.goal) {
          setViewGoal(parsed.goal);
          return;
        }
      }
    } catch {
      // ignore parse error
    }
    setViewGoal(viewDescription || `Operational intent and domain objective for ${viewTitle}.`);
  }, [metaStorageKey, viewDescription, viewTitle]);

  const persistViewGoal = useCallback(
    (newGoal: string) => {
      setViewGoal(newGoal);
      if (typeof window === "undefined" || !metaStorageKey) return;
      try {
        localStorage.setItem(metaStorageKey, JSON.stringify({ goal: newGoal, updatedAt: new Date().toISOString() }));
      } catch {
        // ignore write error
      }
    },
    [metaStorageKey]
  );

  // Governed execution & plan review state
  const [preparedPlan, setPreparedPlan] = useState<WorkbenchPlanDetails | null>(null);
  const [planTargetId, setPlanTargetId] = useState<string | null>(null);
  const [isPreparingPlan, setIsPreparingPlan] = useState(false);
  const [planValidationErrors, setPlanValidationErrors] = useState<string[]>([]);
  const [governanceSubmitting, setGovernanceSubmitting] = useState(false);
  const [governanceFeedback, setGovernanceFeedback] = useState<{
    tone: "success" | "error" | "info";
    message: string;
    receiptId?: string;
  } | null>(null);

  // New item draft form state
  const [newTitle, setNewTitle] = useState("");
  const [newOwner, setNewOwner] = useState(authUser?.name || "Assigned Team");
  const [newDate, setNewDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [newCategory, setNewCategory] = useState(viewTitle);
  const [newAmount, setNewAmount] = useState("");

  // Update record status (client dropdown: only non-consequential workflow statuses)
  const handleUpdateStatus = useCallback((id: string, nextStatus: OperationalStatus) => {
    if (isAuthoritativeStatus(nextStatus)) {
      setGovernanceFeedback({
        tone: "error",
        message: `Status '${nextStatus}' requires an authoritative Governance decision receipt and cannot be assigned directly.`,
      });
      return;
    }

    // Check if item is a draft
    const isDraft = drafts.some((d) => d.id === id);
    if (isDraft) {
      persistDrafts(drafts.map((d) => (d.id === id ? { ...d, status: nextStatus } : d)));
    } else {
      // Override live record locally
      const existingDraft = drafts.find((d) => d.id === id);
      if (existingDraft) {
        persistDrafts(drafts.map((d) => (d.id === id ? { ...d, status: nextStatus } : d)));
      } else {
        const liveMatch = liveEntities.find((e) => e.id === id);
        if (liveMatch) {
          persistDrafts([{ ...liveMatch, status: nextStatus, isDraft: true }, ...drafts]);
        }
      }
    }
  }, [drafts, liveEntities, persistDrafts]);

  // Delete draft record
  const handleDeleteDraft = useCallback((id: string) => {
    persistDrafts(drafts.filter((d) => d.id !== id));
  }, [drafts, persistDrafts]);

  // Create new local draft
  const handleCreateDraft = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const draftId = `DRAFT-${Date.now().toString().slice(-4)}`;
    const newRecord: OperationalRecord = {
      id: draftId,
      title: newTitle.trim(),
      status: "Needs your review",
      owner: newOwner,
      date: newDate,
      category: newCategory,
      amount: newAmount.trim() || undefined,
      summary: `Local draft created in ${viewTitle} workspace.`,
      priority: "high",
      isDraft: true,
    };

    persistDrafts([newRecord, ...drafts]);
    setLocalSelectedId(draftId);
    setIsCreatingNew(false);
    setNewTitle("");
    setNewAmount("");
  }, [newTitle, newOwner, newDate, newCategory, newAmount, viewTitle, drafts, persistDrafts, setLocalSelectedId]);

  // 1. Prepare Plan: validates inputs against server capability schema and requests server-issued immutable plan
  const handlePreparePlan = useCallback(async (record: OperationalRecord) => {
    setPlanValidationErrors([]);
    setPreparedPlan(null);

    const rawCapId =
      record.capabilityId ||
      (record.rawEntity as any)?.capability_id ||
      (record.rawEntity as any)?.capabilityRef ||
      (record.rawEntity as any)?.metadata?.capability_id;

    const resolvedCap = resolveCapabilityAgainstManifest(rawCapId, activatedCapabilities);
    const capabilityId = resolvedCap ? resolvedCap.id : resolveRegisteredCapability(rawCapId, activatedCapabilities);

    if (!capabilityId) {
      setGovernanceFeedback({
        tone: "error",
        message: `No activated capability available for this record (target: "${rawCapId || "unspecified"}"). Consequential action withheld (unactivated capabilities fail closed).`,
      });
      return;
    }

    // Validate inputs strictly against capability requirements — fail closed if required params are missing
    const validation = validateAndConstructCapabilityInput(
      resolvedCap || capabilityId,
      record.rawEntity || {},
      {
        ...((record.rawEntity?.metadata as Record<string, unknown>) || {}),
        title: record.title,
        name: record.title,
        amount: record.amount,
        summary: record.summary,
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
      message: `Proposing capability plan for ${record.id} via Gateway...`,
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
      setPlanTargetId(record.id);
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
  }, [activatedCapabilities]);

  // 2. Approve Prepared Plan: executes explicit human approval of the server-issued plan
  const handleApprovePreparedPlan = useCallback(async (targetRecord?: OperationalRecord) => {
    if (!preparedPlan) return;

    // Strict record binding: find the exact record matching the server-issued plan review / context
    const boundTargetId =
      planTargetId ||
      (preparedPlan.review as any)?.recordId ||
      preparedPlan.context?.entityId ||
      null;

    const currentTarget =
      targetRecord ||
      allRecords.find((r) => r.id === selectedId) ||
      (requestedEntityId ? undefined : allRecords[0]);

    if (!currentTarget || (boundTargetId && currentTarget.id !== boundTargetId)) {
      setGovernanceFeedback({
        tone: "error",
        message: `Plan target mismatch: prepared plan is bound to record "${boundTargetId || "unspecified"}", which does not match active target record "${currentTarget?.id || "unspecified"}". Consequential action withheld.`,
      });
      return;
    }

    const target = currentTarget;

    setGovernanceSubmitting(true);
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

      // Authoritative reconciliation reached!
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

      // Check if capability is an authentic business approval/settlement for this specific entity type
      const shouldMutateStatus = doesCapabilityMutateEntityStatusToApproved(
        preparedPlan.capabilityId,
        domainId,
        String(target.rawEntity?.entity_type || viewId || target.category || "")
      );

      if (!shouldMutateStatus) {
        // Record execution proof receipt without falsifying business entity status
        persistDrafts(drafts.filter((d) => d.id !== target.id));

        setGovernanceFeedback({
          tone: "success",
          message: reconciliationId
            ? `Reconciled and verified via Hermes execution plane. Plan: ${preparedPlan.id} · Receipt: ${reconciliationId} (Record status preserved as ${target.status}; capability does not mutate business status to Approved).`
            : `Reconciled and verified via Hermes execution plane. Plan: ${preparedPlan.id} (Record status preserved as ${target.status}).`,
          receiptId: reconciliationId,
        });
        setReviewModalOpen(false);
        setPreparedPlan(null);
        refreshWorkProjectionSurface(router);
        return;
      }

      // The refreshed projection owns business status. A receipt must never
      // become a permanent local overlay over later server changes.
      persistDrafts(drafts.filter((d) => d.id !== target.id));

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
        message: `Governance/Hermes execution plane unreachable (${err?.message || "network error"}). Consequential approval withheld.`,
      });
    } finally {
      setGovernanceSubmitting(false);
    }
  }, [preparedPlan, planTargetId, allRecords, selectedId, requestedEntityId, domainId, viewId, drafts, persistDrafts, router]);

  // Selected hero item
  const selectedRecord = useMemo<OperationalRecord | null>(() => {
    if (allRecords.length === 0) return null;
    return allRecords.find((r) => r.id === selectedId) ?? null;
  }, [allRecords, selectedId]);

  // Filtered table records
  const filteredRecords = useMemo<OperationalRecord[]>(() => {
    return allRecords.filter((r) => {
      const matchSearch =
        !search ||
        r.title.toLowerCase().includes(search.toLowerCase()) ||
        r.owner.toLowerCase().includes(search.toLowerCase()) ||
        r.id.toLowerCase().includes(search.toLowerCase());
      const matchStatus = !statusFilter || r.status.toLowerCase() === statusFilter.toLowerCase();
      return matchSearch && matchStatus;
    });
  }, [allRecords, search, statusFilter]);

  // Computed Segmented KPI Metrics (Truthful computation from authentic records and projection summary)
  const computedKpis = useMemo<OperationalKPI[]>(() => {
    const totalCount = allRecords.length;
    const reviewCount = allRecords.filter((r) =>
      (r.status || "").toLowerCase().includes("review") || (r.status || "").toLowerCase().includes("pending")
    ).length;
    const criticalSignals = Array.isArray(projData?.signals)
      ? projData.signals.filter((s: any) => s.severity === "critical" || s.severity === "high").length
      : 0;

    if (kpis && kpis.length > 0) {
      return kpis.map((kpi) => resolveOperationalKpi(kpi, projData));
    }

    return [
      { id: "kpi-1", label: `Total ${viewTitle}`, value: totalCount > 0 ? `${totalCount}` : "—", subtext: "Spine tracked", highlight: true },
      { id: "kpi-2", label: "Needs Review", value: totalCount > 0 ? `${reviewCount} pending` : "—", subtext: "Action required" },
      { id: "kpi-3", label: "Attention Signals", value: criticalSignals > 0 ? `${criticalSignals} critical` : (status?.state === "live" ? "0 critical" : "—"), subtext: "Lineage verified" },
      { id: "kpi-4", label: "Readiness State", value: projData?.summary?.readinessScore != null ? `${projData.summary.readinessScore}%` : (status?.state === "live" ? "Live" : "—"), subtext: "Fabric state" },
    ];
  }, [allRecords, projData, status, kpis, viewTitle]);

  const attentionSignals = Array.isArray(projData?.signals)
    ? projData.signals.filter((signal: { severity?: string; acknowledged?: boolean }) =>
        !signal.acknowledged && (signal.severity === "critical" || signal.severity === "high"))
    : [];

  // Live formatted date
  const dateFormatted = useMemo(() => {
    return new Intl.DateTimeFormat("en-GB", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date());
  }, []);

  // -------------------------------------------------------------------------
  // RENDER LIFECYCLE GUARDS (Strictly after all hooks have executed)
  // -------------------------------------------------------------------------

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center p-8 text-[var(--iw-text-muted)]">
        <div className="flex flex-col items-center gap-2">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--iw-primary)] border-t-transparent" />
          <p className="text-sm font-medium text-[var(--iw-text-primary)]">Loading {viewTitle} from Spine Context...</p>
        </div>
      </div>
    );
  }

  if (status?.state === "unauthorized") {
    return (
      <div className="flex h-full flex-col items-center justify-center p-8 text-center bg-[var(--iw-bg-primary)]">
        <ShieldAlert className="w-10 h-10 text-amber-600 mb-2" />
        <h2 className="text-lg font-bold text-[var(--iw-text-primary)]">Access Denied</h2>
        <p className="text-xs text-[var(--iw-text-muted)] mt-1 max-w-md">
          Your current session claims do not have authorized access to the {domainLabel} — {viewTitle} projection.
        </p>
      </div>
    );
  }

  if (status?.state === "unavailable") {
    return (
      <div className="flex h-full flex-col items-center justify-center p-8 text-center bg-[var(--iw-bg-primary)]">
        <AlertCircle className="w-10 h-10 text-[var(--iw-text-muted)] mb-2" />
        <h2 className="text-lg font-bold text-[var(--iw-text-primary)]">Projection Unavailable</h2>
        <p className="text-xs text-[var(--iw-text-muted)] mt-1 max-w-md">
          The {domainLabel} projection is currently unavailable or awaiting capability configuration.
        </p>
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // MAIN VIEW
  // -------------------------------------------------------------------------

  return (
    <div className="flex h-full flex-col overflow-y-auto bg-[var(--iw-bg-primary)] text-[var(--iw-text-primary)]">
      {/* 1. Header with Breadcrumbs & Live Date */}
      <div className="sticky top-0 z-20 border-b border-[var(--iw-border)] bg-white px-6 py-4 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--iw-primary)] uppercase tracking-wider">
              <span>Work</span>
              <span>/</span>
              <span>{domainLabel}</span>
              <span>/</span>
              <span className="text-[var(--iw-text-primary)]">{viewTitle}</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-[var(--iw-text-primary)] mt-1">{viewTitle}</h1>
            <p className="text-sm text-[var(--iw-text-secondary)] mt-0.5">{viewDescription}</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden lg:flex items-center gap-2 text-xs font-medium text-[var(--iw-text-muted)] bg-[var(--iw-bg-primary)] px-3 py-1.5 rounded-lg border border-[var(--iw-border)]">
              <Clock className="w-3.5 h-3.5 text-[var(--iw-primary)]" />
              <span>{dateFormatted}</span>
            </div>
            <button
              type="button"
              onClick={() => setIsCreatingNew(true)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--iw-primary)] text-white hover:bg-[var(--iw-primary-hover)] font-medium text-sm px-4 py-2 transition-colors shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>New {viewTitle.slice(-1) === "s" ? viewTitle.slice(0, -1) : viewTitle}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6 max-w-7xl w-full mx-auto">
        {/* Governance Feedback Banner */}
        {governanceFeedback && (
          <div
            className={cn(
              "p-4 rounded-xl border flex items-start justify-between gap-3 text-xs transition-all",
              governanceFeedback.tone === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                : governanceFeedback.tone === "error"
                ? "bg-red-50 border-red-200 text-red-900"
                : "bg-blue-50 border-blue-200 text-blue-900"
            )}
          >
            <div className="flex items-center gap-2">
              {governanceFeedback.tone === "success" ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : governanceFeedback.tone === "error" ? (
                <ShieldAlert className="w-4 h-4 text-red-600 shrink-0" />
              ) : (
                <RefreshCw className="w-4 h-4 text-blue-600 shrink-0 animate-spin" />
              )}
              <span>{governanceFeedback.message}</span>
            </div>
            <button
              onClick={() => setGovernanceFeedback(null)}
              className="text-[var(--iw-text-muted)] hover:text-[var(--iw-text-primary)]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* 2. High-Contrast Segmented KPI Pill Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {computedKpis.map((kpi) => (
            <div
              key={kpi.id}
              className={cn(
                "p-4 rounded-xl border bg-white shadow-sm flex flex-col justify-between transition-all",
                kpi.highlight ? "border-[var(--iw-primary)] ring-1 ring-[var(--iw-primary)]/20" : "border-[var(--iw-border)]"
              )}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--iw-text-muted)]">{kpi.label}</span>
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-bold tracking-tight text-[var(--iw-text-primary)]">{kpi.value}</span>
                {kpi.subtext && <span className="text-xs text-[var(--iw-text-muted)]">{kpi.subtext}</span>}
              </div>
            </div>
          ))}
        </div>

        {/* 3. Hero "Needs Attention / Decision" Card */}
        {selectedRecord ? (
          <div className="rounded-xl border border-[var(--iw-border)] bg-white p-6 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b border-[var(--iw-bg-sunken)] pb-4">
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-[var(--iw-primary-soft)] text-[var(--iw-primary)] uppercase tracking-wide">
                    {selectedRecord.category || viewTitle}
                  </span>
                  <span className="text-xs font-mono text-[var(--iw-text-muted)]">{selectedRecord.id}</span>

                  {selectedRecord.isDraft && (
                    <span className="text-xs font-medium px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
                      Local Draft
                    </span>
                  )}

                  {selectedRecord.governanceReceipt && (
                    <span className="text-xs font-medium px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                      Receipt: {selectedRecord.governanceReceipt}
                    </span>
                  )}

                  <div className="relative inline-block">
                    {isAuthoritativeStatus(selectedRecord.status) ? (
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border",
                          getStatusBadge(selectedRecord.status).badgeClass
                        )}
                      >
                        <Lock className="w-3 h-3" />
                        <span>{selectedRecord.status}</span>
                      </span>
                    ) : (
                      <select
                        value={selectedRecord.status}
                        onChange={(e) => handleUpdateStatus(selectedRecord.id, e.target.value as OperationalStatus)}
                        aria-label="Operational status selector"
                        className={cn(
                          "text-xs font-semibold px-2.5 py-1 rounded-full border cursor-pointer focus:outline-none focus:ring-2 focus:ring-[var(--iw-primary)] transition-all",
                          getStatusBadge(selectedRecord.status).badgeClass
                        )}
                      >
                        {CLIENT_EDITABLE_STATUSES.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>

                {isEditingHero ? (
                  <div className="space-y-2 pt-2">
                    <input
                      type="text"
                      value={selectedRecord.title}
                      onChange={(e) => {
                        const val = e.target.value;
                        persistDrafts(
                          drafts.map((d) => (d.id === selectedRecord.id ? { ...d, title: val } : d))
                        );
                      }}
                      className="w-full text-lg font-bold border border-[var(--iw-primary)] rounded-lg px-3 py-1.5 focus:outline-none"
                    />
                    <textarea
                      value={selectedRecord.summary ?? ""}
                      onChange={(e) => {
                        const val = e.target.value;
                        persistDrafts(
                          drafts.map((d) => (d.id === selectedRecord.id ? { ...d, summary: val } : d))
                        );
                      }}
                      className="w-full text-sm border border-[var(--iw-border-strong)] rounded-lg px-3 py-2 focus:outline-none focus:border-[var(--iw-primary)]"
                      rows={2}
                    />
                    <button
                      onClick={() => setIsEditingHero(false)}
                      className="text-xs font-semibold px-3 py-1.5 bg-[var(--iw-primary)] text-white rounded-lg hover:bg-[var(--iw-primary-hover)]"
                    >
                      Save changes
                    </button>
                  </div>
                ) : (
                  <>
                    <h2 className="text-lg font-bold text-[var(--iw-text-primary)] pt-1">{selectedRecord.title}</h2>
                    <p className="text-sm text-[var(--iw-text-secondary)]">
                      {selectedRecord.summary || `Operational context item assigned to ${selectedRecord.owner}.`}
                    </p>
                  </>
                )}
              </div>

              <div className="flex items-center gap-2 self-start">
                <button
                  onClick={() => setIsEditingHero(!isEditingHero)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--iw-text-secondary)] hover:text-[var(--iw-text-primary)] px-3 py-1.5 rounded-lg border border-[var(--iw-border)] hover:bg-[var(--iw-bg-primary)] transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>{isEditingHero ? "Close" : "Edit"}</span>
                </button>
                <button
                  onClick={() => handlePreparePlan(selectedRecord)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--iw-primary)] hover:text-[var(--iw-primary-hover)] px-3 py-1.5 rounded-lg border border-[var(--iw-primary)]/30 bg-[var(--iw-primary-soft)] hover:bg-[#D8ECFF] transition-colors"
                >
                  <FileCheck className="w-3.5 h-3.5" />
                  <span>Review plan</span>
                </button>
                <button
                  onClick={() => setEvidenceModalOpen(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--iw-text-secondary)] hover:text-[var(--iw-text-primary)] px-3 py-1.5 rounded-lg border border-[var(--iw-border)] hover:bg-[var(--iw-bg-primary)] transition-colors"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>View evidence</span>
                </button>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--iw-text-muted)]">
              <div className="flex items-center gap-6 flex-wrap">
                <div className="flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-[var(--iw-primary)]" />
                  <span>Owner: <strong className="text-[var(--iw-text-primary)]">{selectedRecord.owner}</strong></span>
                </div>
                {selectedRecord.date && (
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[var(--iw-primary)]" />
                    <span>Due: <strong className="text-[var(--iw-text-primary)]">{selectedRecord.date}</strong></span>
                  </div>
                )}
                {selectedRecord.amount && (
                  <div className="flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-[var(--iw-spine)]" />
                    <span>Value: <strong className="text-[var(--iw-text-primary)]">{selectedRecord.amount}</strong></span>
                  </div>
                )}
              </div>

              {!isAuthoritativeStatus(selectedRecord.status) && (
                <button
                  disabled={
                    governanceSubmitting ||
                    isPreparingPlan ||
                    !resolveRegisteredCapability(
                      selectedRecord.capabilityId ||
                      (selectedRecord.rawEntity as any)?.capability_id ||
                      (selectedRecord.rawEntity as any)?.capabilityRef ||
                      (selectedRecord.rawEntity as any)?.metadata?.capability_id,
                      activatedCapabilities
                    )
                  }
                  onClick={() => {
                    if (preparedPlan) {
                      setReviewModalOpen(true);
                    } else {
                      handlePreparePlan(selectedRecord);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--iw-spine)] hover:bg-[#168a6d] text-white font-medium px-3.5 py-1.5 transition-colors disabled:opacity-50"
                >
                  {isPreparingPlan || governanceSubmitting ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {isPreparingPlan
                      ? "Preparing Plan..."
                      : preparedPlan
                      ? `Review & Approve (${preparedPlan.id})`
                      : "Prepare Plan"}
                  </span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <section className="rounded-xl border border-[var(--iw-border)] bg-white px-5 py-10 sm:px-8" data-testid="empty-workspace-3-slots">
            <div className="mx-auto flex max-w-lg flex-col items-center text-center">
              <FileText aria-hidden="true" className="mb-4 size-8 text-[var(--iw-primary)]" />
              <h2 className="text-xl font-semibold text-[var(--iw-text-primary)]">Shared Workbench Context</h2>
              <p className="mt-1 text-sm font-medium text-[var(--iw-text-primary)]">No items in {viewTitle}</p>
              <p className="mt-2 max-w-prose text-sm leading-6 text-[var(--iw-text-secondary)]">
                Clean default workspace ready for operational charter, evidence feeds, and governance policies.
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsCreatingNew(true)}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[var(--iw-primary)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--iw-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--iw-primary)] focus-visible:ring-offset-2"
                >
                  <Plus aria-hidden="true" className="size-4" />
                  Create draft
                </button>
                <button
                  type="button"
                  onClick={() => setIsCreatingNew(true)}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[var(--iw-primary)] px-4 py-2 text-sm font-semibold text-[var(--iw-primary)] hover:bg-[var(--iw-primary-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--iw-primary)] focus-visible:ring-offset-2"
                >
                  Create draft {viewTitle}
                </button>
              </div>
            </div>
            {attentionSignals.length > 0 && (
              <div role="status" className="mx-auto mt-6 flex max-w-2xl flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                <span>{attentionSignals.length} {attentionSignals.length === 1 ? "signal needs" : "signals need"} attention</span>
                <Link href="/workspace/inbox" className="inline-flex min-h-10 items-center rounded-md font-semibold underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700">Review signals</Link>
              </div>
            )}
            <div className="mx-auto mt-8 grid max-w-5xl gap-4 text-left text-sm md:grid-cols-3">
              <div data-testid="context-slot-goal" className="rounded-lg border border-[var(--iw-border)] p-4">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-semibold">GOAL Slot</h3>
                  <button type="button" onClick={() => setIsEditingGoal(!isEditingGoal)} className="min-h-10 rounded-md px-2 font-medium text-[var(--iw-primary)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--iw-primary)]">
                    {isEditingGoal ? "Done" : "Edit"}
                  </button>
                </div>
                <p className="mt-1 text-xs text-[var(--iw-text-muted)]">Operational intent, domain objective, target outcome.</p>
                {isEditingGoal ? (
                  <textarea aria-label="Local workspace goal" value={viewGoal} onChange={(e) => persistViewGoal(e.target.value)} rows={3} className="mt-2 w-full rounded-lg border border-[var(--iw-border-strong)] bg-white p-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--iw-primary)]" />
                ) : <p className="mt-2 break-words leading-6 text-[var(--iw-text-secondary)]">{viewGoal}</p>}
                <p className="mt-2 text-xs text-[var(--iw-text-muted)]">Status: Operational Charter</p>
                <p className="text-xs font-medium text-[var(--iw-spine)]">Active</p>
              </div>
              <div data-testid="context-slot-evidence" className="rounded-lg border border-[var(--iw-border)] p-4">
                <h3 className="font-semibold">EVIDENCE Slot</h3>
                <p className="mt-1 text-xs text-[var(--iw-text-muted)]">Spine entity anchors, telemetry feeds, or capability sources.</p>
                <p className="mt-2 leading-6 text-[var(--iw-text-secondary)]">No evidence sources bound yet. Attach an authorized capability or record.</p>
                <button type="button" className="mt-3 min-h-10 rounded-md border border-[var(--iw-border-strong)] px-3 text-xs font-semibold text-[var(--iw-text-primary)]">Attach Evidence</button>
                <p className="mt-2 text-xs text-[var(--iw-text-muted)]">Telemetry Feeds: 0</p>
                <p className="text-xs font-medium text-[var(--iw-warning-text)]">Unbound</p>
              </div>
              <div data-testid="context-slot-control" className="rounded-lg border border-[var(--iw-border)] p-4">
                <h3 className="font-semibold">CONTROL Slot</h3>
                <p className="mt-1 text-xs font-semibold text-[var(--iw-text-primary)]">Rule R12</p>
                <p className="mt-1 text-xs text-[var(--iw-text-muted)]">Governance policies, SLA alerts, and execution approvals.</p>
                <p className="mt-2 leading-6 text-[var(--iw-text-secondary)]">Default: Consequential actions require explicit approval.</p>
                <p className="mt-2 text-xs text-[var(--iw-text-muted)]">Policy Gate: Human-in-the-Loop</p>
                <p className="text-xs font-medium text-[var(--iw-spine)]">Enforced</p>
              </div>
            </div>
            <div data-testid="context-slot-proposals" className="mx-auto mt-4 max-w-5xl rounded-lg border border-dashed border-[var(--iw-border-strong)] p-4 text-left">
              <h3 className="font-semibold text-[var(--iw-text-primary)]">Spine Twin · Pending Proposals</h3>
              <p className="mt-1 text-xs text-[var(--iw-text-muted)]">0 pending proposals</p>
              <p className="mt-2 text-sm leading-6 text-[var(--iw-text-secondary)]">Your AI Twin formulates reviewable action proposals here as operational signals drift.</p>
              <p className="mt-1 text-sm leading-6 text-[var(--iw-text-secondary)]">All consequential write actions require explicit human verification and minted execution tokens.</p>
            </div>
          </section>
        )}

        {/* 4. UI Bakery Interactive Editable Table */}
        <div className="rounded-xl border border-[var(--iw-border)] bg-white shadow-sm overflow-hidden">
          {/* Table Toolbar */}
          <div className="p-4 border-b border-[var(--iw-border)] flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#FAFAFA]">
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
              <input
                type="search"
                placeholder={`Search ${viewTitle.toLowerCase()}...`}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-[var(--iw-border-strong)] rounded-lg focus:outline-none focus:border-[var(--iw-primary)]"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto justify-end flex-wrap">
              <button
                onClick={() => setStatusFilter(null)}
                className={cn(
                  "text-xs px-2.5 py-1 rounded-md font-medium transition-colors",
                  statusFilter === null ? "bg-[var(--iw-navy)] text-white" : "bg-white text-[var(--iw-text-muted)] border border-[var(--iw-border)] hover:bg-[var(--iw-bg-sunken)]"
                )}
              >
                All ({allRecords.length})
              </button>
              <button
                onClick={() => setStatusFilter("Needs your review")}
                className={cn(
                  "text-xs px-2.5 py-1 rounded-md font-medium transition-colors",
                  statusFilter === "Needs your review" ? "bg-[var(--iw-warning-text)] text-white" : "bg-white text-[var(--iw-warning-text)] border border-[#FDE68A] hover:bg-[var(--iw-warning-fill)]"
                )}
              >
                Review
              </button>
              <button
                onClick={() => setStatusFilter("In progress")}
                className={cn(
                  "text-xs px-2.5 py-1 rounded-md font-medium transition-colors",
                  statusFilter === "In progress" ? "bg-[#1E40AF] text-white" : "bg-white text-[#1E40AF] border border-[#BFDBFE] hover:bg-[#DBEAFE]"
                )}
              >
                In Progress
              </button>
              <button
                onClick={() => setStatusFilter("Approved")}
                className={cn(
                  "text-xs px-2.5 py-1 rounded-md font-medium transition-colors",
                  statusFilter === "Approved" ? "bg-[#168a6d] text-white" : "bg-white text-emerald-800 border border-emerald-200 hover:bg-emerald-50"
                )}
              >
                Approved
              </button>
            </div>
          </div>

          {/* Table Container */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[var(--iw-text-primary)]">
              <thead className="bg-[var(--iw-bg-primary)] border-b border-[var(--iw-border)] text-[var(--iw-text-muted)] uppercase font-semibold tracking-wider">
                <tr>
                  {columns.map((col) => (
                    <th
                      key={col.key}
                      className={cn(
                        "py-3 px-4",
                        col.align === "right" ? "text-right" : col.align === "center" ? "text-center" : "text-left"
                      )}
                    >
                      {col.label}
                    </th>
                  ))}
                  <th className="py-3 px-4 w-20 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--iw-bg-sunken)]">
                {filteredRecords.length === 0 ? (
                  <tr>
                    <td colSpan={columns.length + 1} className="py-8 text-center text-[var(--iw-text-muted)]">
                      <div className="flex flex-col items-center justify-center gap-3">
                        <p className="text-xs text-[var(--iw-text-muted)]">
                          {allRecords.length === 0
                            ? `No items recorded for ${viewTitle}.`
                            : "No items matching your criteria."}
                        </p>
                        {allRecords.length === 0 && (
                          <button
                            type="button"
                            onClick={() => setIsCreatingNew(true)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--iw-primary)] text-white text-xs font-semibold px-3 py-1.5 hover:bg-[var(--iw-primary-hover)] transition-colors shadow-sm"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add new {viewTitle} record</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredRecords.map((row) => (
                    <tr
                      key={row.id}
                      onClick={() => selectRecord(row)}
                      className={cn(
                        "hover:bg-[var(--iw-bg-primary)] transition-colors cursor-pointer",
                        selectedId === row.id ? "bg-[var(--iw-primary-soft)]/40 font-medium" : ""
                      )}
                    >
                      {columns.map((col) => {
                        if (col.key === "id") {
                          return (
                            <td key={col.key} className="py-3 px-4 font-mono text-[var(--iw-text-muted)]">
                              <div className="flex items-center gap-1.5">
                                <span>{row.id}</span>
                                {row.isDraft && (
                                  <span className="text-[10px] font-sans px-1.5 py-0.2 rounded bg-amber-50 text-amber-700 border border-amber-200">
                                    Draft
                                  </span>
                                )}
                              </div>
                            </td>
                          );
                        }

                        if (col.key === "title") {
                          return (
                            <td key={col.key} className="py-3 px-4">
                              <div className="font-semibold text-[var(--iw-text-primary)]">{row.title}</div>
                              {row.category && <div className="text-[11px] text-[var(--iw-text-muted)]">{row.category}</div>}
                            </td>
                          );
                        }

                        if (col.key === "status") {
                          return (
                            <td key={col.key} className="py-3 px-4" onClick={(e) => e.stopPropagation()}>
                              {isAuthoritativeStatus(row.status) ? (
                                <span
                                  className={cn(
                                    "inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border",
                                    getStatusBadge(row.status).badgeClass
                                  )}
                                >
                                  <Lock className="w-2.5 h-2.5" />
                                  <span>{row.status}</span>
                                </span>
                              ) : (
                                <select
                                  value={row.status}
                                  onChange={(e) => handleUpdateStatus(row.id, e.target.value as OperationalStatus)}
                                  aria-label={`Status for ${row.title}`}
                                  className={cn(
                                    "text-xs font-semibold px-2 py-0.5 rounded-full border cursor-pointer focus:outline-none focus:ring-1 focus:ring-[var(--iw-primary)] transition-all",
                                    getStatusBadge(row.status).badgeClass
                                  )}
                                >
                                  {CLIENT_EDITABLE_STATUSES.map((opt) => (
                                    <option key={opt.id} value={opt.id}>
                                      {opt.label}
                                    </option>
                                  ))}
                                </select>
                              )}
                            </td>
                          );
                        }

                        if (col.key === "owner") {
                          return (
                            <td key={col.key} className="py-3 px-4 text-[var(--iw-text-secondary)]">
                              {row.owner}
                            </td>
                          );
                        }

                        if (col.key === "date") {
                          return (
                            <td key={col.key} className="py-3 px-4 text-[var(--iw-text-muted)]">
                              {row.date || "—"}
                            </td>
                          );
                        }

                        if (col.key === "amount") {
                          return (
                            <td key={col.key} className="py-3 px-4 font-medium text-[var(--iw-text-primary)]">
                              {row.amount || "—"}
                            </td>
                          );
                        }

                        const cellVal = (row as any)[col.key] ?? row.rawEntity?.[col.key] ?? "—";
                        return (
                          <td key={col.key} className="py-3 px-4 text-[var(--iw-text-secondary)]">
                            {String(cellVal)}
                          </td>
                        );
                      })}

                      <td className="py-3 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                        {row.isDraft ? (
                          <button
                            onClick={() => handleDeleteDraft(row.id)}
                            title="Delete draft"
                            className="p-1 text-[#94A3B8] hover:text-red-600 rounded hover:bg-red-50 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        ) : (
                          <span className="text-[10px] text-[#94A3B8] uppercase">Spine</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="px-4 py-3 bg-[var(--iw-bg-primary)] border-t border-[var(--iw-border)] flex items-center justify-between text-xs text-[var(--iw-text-muted)]">
            <span>Showing {filteredRecords.length} of {allRecords.length} items</span>
            <span className="font-mono text-[11px]">Tenant: {tenantId}</span>
          </div>
        </div>
      </div>

      {/* Review Plan Modal */}
      {reviewModalOpen && selectedRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl border border-[var(--iw-border)] space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--iw-bg-sunken)] pb-3">
              <div className="flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-[var(--iw-primary)]" />
                <h3 className="text-base font-bold text-[var(--iw-text-primary)]">Review Capability Plan</h3>
              </div>
              <button onClick={() => setReviewModalOpen(false)} className="text-[var(--iw-text-muted)] hover:text-[var(--iw-text-primary)]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs text-[var(--iw-text-secondary)]">
              <p>
                <strong>Target:</strong> {selectedRecord.title} ({selectedRecord.id})
              </p>
              <p>
                <strong>Registered Capability:</strong>{" "}
                {resolveRegisteredCapability(
                  selectedRecord.capabilityId ||
                  (selectedRecord.rawEntity as any)?.capability_id ||
                  (selectedRecord.rawEntity as any)?.capabilityRef ||
                  (selectedRecord.rawEntity as any)?.metadata?.capability_id,
                  activatedCapabilities
                ) || (
                  <span className="text-amber-700 font-medium">None registered (Action withheld)</span>
                )}
              </p>

              {/* Validation errors if required execution inputs are missing */}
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
              {preparedPlan && (
                <div className="rounded-lg bg-[var(--iw-bg-primary)] p-3 border border-[var(--iw-border)] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[var(--iw-text-primary)]">Server Plan ID:</span>
                    <span className="font-mono bg-blue-50 text-[var(--iw-primary)] px-2 py-0.5 rounded font-semibold text-[11px]">
                      {preparedPlan.id}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-medium text-[var(--iw-text-secondary)]">Target Provider:</span>
                    <span className="font-mono text-[var(--iw-text-primary)]">{preparedPlan.provider}</span>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-medium text-[var(--iw-text-secondary)]">Governance Risk:</span>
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
                      <pre className="text-[10px] font-mono text-[#334155] bg-white p-2 rounded border border-[var(--iw-border)] whitespace-pre-wrap overflow-x-auto max-h-32">
                        {JSON.stringify(preparedPlan.review, null, 2)}
                      </pre>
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

              {/* Governance notice when no plan is prepared yet */}
              {!preparedPlan && planValidationErrors.length === 0 && (
                <div className="rounded-lg bg-[var(--iw-bg-primary)] p-3 border border-[var(--iw-border)] space-y-1">
                  <p className="font-semibold text-[var(--iw-text-primary)]">Governance Notice:</p>
                  <p className="text-[11px]">
                    Consequential changes require an immutable execution plan validated by One Access and Govern prior to Hermes execution.
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--iw-bg-sunken)]">
              <button
                onClick={() => setReviewModalOpen(false)}
                className="px-3.5 py-1.5 rounded-lg border border-[var(--iw-border-strong)] text-xs font-semibold text-[var(--iw-text-secondary)] hover:bg-[var(--iw-bg-primary)]"
              >
                Close
              </button>
              {!isAuthoritativeStatus(selectedRecord.status) && (
                <>
                  {!preparedPlan ? (
                    <button
                      disabled={
                        isPreparingPlan ||
                        !resolveRegisteredCapability(
                          selectedRecord.capabilityId ||
                          (selectedRecord.rawEntity as any)?.capability_id ||
                          (selectedRecord.rawEntity as any)?.capabilityRef ||
                          (selectedRecord.rawEntity as any)?.metadata?.capability_id,
                          activatedCapabilities
                        )
                      }
                      onClick={() => handlePreparePlan(selectedRecord)}
                      className="px-4 py-1.5 rounded-lg bg-[var(--iw-primary)] text-white text-xs font-semibold hover:bg-[var(--iw-primary-hover)] disabled:opacity-50"
                    >
                      {isPreparingPlan ? "Preparing Plan..." : "Prepare Plan"}
                    </button>
                  ) : (
                    <button
                      disabled={governanceSubmitting}
                      onClick={() => handleApprovePreparedPlan(selectedRecord)}
                      className="px-4 py-1.5 rounded-lg bg-[var(--iw-primary)] text-white text-xs font-semibold hover:bg-[var(--iw-primary-hover)] disabled:opacity-50"
                    >
                      {governanceSubmitting
                        ? "Approving..."
                        : isCanaryCapability(preparedPlan.capabilityId)
                        ? "Execute Canary Probe"
                        : "Approve & Execute Plan"}
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* View Evidence Modal (Truthful signals & provenance — zero synthetic claims) */}
      {evidenceModalOpen && selectedRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl border border-[var(--iw-border)] space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--iw-bg-sunken)] pb-3">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-[var(--iw-primary)]" />
                <h3 className="text-base font-bold text-[var(--iw-text-primary)]">Evidence & Lineage Trace</h3>
              </div>
              <button onClick={() => setEvidenceModalOpen(false)} className="text-[var(--iw-text-muted)] hover:text-[var(--iw-text-primary)]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs text-[var(--iw-text-secondary)]">
              <p>Record ID: <strong className="font-mono">{selectedRecord.id}</strong></p>

              {/* Authentic signals if present */}
              {Array.isArray(projData?.signals) &&
              projData.signals.filter((s: any) => s.entity_id === selectedRecord.id).length > 0 ? (
                <div className="space-y-2">
                  {projData.signals
                    .filter((s: any) => s.entity_id === selectedRecord.id)
                    .map((s: any, idx: number) => (
                      <div key={idx} className="p-3 bg-[var(--iw-bg-primary)] border border-[var(--iw-border)] rounded-lg">
                        <div className="flex items-center justify-between font-semibold text-[var(--iw-text-primary)]">
                          <span>{s.title || "Spine Signal"}</span>
                          <span className="text-[10px] text-[var(--iw-text-muted)]">{s.created_at || "Observed"}</span>
                        </div>
                        <p className="mt-1 text-[var(--iw-text-muted)]">{s.description}</p>
                        <span className="inline-block mt-2 text-[10px] px-2 py-0.5 rounded bg-blue-50 text-[var(--iw-primary)] font-medium">
                          Severity: {s.severity}
                        </span>
                      </div>
                    ))}
                </div>
              ) : selectedRecord.rawEntity?.provenance ? (
                <div className="p-3 bg-[var(--iw-bg-primary)] border border-[var(--iw-border)] rounded-lg">
                  <div className="font-semibold text-[var(--iw-text-primary)]">Source System Provenance</div>
                  <p className="mt-1 text-[var(--iw-text-muted)]">
                    Tool: {(selectedRecord.rawEntity.provenance as any).source_tool_name || "Authorized Provider"}
                  </p>
                  <p className="text-[10px] text-[var(--iw-text-muted)] mt-1">
                    Synced: {(selectedRecord.rawEntity.provenance as any).synced_at || "Recent"}
                  </p>
                </div>
              ) : (
                <div className="p-4 bg-[var(--iw-bg-primary)] border border-dashed border-[var(--iw-border-strong)] rounded-lg text-center text-[var(--iw-text-muted)]">
                  <p className="font-medium text-[var(--iw-text-primary)]">No external lineage recorded</p>
                  <p className="text-[11px] mt-1">
                    This item was created as a workspace draft or has not yet completed reconciliation with an upstream capability.
                  </p>
                </div>
              )}
            </div>
            <div className="flex justify-end pt-2 border-t border-[var(--iw-bg-sunken)]">
              <button
                onClick={() => setEvidenceModalOpen(false)}
                className="px-4 py-1.5 rounded-lg bg-[var(--iw-navy)] text-white text-xs font-semibold hover:bg-[#021F42]"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Item Creation Dialog */}
      {isCreatingNew && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <form onSubmit={handleCreateDraft} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-[var(--iw-border)] space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--iw-bg-sunken)] pb-3">
              <h3 className="text-base font-bold text-[var(--iw-text-primary)]">Create New {viewTitle} Draft</h3>
              <button type="button" onClick={() => setIsCreatingNew(false)} className="text-[var(--iw-text-muted)] hover:text-[var(--iw-text-primary)]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-[var(--iw-text-primary)] mb-1">Title / Name</label>
                <input
                  type="text"
                  required
                  placeholder="Enter title..."
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full border border-[var(--iw-border-strong)] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[var(--iw-primary)]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[var(--iw-text-primary)] mb-1">Owner</label>
                <input
                  type="text"
                  value={newOwner}
                  onChange={(e) => setNewOwner(e.target.value)}
                  className="w-full border border-[var(--iw-border-strong)] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[var(--iw-primary)]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[var(--iw-text-primary)] mb-1">Due / Target Date</label>
                <input
                  type="date"
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  className="w-full border border-[var(--iw-border-strong)] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[var(--iw-primary)]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[var(--iw-text-primary)] mb-1">Amount / Value (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. £10,000 or $12,500"
                  value={newAmount}
                  onChange={(e) => setNewAmount(e.target.value)}
                  className="w-full border border-[var(--iw-border-strong)] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[var(--iw-primary)]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[var(--iw-text-primary)] mb-1">Category / Group</label>
                <input
                  type="text"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full border border-[var(--iw-border-strong)] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[var(--iw-primary)]"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--iw-bg-sunken)]">
              <button
                type="button"
                onClick={() => setIsCreatingNew(false)}
                className="px-3.5 py-1.5 rounded-lg border border-[var(--iw-border-strong)] text-xs font-semibold text-[var(--iw-text-secondary)] hover:bg-[var(--iw-bg-primary)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-[var(--iw-primary)] text-white text-xs font-semibold hover:bg-[var(--iw-primary-hover)]"
              >
                Save Local Draft
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
