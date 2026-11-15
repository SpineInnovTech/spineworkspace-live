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
import { useAuthenticatedUser } from "@/lib/hooks/use-authenticated-user";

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

function readJSON<T>(key: string, fallback: T): T {
  try { const raw = typeof window !== "undefined" ? localStorage.getItem(key) : null; return raw ? (JSON.parse(raw) as T) : fallback; }
  catch { return fallback; }
}
function writeJSON(key: string, value: unknown) {
  try { if (typeof window !== "undefined") localStorage.setItem(key, JSON.stringify(value)); } catch { /* quota */ }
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
  const { user: authUser } = useAuthenticatedUser();
  const userId = authUser?.userId || (authUser as any)?.id || (authUser as any)?.sub || null;
  const tenantId = authUser?.tenantId || null;
  const workspaceId = authUser?.workspaceId || (authUser as any)?.workspace_id || null;

  // Principal-Scoped Local Storage Prefix (Strict tenant + workspace + user isolation)
  const storagePrefix = useMemo(() => {
    if (!tenantId || !userId || !workspaceId) return null;
    return `iw_legal_v1_${tenantId}_${workspaceId}_${userId}`;
  }, [tenantId, workspaceId, userId]);

  const overridesKey = storagePrefix ? `${storagePrefix}_overrides` : null;
  const outboxKey = storagePrefix ? `${storagePrefix}_outbox` : null;
  const notesKey = storagePrefix ? `${storagePrefix}_notes` : null;

  const [overrides, setOverrides] = useState<Record<string, Partial<LegalContractRecord>>>({});
  const [notes, setNotes] = useState<Record<string, LegalNote[]>>({});
  const [pendingSync, setPendingSync] = useState(0);

  useEffect(() => {
    if (!storagePrefix || !overridesKey || !notesKey || !outboxKey) {
      setOverrides({});
      setNotes({});
      setPendingSync(0);
      return;
    }
    setOverrides(readJSON(overridesKey, {}));
    setNotes(readJSON(notesKey, {}));
    setPendingSync(readJSON<unknown[]>(outboxKey, []).length);
  }, [storagePrefix, overridesKey, notesKey, outboxKey]);

  useEffect(() => {
    if (!outboxKey) return;
    (async () => {
      const queue = readJSON<{ entityId: string; patch: Partial<LegalContractRecord>; attempts: number }[]>(outboxKey, []);
      if (!queue.length) return;
      const remaining: typeof queue = [];
      for (const m of queue) {
        try { await apiFetch(`/api/v1/pipeline/entity/${m.entityId}`, { method: "PATCH", body: m.patch }, `LegalSync(${m.entityId})`); }
        catch { remaining.push({ ...m, attempts: m.attempts + 1 }); }
      }
      writeJSON(outboxKey, remaining);
      setPendingSync(remaining.length);
    })();
  }, [outboxKey]);

  const updateContract = useCallback((id: string, patch: Partial<LegalContractRecord>) => {
    setOverrides((prev) => {
      const next = { ...prev, [id]: { ...prev[id], ...patch } };
      if (overridesKey) writeJSON(overridesKey, next);
      return next;
    });
    if (outboxKey) {
      const queue = readJSON<{ entityId: string; patch: Partial<LegalContractRecord>; attempts: number }[]>(outboxKey, []);
      queue.push({ entityId: id, patch, attempts: 0 });
      writeJSON(outboxKey, queue);
      setPendingSync(queue.length);
    }
  }, [overridesKey, outboxKey]);

  const logNote = useCallback((id: string, summary: string) => {
    setNotes((prev) => {
      const next = { ...prev, [id]: [...(prev[id] ?? []), { id: `${id}-n${Date.now()}`, ts: new Date().toISOString(), summary }] };
      if (notesKey) writeJSON(notesKey, next);
      return next;
    });
  }, [notesKey]);

  const contracts = useMemo(() => (remote ?? []).map((c) => ({ ...c, ...(overrides[c.id] ?? {}) })), [remote, overrides]);

  return { contracts, isLoading, error: error ? String(error) : null, pendingSync,
    updateContract, logNote, notesFor: (id: string) => notes[id] ?? [], refetch: () => void refetch() };
}
