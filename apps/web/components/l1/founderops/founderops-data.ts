/**
 * Founder Ops — Decision-queue data layer (L1 Work Surface)
 *
 * READ:  Spine via useSpineEntities("decision")
 * WRITE: Local-first outbox, sync out to the gateway asynchronously.
 *
 * States follow the visual spec's governance vocabulary: prepared,
 * awaiting approval, executed, verified — plus blocked. A decision never
 * renders as executed before its execution record exists.
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import { apiFetch } from "@/lib/api-client";
import { useSpineEntities } from "@/hooks/use-spine-entities";

export type DecisionState = "PREPARED" | "AWAITING_APPROVAL" | "APPROVED" | "BLOCKED" | "EXECUTED" | "VERIFIED";

export interface DecisionRecord {
  id: string;
  title: string;
  summary: string | null;
  goal: string | null;
  business_area: string | null;
  owner: string | null;
  state: DecisionState;
  due_date: string | null;
  evidence_count?: number;
  account_id: string | null;
  updated_at?: string;
  evidence?: Array<{ id: string; title: string; source: string; updated_at: string; url?: string }>;
}

export interface DecisionNote { id: string; ts: string; summary: string; }

const OVERRIDES_KEY = "iw_founderops_local_v1";
const CUSTOM_KEY = "iw_founderops_custom_v1";
const DELETED_KEY = "iw_founderops_deleted_v1";
const OUTBOX_KEY = "iw_founderops_outbox_v1";
const NOTES_KEY = "iw_founderops_notes_v1";

export const CANONICAL_FOUNDER_DECISIONS: DecisionRecord[] = [
  {
    id: "WK-024",
    title: "Prepare the first customer pilot",
    summary: "Define and approve the pilot access plan so we can invite the pilot team and start the engagement with the right permissions and safeguards.",
    goal: "Launch the customer pilot",
    business_area: "Customer Growth",
    owner: "Nirmal",
    state: "AWAITING_APPROVAL",
    due_date: "2026-09-26",
    evidence_count: 2,
    account_id: "acc_design_partner_zero",
    updated_at: "2026-09-26T09:05:00Z",
    evidence: [
      { id: "ev-1", title: "Pilot brief", source: "Google Docs", updated_at: "Updated 09:05" },
      { id: "ev-2", title: "Access review", source: "Drive", updated_at: "Updated 08:52" },
    ],
  },
  {
    id: "WK-025",
    title: "Resolve onboarding blocker",
    summary: "Remove blocker to keep pilot on track",
    goal: "Launch the customer pilot",
    business_area: "Customer Growth",
    owner: "Nirmal",
    state: "PREPARED",
    due_date: "2026-09-28",
    evidence_count: 1,
    account_id: "acc_design_partner_zero",
    updated_at: "2026-09-26T08:30:00Z",
    evidence: [
      { id: "ev-3", title: "Onboarding audit", source: "Notion", updated_at: "Updated 08:30" },
    ],
  },
  {
    id: "WK-026",
    title: "Prepare renewal review",
    summary: "Summarise renewal options and risks",
    goal: "Customer Retention & Expansion",
    business_area: "Customer Success",
    owner: "Nirmal",
    state: "PREPARED",
    due_date: "2026-10-02",
    evidence_count: 2,
    account_id: "acc_enterprise_one",
    updated_at: "2026-09-25T14:10:00Z",
    evidence: [
      { id: "ev-4", title: "Renewal risk assessment", source: "Spine", updated_at: "Updated Yesterday" },
    ],
  },
  {
    id: "WK-027",
    title: "Confirm pilot success criteria",
    summary: "Agree on measurable outcomes with customer",
    goal: "Launch the customer pilot",
    business_area: "Product & Strategy",
    owner: "Nirmal",
    state: "PREPARED",
    due_date: "2026-09-30",
    evidence_count: 2,
    account_id: "acc_design_partner_zero",
    updated_at: "2026-09-26T07:45:00Z",
    evidence: [
      { id: "ev-5", title: "Success criteria doc", source: "Google Docs", updated_at: "Updated 07:45" },
    ],
  },
];

function readJSON<T>(key: string, fallback: T): T {
  try { const raw = typeof window !== "undefined" ? localStorage.getItem(key) : null; return raw ? (JSON.parse(raw) as T) : fallback; }
  catch { return fallback; }
}
function writeJSON(key: string, value: unknown) {
  try { if (typeof window !== "undefined") localStorage.setItem(key, JSON.stringify(value)); } catch { /* quota */ }
}

export const DECISION_STATE_LABELS: Record<DecisionState, string> = {
  PREPARED: "Prepared",
  AWAITING_APPROVAL: "Needs your review",
  APPROVED: "Approved",
  BLOCKED: "Blocked",
  EXECUTED: "Executed",
  VERIFIED: "Verified",
};

export function decisionBadgeClass(state: DecisionState): string {
  switch (state) {
    case "PREPARED": return "bg-blue-500/10 text-blue-600 dark:text-blue-400";
    case "AWAITING_APPROVAL": return "bg-[#FEF3C7] text-[#92400E] dark:bg-amber-950/60 dark:text-amber-300";
    case "APPROVED": return "bg-primary/10 text-primary";
    case "BLOCKED": return "bg-red-500/10 text-red-600 dark:text-red-400";
    case "EXECUTED": return "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400";
    case "VERIFIED": return "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400";
  }
}

export function useDecisions() {
  const { data: remote, isLoading, error, refetch } = useSpineEntities<DecisionRecord>("decision");
  const [overrides, setOverrides] = useState<Record<string, Partial<DecisionRecord>>>(() => readJSON(OVERRIDES_KEY, {}));
  const [customItems, setCustomItems] = useState<DecisionRecord[]>(() => readJSON(CUSTOM_KEY, []));
  const [deletedIds, setDeletedIds] = useState<string[]>(() => readJSON(DELETED_KEY, []));
  const [notes, setNotes] = useState<Record<string, DecisionNote[]>>(() => readJSON(NOTES_KEY, {}));
  const [pendingSync, setPendingSync] = useState(() => readJSON<unknown[]>(OUTBOX_KEY, []).length);

  useEffect(() => {
    (async () => {
      const queue = readJSON<{ entityId: string; patch: Partial<DecisionRecord>; attempts: number }[]>(OUTBOX_KEY, []);
      if (!queue.length) return;
      const remaining: typeof queue = [];
      for (const m of queue) {
        try { await apiFetch(`/api/v1/pipeline/entity/${m.entityId}`, { method: "PATCH", body: m.patch }, `FounderSync(${m.entityId})`); }
        catch { remaining.push({ ...m, attempts: m.attempts + 1 }); }
      }
      writeJSON(OUTBOX_KEY, remaining);
      setPendingSync(remaining.length);
    })();
  }, []);

  const updateDecision = useCallback((id: string, patch: Partial<DecisionRecord>) => {
    setOverrides((prev) => {
      const next = { ...prev, [id]: { ...prev[id], ...patch } };
      writeJSON(OVERRIDES_KEY, next);
      return next;
    });
    setCustomItems((prev) => {
      const next = prev.map((item) => (item.id === id ? { ...item, ...patch } : item));
      writeJSON(CUSTOM_KEY, next);
      return next;
    });
    const queue = readJSON<{ entityId: string; patch: Partial<DecisionRecord>; attempts: number }[]>(OUTBOX_KEY, []);
    queue.push({ entityId: id, patch, attempts: 0 });
    writeJSON(OUTBOX_KEY, queue);
    setPendingSync(queue.length);
  }, []);

  const createDecision = useCallback((record: Omit<DecisionRecord, "id"> & { id?: string }) => {
    const newId = record.id || `WK-0${Math.floor(28 + Math.random() * 70)}`;
    const newRecord: DecisionRecord = {
      ...record,
      id: newId,
      updated_at: new Date().toISOString(),
      evidence_count: record.evidence?.length ?? 0,
    };
    setCustomItems((prev) => {
      const next = [newRecord, ...prev];
      writeJSON(CUSTOM_KEY, next);
      return next;
    });
    const queue = readJSON<{ entityId: string; patch: Partial<DecisionRecord>; attempts: number }[]>(OUTBOX_KEY, []);
    queue.push({ entityId: newId, patch: newRecord, attempts: 0 });
    writeJSON(OUTBOX_KEY, queue);
    setPendingSync(queue.length);
    return newRecord;
  }, []);

  const deleteDecision = useCallback((id: string) => {
    setDeletedIds((prev) => {
      const next = [...prev, id];
      writeJSON(DELETED_KEY, next);
      return next;
    });
    setCustomItems((prev) => {
      const next = prev.filter((item) => item.id !== id);
      writeJSON(CUSTOM_KEY, next);
      return next;
    });
  }, []);

  const logNote = useCallback((id: string, summary: string) => {
    setNotes((prev) => {
      const next = { ...prev, [id]: [...(prev[id] ?? []), { id: `${id}-n${Date.now()}`, ts: new Date().toISOString(), summary }] };
      writeJSON(NOTES_KEY, next);
      return next;
    });
  }, []);

  const decisions = useMemo(() => {
    const baseList = remote && remote.length > 0 ? remote : CANONICAL_FOUNDER_DECISIONS;
    const combined = [...customItems, ...baseList.filter((b) => !customItems.some((c) => c.id === b.id))];
    const nonDeleted = combined.filter((d) => !deletedIds.includes(d.id));
    return nonDeleted.map((d) => ({ ...d, ...(overrides[d.id] ?? {}) }));
  }, [remote, customItems, deletedIds, overrides]);

  return {
    decisions,
    isLoading,
    error: error ? String(error) : null,
    pendingSync,
    updateDecision,
    createDecision,
    deleteDecision,
    logNote,
    notesFor: (id: string) => notes[id] ?? [],
    refetch: () => void refetch(),
  };
}
