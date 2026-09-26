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
}

export interface DecisionNote { id: string; ts: string; summary: string; }

const OVERRIDES_KEY = "iw_founderops_local_v1";
const OUTBOX_KEY = "iw_founderops_outbox_v1";
const NOTES_KEY = "iw_founderops_notes_v1";

function readJSON<T>(key: string, fallback: T): T {
  try { const raw = localStorage.getItem(key); return raw ? (JSON.parse(raw) as T) : fallback; }
  catch { return fallback; }
}
function writeJSON(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* quota */ }
}

export const DECISION_STATE_LABELS: Record<DecisionState, string> = {
  PREPARED: "Prepared", AWAITING_APPROVAL: "Awaiting approval", APPROVED: "Approved",
  BLOCKED: "Blocked", EXECUTED: "Executed", VERIFIED: "Verified",
};

export function decisionBadgeClass(state: DecisionState): string {
  switch (state) {
    case "PREPARED": return "bg-blue-500/10 text-blue-600 dark:text-blue-400";
    case "AWAITING_APPROVAL": return "bg-iw-gold-pale/70 text-iw-gold";
    case "APPROVED": return "bg-primary/10 text-primary";
    case "BLOCKED": return "bg-red-500/10 text-red-600 dark:text-red-400";
    case "EXECUTED": return "bg-iw-forest-mid/15 text-iw-forest-mid";
    case "VERIFIED": return "bg-iw-forest-mid/10 text-iw-forest-mid";
  }
}

export function useDecisions() {
  const { data: remote, isLoading, error, refetch } = useSpineEntities<DecisionRecord>("decision");
  const [overrides, setOverrides] = useState<Record<string, Partial<DecisionRecord>>>(() => readJSON(OVERRIDES_KEY, {}));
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
    setOverrides((prev) => { const next = { ...prev, [id]: { ...prev[id], ...patch } }; writeJSON(OVERRIDES_KEY, next); return next; });
    const queue = readJSON<{ entityId: string; patch: Partial<DecisionRecord>; attempts: number }[]>(OUTBOX_KEY, []);
    queue.push({ entityId: id, patch, attempts: 0 });
    writeJSON(OUTBOX_KEY, queue);
    setPendingSync(queue.length);
  }, []);

  const logNote = useCallback((id: string, summary: string) => {
    setNotes((prev) => {
      const next = { ...prev, [id]: [...(prev[id] ?? []), { id: `${id}-n${Date.now()}`, ts: new Date().toISOString(), summary }] };
      writeJSON(NOTES_KEY, next);
      return next;
    });
  }, []);

  const decisions = useMemo(() => (remote ?? []).map((d) => ({ ...d, ...(overrides[d.id] ?? {}) })), [remote, overrides]);

  return { decisions, isLoading, error: error ? String(error) : null, pendingSync,
    updateDecision, logNote, notesFor: (id: string) => notes[id] ?? [], refetch: () => void refetch() };
}
