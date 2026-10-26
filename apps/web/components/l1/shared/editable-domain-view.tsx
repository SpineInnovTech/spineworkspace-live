"use client";

/**
 * EditableDomainView — High-fidelity UI Bakery-style editable operational view engine.
 *
 * Implements:
 * 1. Breadcrumb + live Date/Time header with search and action buttons.
 * 2. High-contrast Segmented KPI Pill Bar with brand design tokens (#0176D3, #032D60, #1BA784, #E8E8E9, rounded-xl).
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
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  ExternalLink,
  FileCheck,
  FileText,
  Filter,
  Lock,
  MoreHorizontal,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Tag,
  Target,
  Trash2,
  User,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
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
  { id: "Needs your review", label: "Needs your review", badgeClass: "bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]" },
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
  domainId,
  domainLabel,
  viewId,
  viewTitle,
  viewDescription,
  kpis,
  initialRecords = [],
  heroRecord: initialHero,
  columns = [
    { key: "id", label: "ID", align: "left" },
    { key: "title", label: "Name / Title", align: "left" },
    { key: "status", label: "Status", align: "left" },
    { key: "owner", label: "Owner", align: "left" },
    { key: "date", label: "Due / Date", align: "left" },
  ],
}: EditableDomainViewProps) {
  const router = useRouter();

  // 1. Projection Hydration Hook
  const { data: projData, loading, status } = useHydrateProjection<any>(domainId);

  // 2. Authentication and Tenant Context
  const { user: authUser } = useAuthenticatedUser();
  const userId = authUser?.userId || (authUser as any)?.id || (authUser as any)?.sub || null;
  const tenantId = authUser?.tenantId || (projData as any)?.workbench?.tenant_id || null;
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
  const [drafts, setDrafts] = useState<OperationalRecord[]>([]);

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
          setDrafts(parsed);
          return;
        }
      }
    } catch {
      // ignore storage parse error
    }
    setDrafts([]);
  }, [outboxStorageKey]);

  // Save drafts to principal-scoped localStorage
  const persistDrafts = useCallback((nextDrafts: OperationalRecord[]) => {
    setDrafts(nextDrafts);
    if (typeof window === "undefined" || !outboxStorageKey) return;
    try {
      localStorage.setItem(outboxStorageKey, JSON.stringify(nextDrafts));
    } catch {
      // ignore storage write error
    }
  }, [outboxStorageKey]);

  // 5. Live Entities from Authorized Projection Data (Zero synthetic fixture data)
  const liveEntities = useMemo<OperationalRecord[]>(() => {
    if (!projData) return [];

    const viewKey = viewId.toLowerCase().replace(/[^a-z0-9]/g, "_");
    let rawList: any[] = [];

    if (Array.isArray(projData[viewKey]) && projData[viewKey].length > 0) {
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
          !["signals", "capabilities", "timeline", "relationships", "actions", "memory", "governance", "summary"].includes(k) &&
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
        amount: ent.metadata?.amount ? String(ent.metadata.amount) : (ent.amount ? String(ent.amount) : undefined),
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
  const [selectedId, setSelectedId] = useState<string>("");

  useEffect(() => {
    if (allRecords.length > 0 && (!selectedId || !allRecords.some((r) => r.id === selectedId))) {
      setSelectedId(allRecords[0].id);
    }
  }, [allRecords, selectedId]);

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
    setSelectedId(draftId);
    setIsCreatingNew(false);
    setNewTitle("");
    setNewAmount("");
  }, [newTitle, newOwner, newDate, newCategory, newAmount, viewTitle, drafts, persistDrafts]);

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
      allRecords[0];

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
        const updated: OperationalRecord = {
          ...target,
          governanceReceipt: reconciliationId,
          isDraft: false,
        };
        persistDrafts([updated, ...drafts.filter((d) => d.id !== target.id)]);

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

      // Authentic business capability: update record status to Approved
      const updated: OperationalRecord = {
        ...target,
        status: "Approved",
        governanceReceipt: reconciliationId,
        isDraft: false,
      };
      persistDrafts([updated, ...drafts.filter((d) => d.id !== target.id)]);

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
  }, [preparedPlan, allRecords, domainId, viewId, drafts, persistDrafts, router]);

  // Backward-compatible trigger: prepares plan and opens review modal
  const handleApproveAndExecute = useCallback(async (record: OperationalRecord) => {
    await handlePreparePlan(record);
  }, [handlePreparePlan]);

  // Selected hero item
  const selectedRecord = useMemo<OperationalRecord | null>(() => {
    if (allRecords.length === 0) return null;
    return allRecords.find((r) => r.id === selectedId) ?? allRecords[0] ?? null;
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
      return kpis.map((kpi, idx) => {
        let val = "—";
        let sub = "Awaiting projection";

        if (totalCount > 0 || status?.state === "live") {
          if (idx === 0) {
            val = `${totalCount}`;
            sub = "Spine context tracked";
          } else if (idx === 1) {
            val = `${reviewCount} pending`;
            sub = "Action required";
          } else if (idx === 2) {
            val = criticalSignals > 0 ? `${criticalSignals} critical` : "0 critical";
            sub = "Attention signals";
          } else {
            val = projData?.summary?.readinessScore != null
              ? `${projData.summary.readinessScore}%`
              : (status?.state === "live" ? "Live" : "—");
            sub = "Fabric readiness";
          }
        }

        return {
          ...kpi,
          value: val,
          subtext: sub,
          trendValue: undefined, // no invented trends
        };
      });
    }

    return [
      { id: "kpi-1", label: `Total ${viewTitle}`, value: totalCount > 0 ? `${totalCount}` : "—", subtext: "Spine tracked", highlight: true },
      { id: "kpi-2", label: "Needs Review", value: totalCount > 0 ? `${reviewCount} pending` : "—", subtext: "Action required" },
      { id: "kpi-3", label: "Attention Signals", value: criticalSignals > 0 ? `${criticalSignals} critical` : (status?.state === "live" ? "0 critical" : "—"), subtext: "Lineage verified" },
      { id: "kpi-4", label: "Readiness State", value: projData?.summary?.readinessScore != null ? `${projData.summary.readinessScore}%` : (status?.state === "live" ? "Live" : "—"), subtext: "Fabric state" },
    ];
  }, [allRecords, projData, status, kpis, viewTitle]);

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
      <div className="flex h-full items-center justify-center p-8 text-[#64748B]">
        <div className="flex flex-col items-center gap-2">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#0176D3] border-t-transparent" />
          <p className="text-sm font-medium text-[#032D60]">Loading {viewTitle} from Spine Context...</p>
        </div>
      </div>
    );
  }

  if (status?.state === "unauthorized") {
    return (
      <div className="flex h-full flex-col items-center justify-center p-8 text-center bg-[#F3F6F9]">
        <ShieldAlert className="w-10 h-10 text-amber-600 mb-2" />
        <h2 className="text-lg font-bold text-[#032D60]">Access Denied</h2>
        <p className="text-xs text-[#64748B] mt-1 max-w-md">
          Your current session claims do not have authorized access to the {domainLabel} — {viewTitle} projection.
        </p>
      </div>
    );
  }

  if (status?.state === "unavailable") {
    return (
      <div className="flex h-full flex-col items-center justify-center p-8 text-center bg-[#F3F6F9]">
        <AlertCircle className="w-10 h-10 text-[#64748B] mb-2" />
        <h2 className="text-lg font-bold text-[#032D60]">Projection Unavailable</h2>
        <p className="text-xs text-[#64748B] mt-1 max-w-md">
          The {domainLabel} projection is currently unavailable or awaiting capability configuration.
        </p>
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // MAIN VIEW
  // -------------------------------------------------------------------------

  return (
    <div className="flex h-full flex-col overflow-y-auto bg-[#F3F6F9] text-[#032D60]">
      {/* 1. Header with Breadcrumbs & Live Date */}
      <div className="sticky top-0 z-20 border-b border-[#E8E8E9] bg-white px-6 py-4 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0176D3] uppercase tracking-wider">
              <span>Work</span>
              <span>/</span>
              <span>{domainLabel}</span>
              <span>/</span>
              <span className="text-[#032D60]">{viewTitle}</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-[#032D60] mt-1">{viewTitle}</h1>
            <p className="text-sm text-[#475569] mt-0.5">{viewDescription}</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden lg:flex items-center gap-2 text-xs font-medium text-[#64748B] bg-[#F8FAFC] px-3 py-1.5 rounded-lg border border-[#E2E8F0]">
              <Clock className="w-3.5 h-3.5 text-[#0176D3]" />
              <span>{dateFormatted}</span>
            </div>
            <button
              onClick={() => setIsCreatingNew(true)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0176D3] text-white hover:bg-[#0162B1] font-medium text-sm px-4 py-2 transition-colors shadow-sm"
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
              className="text-[#64748B] hover:text-[#032D60]"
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
                kpi.highlight ? "border-[#0176D3] ring-1 ring-[#0176D3]/20" : "border-[#E8E8E9]"
              )}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">{kpi.label}</span>
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-bold tracking-tight text-[#032D60]">{kpi.value}</span>
                {kpi.subtext && <span className="text-xs text-[#64748B]">{kpi.subtext}</span>}
              </div>
            </div>
          ))}
        </div>

        {/* 3. Hero "Needs Attention / Decision" Card */}
        {selectedRecord ? (
          <div className="rounded-xl border border-[#E8E8E9] bg-white p-6 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b border-[#F1F5F9] pb-4">
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-[#EAF4FF] text-[#0176D3] uppercase tracking-wide">
                    {selectedRecord.category || viewTitle}
                  </span>
                  <span className="text-xs font-mono text-[#64748B]">{selectedRecord.id}</span>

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
                          "text-xs font-semibold px-2.5 py-1 rounded-full border cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#0176D3] transition-all",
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
                      className="w-full text-lg font-bold border border-[#0176D3] rounded-lg px-3 py-1.5 focus:outline-none"
                    />
                    <textarea
                      value={selectedRecord.summary ?? ""}
                      onChange={(e) => {
                        const val = e.target.value;
                        persistDrafts(
                          drafts.map((d) => (d.id === selectedRecord.id ? { ...d, summary: val } : d))
                        );
                      }}
                      className="w-full text-sm border border-[#CBD5E1] rounded-lg px-3 py-2 focus:outline-none focus:border-[#0176D3]"
                      rows={2}
                    />
                    <button
                      onClick={() => setIsEditingHero(false)}
                      className="text-xs font-semibold px-3 py-1.5 bg-[#0176D3] text-white rounded-lg hover:bg-[#0162B1]"
                    >
                      Save changes
                    </button>
                  </div>
                ) : (
                  <>
                    <h2 className="text-lg font-bold text-[#032D60] pt-1">{selectedRecord.title}</h2>
                    <p className="text-sm text-[#475569]">
                      {selectedRecord.summary || `Operational context item assigned to ${selectedRecord.owner}.`}
                    </p>
                  </>
                )}
              </div>

              <div className="flex items-center gap-2 self-start">
                <button
                  onClick={() => setIsEditingHero(!isEditingHero)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569] hover:text-[#032D60] px-3 py-1.5 rounded-lg border border-[#E2E8F0] hover:bg-[#F8FAFC] transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>{isEditingHero ? "Close" : "Edit"}</span>
                </button>
                <button
                  onClick={() => handlePreparePlan(selectedRecord)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0176D3] hover:text-[#0162B1] px-3 py-1.5 rounded-lg border border-[#0176D3]/30 bg-[#EAF4FF] hover:bg-[#D8ECFF] transition-colors"
                >
                  <FileCheck className="w-3.5 h-3.5" />
                  <span>Review plan</span>
                </button>
                <button
                  onClick={() => setEvidenceModalOpen(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569] hover:text-[#032D60] px-3 py-1.5 rounded-lg border border-[#E2E8F0] hover:bg-[#F8FAFC] transition-colors"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>View evidence</span>
                </button>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 text-xs text-[#64748B]">
              <div className="flex items-center gap-6 flex-wrap">
                <div className="flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-[#0176D3]" />
                  <span>Owner: <strong className="text-[#032D60]">{selectedRecord.owner}</strong></span>
                </div>
                {selectedRecord.date && (
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#0176D3]" />
                    <span>Due: <strong className="text-[#032D60]">{selectedRecord.date}</strong></span>
                  </div>
                )}
                {selectedRecord.amount && (
                  <div className="flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-[#1BA784]" />
                    <span>Value: <strong className="text-[#032D60]">{selectedRecord.amount}</strong></span>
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
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#1BA784] hover:bg-[#168a6d] text-white font-medium px-3.5 py-1.5 transition-colors disabled:opacity-50"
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
          <div className="rounded-xl border border-[#CBD5E1] bg-white p-6 shadow-sm space-y-5" data-testid="empty-workspace-3-slots">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F1F5F9] pb-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#0176D3]">Shared Workbench Context</span>
                <h2 className="text-lg font-bold text-[#032D60] mt-0.5">No items in {viewTitle}</h2>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Clean default workspace ready for operational charter, evidence feeds, and governance policies.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsCreatingNew(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0176D3] text-white text-xs font-semibold px-4 py-2 hover:bg-[#0162B1] transition-colors self-start sm:self-auto shrink-0 shadow-sm"
              >
                <Plus className="w-4 h-4" />
                <span>Create draft {viewTitle}</span>
              </button>
            </div>

            {/* 3-Slot Grid: GOAL / EVIDENCE / CONTROL */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Slot 1: GOAL */}
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 flex flex-col justify-between" data-testid="context-slot-goal">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#032D60]">
                      <Target className="w-4 h-4 text-[#0176D3]" />
                      <span>GOAL Slot</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsEditingGoal(!isEditingGoal)}
                      className="text-[11px] font-semibold text-[#0176D3] hover:underline"
                    >
                      {isEditingGoal ? "Done" : "Edit"}
                    </button>
                  </div>
                  <p className="text-[11px] text-[#64748B]">
                    Operational intent, domain objective, target outcome.
                  </p>
                  {isEditingGoal ? (
                    <textarea
                      value={viewGoal}
                      onChange={(e) => persistViewGoal(e.target.value)}
                      rows={3}
                      className="w-full text-xs border border-[#0176D3] rounded-lg p-2 bg-white focus:outline-none"
                      placeholder="Define operational intent and domain goal..."
                    />
                  ) : (
                    <p className="text-xs text-[#1E293B] bg-white p-2.5 rounded-lg border border-[#E2E8F0] min-h-[60px] leading-relaxed">
                      {viewGoal}
                    </p>
                  )}
                </div>
                <div className="mt-3 pt-2 border-t border-[#E2E8F0] flex items-center justify-between text-[10px] text-[#64748B]">
                  <span>Status: Operational Charter</span>
                  <span className="font-mono text-emerald-600 font-semibold">Active</span>
                </div>
              </div>

              {/* Slot 2: EVIDENCE */}
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 flex flex-col justify-between" data-testid="context-slot-evidence">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#032D60]">
                      <FileText className="w-4 h-4 text-[#1BA784]" />
                      <span>EVIDENCE Slot</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEvidenceModalOpen(true)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0176D3] hover:underline"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Attach Evidence</span>
                    </button>
                  </div>
                  <p className="text-[11px] text-[#64748B]">
                    Spine entity anchors, telemetry feeds, or capability sources.
                  </p>
                  <div className="text-xs text-[#64748B] bg-white p-2.5 rounded-lg border border-[#E2E8F0] min-h-[60px] flex items-center justify-center text-center">
                    No evidence sources bound yet. Attach an authorized capability or record.
                  </div>
                </div>
                <div className="mt-3 pt-2 border-t border-[#E2E8F0] flex items-center justify-between text-[10px] text-[#64748B]">
                  <span>Telemetry Feeds: 0</span>
                  <span className="font-mono text-slate-500">Unbound</span>
                </div>
              </div>

              {/* Slot 3: CONTROL */}
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 flex flex-col justify-between" data-testid="context-slot-control">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#032D60]">
                      <ShieldCheck className="w-4 h-4 text-purple-600" />
                      <span>CONTROL Slot</span>
                    </div>
                    <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200">
                      Rule R12
                    </span>
                  </div>
                  <p className="text-[11px] text-[#64748B]">
                    Governance policies, SLA alerts, and execution approvals.
                  </p>
                  <div className="text-xs text-[#1E293B] bg-white p-2.5 rounded-lg border border-[#E2E8F0] min-h-[60px] flex items-center">
                    Default: Consequential actions require explicit approval.
                  </div>
                </div>
                <div className="mt-3 pt-2 border-t border-[#E2E8F0] flex items-center justify-between text-[10px] text-[#64748B]">
                  <span>Policy Gate: Human-in-the-Loop</span>
                  <span className="font-mono text-purple-700 font-semibold">Enforced</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 4. UI Bakery Interactive Editable Table */}
        <div className="rounded-xl border border-[#E8E8E9] bg-white shadow-sm overflow-hidden">
          {/* Table Toolbar */}
          <div className="p-4 border-b border-[#E8E8E9] flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#FAFAFA]">
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
              <input
                type="search"
                placeholder={`Search ${viewTitle.toLowerCase()}...`}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#0176D3]"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto justify-end flex-wrap">
              <button
                onClick={() => setStatusFilter(null)}
                className={cn(
                  "text-xs px-2.5 py-1 rounded-md font-medium transition-colors",
                  statusFilter === null ? "bg-[#032D60] text-white" : "bg-white text-[#64748B] border border-[#E2E8F0] hover:bg-[#F1F5F9]"
                )}
              >
                All ({allRecords.length})
              </button>
              <button
                onClick={() => setStatusFilter("Needs your review")}
                className={cn(
                  "text-xs px-2.5 py-1 rounded-md font-medium transition-colors",
                  statusFilter === "Needs your review" ? "bg-[#92400E] text-white" : "bg-white text-[#92400E] border border-[#FDE68A] hover:bg-[#FEF3C7]"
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
            <table className="w-full text-left text-xs text-[#032D60]">
              <thead className="bg-[#F8FAFC] border-b border-[#E8E8E9] text-[#64748B] uppercase font-semibold tracking-wider">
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
              <tbody className="divide-y divide-[#F1F5F9]">
                {filteredRecords.length === 0 ? (
                  <tr>
                    <td colSpan={columns.length + 1} className="py-8 text-center text-[#64748B]">
                      <div className="flex flex-col items-center justify-center gap-3">
                        <p className="text-xs text-[#64748B]">
                          {allRecords.length === 0
                            ? `No items recorded for ${viewTitle}.`
                            : "No items matching your criteria."}
                        </p>
                        {allRecords.length === 0 && (
                          <button
                            type="button"
                            onClick={() => setIsCreatingNew(true)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0176D3] text-white text-xs font-semibold px-3 py-1.5 hover:bg-[#0162B1] transition-colors shadow-sm"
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
                      onClick={() => setSelectedId(row.id)}
                      className={cn(
                        "hover:bg-[#F8FAFC] transition-colors cursor-pointer",
                        selectedId === row.id ? "bg-[#EAF4FF]/40 font-medium" : ""
                      )}
                    >
                      {columns.map((col) => {
                        if (col.key === "id") {
                          return (
                            <td key={col.key} className="py-3 px-4 font-mono text-[#64748B]">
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
                              <div className="font-semibold text-[#032D60]">{row.title}</div>
                              {row.category && <div className="text-[11px] text-[#64748B]">{row.category}</div>}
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
                                    "text-xs font-semibold px-2 py-0.5 rounded-full border cursor-pointer focus:outline-none focus:ring-1 focus:ring-[#0176D3] transition-all",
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
                            <td key={col.key} className="py-3 px-4 text-[#475569]">
                              {row.owner}
                            </td>
                          );
                        }

                        if (col.key === "date") {
                          return (
                            <td key={col.key} className="py-3 px-4 text-[#64748B]">
                              {row.date || "—"}
                            </td>
                          );
                        }

                        if (col.key === "amount") {
                          return (
                            <td key={col.key} className="py-3 px-4 font-medium text-[#032D60]">
                              {row.amount || "—"}
                            </td>
                          );
                        }

                        const cellVal = (row as any)[col.key] ?? row.rawEntity?.[col.key] ?? "—";
                        return (
                          <td key={col.key} className="py-3 px-4 text-[#475569]">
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

          <div className="px-4 py-3 bg-[#F8FAFC] border-t border-[#E8E8E9] flex items-center justify-between text-xs text-[#64748B]">
            <span>Showing {filteredRecords.length} of {allRecords.length} items</span>
            <span className="font-mono text-[11px]">Tenant: {tenantId}</span>
          </div>
        </div>

        {/* 5. Contextual Slot: Spine Twin · Pending Proposals */}
        <div className="rounded-xl border border-[#E8E8E9] bg-white p-5 shadow-sm space-y-3" data-testid="twin-pending-proposals-slot">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#0176D3]" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#032D60]">
                Spine Twin · Pending Proposals
              </h3>
            </div>
            <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
              0 pending proposals
            </span>
          </div>
          <p className="text-xs text-[#64748B] leading-relaxed">
            Your AI Twin formulates reviewable action proposals here as operational signals drift or when you assign domain workflows. All consequential write actions require explicit human verification and minted execution tokens.
          </p>
        </div>
      </div>

      {/* Review Plan Modal */}
      {reviewModalOpen && selectedRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl border border-[#E8E8E9] space-y-4">
            <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-3">
              <div className="flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-[#0176D3]" />
                <h3 className="text-base font-bold text-[#032D60]">Review Capability Plan</h3>
              </div>
              <button onClick={() => setReviewModalOpen(false)} className="text-[#64748B] hover:text-[#032D60]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs text-[#475569]">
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
                <div className="rounded-lg bg-[#F8FAFC] p-3 border border-[#E2E8F0] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#032D60]">Server Plan ID:</span>
                    <span className="font-mono bg-blue-50 text-[#0176D3] px-2 py-0.5 rounded font-semibold text-[11px]">
                      {preparedPlan.id}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-medium text-[#475569]">Target Provider:</span>
                    <span className="font-mono text-[#032D60]">{preparedPlan.provider}</span>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-medium text-[#475569]">Governance Risk:</span>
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
                    <div className="pt-2 border-t border-[#E2E8F0]">
                      <p className="font-semibold text-[#032D60] mb-1 text-[11px]">Execution Review Parameters:</p>
                      <pre className="text-[10px] font-mono text-[#334155] bg-white p-2 rounded border border-[#E2E8F0] whitespace-pre-wrap overflow-x-auto max-h-32">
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
                <div className="rounded-lg bg-[#F8FAFC] p-3 border border-[#E2E8F0] space-y-1">
                  <p className="font-semibold text-[#032D60]">Governance Notice:</p>
                  <p className="text-[11px]">
                    Consequential changes require an immutable execution plan validated by One Access and Govern prior to Hermes execution.
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#F1F5F9]">
              <button
                onClick={() => setReviewModalOpen(false)}
                className="px-3.5 py-1.5 rounded-lg border border-[#CBD5E1] text-xs font-semibold text-[#475569] hover:bg-[#F8FAFC]"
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
                      className="px-4 py-1.5 rounded-lg bg-[#0176D3] text-white text-xs font-semibold hover:bg-[#0162B1] disabled:opacity-50"
                    >
                      {isPreparingPlan ? "Preparing Plan..." : "Prepare Plan"}
                    </button>
                  ) : (
                    <button
                      disabled={governanceSubmitting}
                      onClick={() => handleApprovePreparedPlan(selectedRecord)}
                      className="px-4 py-1.5 rounded-lg bg-[#0176D3] text-white text-xs font-semibold hover:bg-[#0162B1] disabled:opacity-50"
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
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl border border-[#E8E8E9] space-y-4">
            <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-3">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#0176D3]" />
                <h3 className="text-base font-bold text-[#032D60]">Evidence & Lineage Trace</h3>
              </div>
              <button onClick={() => setEvidenceModalOpen(false)} className="text-[#64748B] hover:text-[#032D60]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs text-[#475569]">
              <p>Record ID: <strong className="font-mono">{selectedRecord.id}</strong></p>

              {/* Authentic signals if present */}
              {Array.isArray(projData?.signals) &&
              projData.signals.filter((s: any) => s.entity_id === selectedRecord.id).length > 0 ? (
                <div className="space-y-2">
                  {projData.signals
                    .filter((s: any) => s.entity_id === selectedRecord.id)
                    .map((s: any, idx: number) => (
                      <div key={idx} className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg">
                        <div className="flex items-center justify-between font-semibold text-[#032D60]">
                          <span>{s.title || "Spine Signal"}</span>
                          <span className="text-[10px] text-[#64748B]">{s.created_at || "Observed"}</span>
                        </div>
                        <p className="mt-1 text-[#64748B]">{s.description}</p>
                        <span className="inline-block mt-2 text-[10px] px-2 py-0.5 rounded bg-blue-50 text-[#0176D3] font-medium">
                          Severity: {s.severity}
                        </span>
                      </div>
                    ))}
                </div>
              ) : selectedRecord.rawEntity?.provenance ? (
                <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg">
                  <div className="font-semibold text-[#032D60]">Source System Provenance</div>
                  <p className="mt-1 text-[#64748B]">
                    Tool: {(selectedRecord.rawEntity.provenance as any).source_tool_name || "Authorized Provider"}
                  </p>
                  <p className="text-[10px] text-[#64748B] mt-1">
                    Synced: {(selectedRecord.rawEntity.provenance as any).synced_at || "Recent"}
                  </p>
                </div>
              ) : (
                <div className="p-4 bg-[#F8FAFC] border border-dashed border-[#CBD5E1] rounded-lg text-center text-[#64748B]">
                  <p className="font-medium text-[#032D60]">No external lineage recorded</p>
                  <p className="text-[11px] mt-1">
                    This item was created as a workspace draft or has not yet completed reconciliation with an upstream capability.
                  </p>
                </div>
              )}
            </div>
            <div className="flex justify-end pt-2 border-t border-[#F1F5F9]">
              <button
                onClick={() => setEvidenceModalOpen(false)}
                className="px-4 py-1.5 rounded-lg bg-[#032D60] text-white text-xs font-semibold hover:bg-[#021F42]"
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
          <form onSubmit={handleCreateDraft} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-[#E8E8E9] space-y-4">
            <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-3">
              <h3 className="text-base font-bold text-[#032D60]">Create New {viewTitle} Draft</h3>
              <button type="button" onClick={() => setIsCreatingNew(false)} className="text-[#64748B] hover:text-[#032D60]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-[#032D60] mb-1">Title / Name</label>
                <input
                  type="text"
                  required
                  placeholder="Enter title..."
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full border border-[#CBD5E1] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#0176D3]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#032D60] mb-1">Owner</label>
                <input
                  type="text"
                  value={newOwner}
                  onChange={(e) => setNewOwner(e.target.value)}
                  className="w-full border border-[#CBD5E1] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#0176D3]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#032D60] mb-1">Due / Target Date</label>
                <input
                  type="date"
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  className="w-full border border-[#CBD5E1] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#0176D3]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#032D60] mb-1">Amount / Value (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. £10,000 or $12,500"
                  value={newAmount}
                  onChange={(e) => setNewAmount(e.target.value)}
                  className="w-full border border-[#CBD5E1] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#0176D3]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#032D60] mb-1">Category / Group</label>
                <input
                  type="text"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full border border-[#CBD5E1] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#0176D3]"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#F1F5F9]">
              <button
                type="button"
                onClick={() => setIsCreatingNew(false)}
                className="px-3.5 py-1.5 rounded-lg border border-[#CBD5E1] text-xs font-semibold text-[#475569] hover:bg-[#F8FAFC]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-[#0176D3] text-white text-xs font-semibold hover:bg-[#0162B1]"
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
