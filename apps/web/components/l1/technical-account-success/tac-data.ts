/**
 * Technical Account Success — Account-health data layer (L1 Work Surface)
 *
 * READ:  Spine via useSpineEntities("account_health")
 * WRITE: Local-first outbox, sync out to the gateway asynchronously.
 *
 * TAM lens over the same Account Spine slice the CSM sees: technical
 * health, open risks, adoption blockers, and the next technical action.
 * Same entity, different assembled context.
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import { apiFetch } from "@/lib/api-client";
import { useSpineEntities } from "@/hooks/use-spine-entities";

export type HealthBand = "GREEN" | "YELLOW" | "RED";

export interface TechnicalAccountRecord {
  id: string;
  account_id: string;
  account_name: string;
  health_band: HealthBand;
  health_score: number | null;
  open_risks: number;
  open_incidents: number;
  adoption_blockers: number;
  renewal_date: string | null;
  owner: string | null;
  last_review_at: string | null;
  updated_at?: string;
}

export interface TechnicalNote { id: string; ts: string; summary: string; }

const OVERRIDES_KEY = "iw_tac_local_v1";
const OUTBOX_KEY = "iw_tac_outbox_v1";
const NOTES_KEY = "iw_tac_notes_v1";

function readJSON<T>(key: string, fallback: T): T {
  try { const raw = localStorage.getItem(key); return raw ? (JSON.parse(raw) as T) : fallback; }
  catch { return fallback; }
}
function writeJSON(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* quota */ }
}

export const HEALTH_BAND_LABELS: Record<HealthBand, string> = {
  GREEN: "Healthy", YELLOW: "Watch", RED: "At risk",
};

export function healthBadgeClass(band: HealthBand): string {
  switch (band) {
    case "GREEN": return "bg-iw-forest-mid/10 text-iw-forest-mid";
    case "YELLOW": return "bg-iw-gold-pale/70 text-iw-gold";
    case "RED": return "bg-red-500/10 text-red-600 dark:text-red-400";
  }
}

export function useTechnicalAccounts() {
  const { data: remote, isLoading, error, refetch } = useSpineEntities<TechnicalAccountRecord>("account_health");
  const [overrides, setOverrides] = useState<Record<string, Partial<TechnicalAccountRecord>>>(() => readJSON(OVERRIDES_KEY, {}));
  const [notes, setNotes] = useState<Record<string, TechnicalNote[]>>(() => readJSON(NOTES_KEY, {}));
  const [pendingSync, setPendingSync] = useState(() => readJSON<unknown[]>(OUTBOX_KEY, []).length);

  useEffect(() => {
    (async () => {
      const queue = readJSON<{ entityId: string; patch: Partial<TechnicalAccountRecord>; attempts: number }[]>(OUTBOX_KEY, []);
      if (!queue.length) return;
      const remaining: typeof queue = [];
      for (const m of queue) {
        try { await apiFetch(`/api/v1/pipeline/entity/${m.entityId}`, { method: "PATCH", body: m.patch }, `TACSync(${m.entityId})`); }
        catch { remaining.push({ ...m, attempts: m.attempts + 1 }); }
      }
      writeJSON(OUTBOX_KEY, remaining);
      setPendingSync(remaining.length);
    })();
  }, []);

  const updateRecord = useCallback((id: string, patch: Partial<TechnicalAccountRecord>) => {
    setOverrides((prev) => { const next = { ...prev, [id]: { ...prev[id], ...patch } }; writeJSON(OVERRIDES_KEY, next); return next; });
    const queue = readJSON<{ entityId: string; patch: Partial<TechnicalAccountRecord>; attempts: number }[]>(OUTBOX_KEY, []);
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

  const accounts = useMemo(() => (remote ?? []).map((a) => ({ ...a, ...(overrides[a.id] ?? {}) })), [remote, overrides]);

  return { accounts, isLoading, error: error ? String(error) : null, pendingSync,
    updateRecord, logNote, notesFor: (id: string) => notes[id] ?? [], refetch: () => void refetch() };
}
