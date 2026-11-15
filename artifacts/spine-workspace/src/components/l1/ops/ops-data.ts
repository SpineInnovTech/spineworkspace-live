/**
 * Operations — Incident-command data layer (L1 Work Surface)
 *
 * READ:  Spine via useSpineEntities("incident")
 * WRITE: Local-first outbox, sync out to the gateway asynchronously.
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import { apiFetch } from "@/lib/api-client";
import { useSpineEntities } from "@/hooks/use-spine-entities";
import { useAuthenticatedUser } from "@/lib/hooks/use-authenticated-user";

export type IncidentState = "OPEN" | "ACKNOWLEDGED" | "MITIGATING" | "RESOLVED" | "CLOSED";
export type Severity = "SEV1" | "SEV2" | "SEV3" | "SEV4";

export interface IncidentRecord {
  id: string;
  title: string;
  service: string | null;
  state: IncidentState;
  severity: Severity;
  commander: string | null;
  started_at: string | null;
  account_id: string | null;
  impact?: string | null;
  updated_at?: string;
}

export interface IncidentNote { id: string; ts: string; summary: string; }

function readJSON<T>(key: string, fallback: T): T {
  try { const raw = typeof window !== "undefined" ? localStorage.getItem(key) : null; return raw ? (JSON.parse(raw) as T) : fallback; }
  catch { return fallback; }
}
function writeJSON(key: string, value: unknown) {
  try { if (typeof window !== "undefined") localStorage.setItem(key, JSON.stringify(value)); } catch { /* quota */ }
}

export const INCIDENT_STATE_LABELS: Record<IncidentState, string> = {
  OPEN: "Open", ACKNOWLEDGED: "Acknowledged", MITIGATING: "Mitigating", RESOLVED: "Resolved", CLOSED: "Closed",
};

export function incidentBadgeClass(state: IncidentState): string {
  switch (state) {
    case "OPEN": return "bg-red-500/10 text-red-600 dark:text-red-400";
    case "ACKNOWLEDGED": return "bg-iw-gold-pale/70 text-iw-gold";
    case "MITIGATING": return "bg-blue-500/10 text-blue-600 dark:text-blue-400";
    case "RESOLVED": return "bg-iw-forest-mid/10 text-iw-forest-mid";
    case "CLOSED": return "bg-muted text-muted-foreground";
  }
}

export function severityBadgeClass(sev: Severity): string {
  switch (sev) {
    case "SEV1": return "bg-red-500/10 text-red-600 dark:text-red-400";
    case "SEV2": return "bg-orange-500/10 text-orange-600 dark:text-orange-400";
    case "SEV3": return "bg-iw-gold-pale/70 text-iw-gold";
    case "SEV4": return "bg-muted text-muted-foreground";
  }
}

export function useIncidents() {
  const { data: remote, isLoading, error, refetch } = useSpineEntities<IncidentRecord>("incident");
  const { user: authUser } = useAuthenticatedUser();
  const userId = authUser?.userId || (authUser as any)?.id || (authUser as any)?.sub || null;
  const tenantId = authUser?.tenantId || null;
  const workspaceId = authUser?.workspaceId || (authUser as any)?.workspace_id || null;

  // Principal-Scoped Local Storage Prefix (Strict tenant + workspace + user isolation)
  const storagePrefix = useMemo(() => {
    if (!tenantId || !userId || !workspaceId) return null;
    return `iw_ops_v1_${tenantId}_${workspaceId}_${userId}`;
  }, [tenantId, workspaceId, userId]);

  const overridesKey = storagePrefix ? `${storagePrefix}_overrides` : null;
  const outboxKey = storagePrefix ? `${storagePrefix}_outbox` : null;
  const notesKey = storagePrefix ? `${storagePrefix}_notes` : null;

  const [overrides, setOverrides] = useState<Record<string, Partial<IncidentRecord>>>({});
  const [notes, setNotes] = useState<Record<string, IncidentNote[]>>({});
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
      const queue = readJSON<{ entityId: string; patch: Partial<IncidentRecord>; attempts: number }[]>(outboxKey, []);
      if (!queue.length) return;
      const remaining: typeof queue = [];
      for (const m of queue) {
        try { await apiFetch(`/api/v1/pipeline/entity/${m.entityId}`, { method: "PATCH", body: m.patch }, `OpsSync(${m.entityId})`); }
        catch { remaining.push({ ...m, attempts: m.attempts + 1 }); }
      }
      writeJSON(outboxKey, remaining);
      setPendingSync(remaining.length);
    })();
  }, [outboxKey]);

  const updateIncident = useCallback((id: string, patch: Partial<IncidentRecord>) => {
    setOverrides((prev) => {
      const next = { ...prev, [id]: { ...prev[id], ...patch } };
      if (overridesKey) writeJSON(overridesKey, next);
      return next;
    });
    if (outboxKey) {
      const queue = readJSON<{ entityId: string; patch: Partial<IncidentRecord>; attempts: number }[]>(outboxKey, []);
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

  const incidents = useMemo(() => (remote ?? []).map((i) => ({ ...i, ...(overrides[i.id] ?? {}) })), [remote, overrides]);

  return { incidents, isLoading, error: error ? String(error) : null, pendingSync,
    updateIncident, logNote, notesFor: (id: string) => notes[id] ?? [], refetch: () => void refetch() };
}
