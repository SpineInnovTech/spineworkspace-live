/**
 * Legal — Contract-pipeline data layer (L1 Work Surface)
 *
 * READ:  Spine via useSpineEntities("contract")
 * WRITE: Local-first outbox, sync out to the gateway asynchronously.
 *
 * Field names mirror LegalContract in packages/spine-schema (account-anchored).
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import { apiFetch } from "@/lib/api-client";
import { useSpineEntities } from "@/hooks/use-spine-entities";

export type ContractStatus = "DRAFT" | "PENDING_REVIEW" | "ACTIVE" | "EXPIRED" | "TERMINATED";
export type RiskLevel = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export interface LegalContractRecord {
  id: string;
  contract_name: string;
  contract_type: string;
  status: ContractStatus;
  effective_date: string | null;
  end_date: string | null;
  renewal_date: string | null;
  auto_renew: boolean;
  total_value: number | null;
  risk_level: RiskLevel | null;
  owner_id: string | null;
  account_id: string | null;
  account_name?: string;
  updated_at?: string;
}

export interface LegalNote { id: string; ts: string; summary: string; }

const OVERRIDES_KEY = "iw_legal_local_v1";
const OUTBOX_KEY = "iw_legal_outbox_v1";
const NOTES_KEY = "iw_legal_notes_v1";

function readJSON<T>(key: string, fallback: T): T {
  try { const raw = localStorage.getItem(key); return raw ? (JSON.parse(raw) as T) : fallback; }
  catch { return fallback; }
}
function writeJSON(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* quota */ }
}

export const CONTRACT_STATUS_LABELS: Record<ContractStatus, string> = {
  DRAFT: "Draft", PENDING_REVIEW: "Pending review", ACTIVE: "Active", EXPIRED: "Expired", TERMINATED: "Terminated",
};

export function contractBadgeClass(status: ContractStatus): string {
  switch (status) {
    case "DRAFT": return "bg-muted text-muted-foreground";
    case "PENDING_REVIEW": return "bg-iw-gold-pale/70 text-iw-gold";
    case "ACTIVE": return "bg-iw-forest-mid/10 text-iw-forest-mid";
    case "EXPIRED": return "bg-red-500/10 text-red-600 dark:text-red-400";
    case "TERMINATED": return "bg-muted/60 text-muted-foreground";
  }
}

export function riskBadgeClass(risk: RiskLevel | null): string {
  switch (risk) {
    case "CRITICAL": return "bg-red-500/10 text-red-600 dark:text-red-400";
    case "HIGH": return "bg-orange-500/10 text-orange-600 dark:text-orange-400";
    case "MEDIUM": return "bg-iw-gold-pale/70 text-iw-gold";
    default: return "bg-muted text-muted-foreground";
  }
}

export function useLegalContracts() {
  const { data: remote, isLoading, error, refetch } = useSpineEntities<LegalContractRecord>("contract");
  const [overrides, setOverrides] = useState<Record<string, Partial<LegalContractRecord>>>(() => readJSON(OVERRIDES_KEY, {}));
  const [notes, setNotes] = useState<Record<string, LegalNote[]>>(() => readJSON(NOTES_KEY, {}));
  const [pendingSync, setPendingSync] = useState(() => readJSON<unknown[]>(OUTBOX_KEY, []).length);

  useEffect(() => {
    (async () => {
      const queue = readJSON<{ entityId: string; patch: Partial<LegalContractRecord>; attempts: number }[]>(OUTBOX_KEY, []);
      if (!queue.length) return;
      const remaining: typeof queue = [];
      for (const m of queue) {
        try { await apiFetch(`/api/v1/pipeline/entity/${m.entityId}`, { method: "PATCH", body: m.patch }, `LegalSync(${m.entityId})`); }
        catch { remaining.push({ ...m, attempts: m.attempts + 1 }); }
      }
      writeJSON(OUTBOX_KEY, remaining);
      setPendingSync(remaining.length);
    })();
  }, []);

  const updateContract = useCallback((id: string, patch: Partial<LegalContractRecord>) => {
    setOverrides((prev) => { const next = { ...prev, [id]: { ...prev[id], ...patch } }; writeJSON(OVERRIDES_KEY, next); return next; });
    const queue = readJSON<{ entityId: string; patch: Partial<LegalContractRecord>; attempts: number }[]>(OUTBOX_KEY, []);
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

  const contracts = useMemo(() => (remote ?? []).map((c) => ({ ...c, ...(overrides[c.id] ?? {}) })), [remote, overrides]);

  return { contracts, isLoading, error: error ? String(error) : null, pendingSync,
    updateContract, logNote, notesFor: (id: string) => notes[id] ?? [], refetch: () => void refetch() };
}
