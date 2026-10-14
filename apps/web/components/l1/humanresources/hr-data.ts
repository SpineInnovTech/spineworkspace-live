/**
 * Human Resources — People-directory data layer (L1 Work Surface)
 *
 * READ:  Spine via useSpineEntities("employee")
 * WRITE: Local-first outbox, sync out to the gateway asynchronously.
 *
 * Field names mirror HREmployee in packages/spine-schema.
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import { apiFetch } from "@/lib/api-client";
import { useSpineEntities } from "@/hooks/use-spine-entities";
import { useAuthenticatedUser } from "@/lib/hooks/use-authenticated-user";

export type EmploymentStatus = "ACTIVE" | "ON_LEAVE" | "TERMINATED";

export interface EmployeeRecord {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  title: string;
  department: string;
  manager_id: string | null;
  manager_name?: string;
  employment_type: string;
  employment_status: EmploymentStatus;
  start_date: string;
  location: string | null;
  updated_at?: string;
}

export interface PeopleNote { id: string; ts: string; summary: string; }

function readJSON<T>(key: string, fallback: T): T {
  try { const raw = typeof window !== "undefined" ? localStorage.getItem(key) : null; return raw ? (JSON.parse(raw) as T) : fallback; }
  catch { return fallback; }
}
function writeJSON(key: string, value: unknown) {
  try { if (typeof window !== "undefined") localStorage.setItem(key, JSON.stringify(value)); } catch { /* quota */ }
}

export const EMPLOYMENT_STATUS_LABELS: Record<EmploymentStatus, string> = {
  ACTIVE: "Active", ON_LEAVE: "On leave", TERMINATED: "Terminated",
};

export function employmentBadgeClass(status: EmploymentStatus): string {
  switch (status) {
    case "ACTIVE": return "bg-iw-forest-mid/10 text-iw-forest-mid";
    case "ON_LEAVE": return "bg-iw-gold-pale/70 text-iw-gold";
    case "TERMINATED": return "bg-muted text-muted-foreground";
  }
}

export function employeeName(e: Pick<EmployeeRecord, "first_name" | "last_name">): string {
  return `${e.first_name} ${e.last_name}`.trim() || "Unnamed";
}

export function employeeInitials(e: Pick<EmployeeRecord, "first_name" | "last_name">): string {
  return `${e.first_name?.[0] ?? ""}${e.last_name?.[0] ?? ""}`.toUpperCase() || "?";
}

export function useEmployees() {
  const { data: remote, isLoading, error, refetch } = useSpineEntities<EmployeeRecord>("employee");
  const { user: authUser } = useAuthenticatedUser();
  const userId = authUser?.userId || (authUser as any)?.id || (authUser as any)?.sub || null;
  const tenantId = authUser?.tenantId || null;
  const workspaceId = authUser?.workspaceId || (authUser as any)?.workspace_id || null;

  // Principal-Scoped Local Storage Prefix (Strict tenant + workspace + user isolation)
  const storagePrefix = useMemo(() => {
    if (!tenantId || !userId || !workspaceId) return null;
    return `iw_hr_v1_${tenantId}_${workspaceId}_${userId}`;
  }, [tenantId, workspaceId, userId]);

  const overridesKey = storagePrefix ? `${storagePrefix}_overrides` : null;
  const outboxKey = storagePrefix ? `${storagePrefix}_outbox` : null;
  const notesKey = storagePrefix ? `${storagePrefix}_notes` : null;

  const [overrides, setOverrides] = useState<Record<string, Partial<EmployeeRecord>>>({});
  const [notes, setNotes] = useState<Record<string, PeopleNote[]>>({});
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
      const queue = readJSON<{ entityId: string; patch: Partial<EmployeeRecord>; attempts: number }[]>(outboxKey, []);
      if (!queue.length) return;
      const remaining: typeof queue = [];
      for (const m of queue) {
        try { await apiFetch(`/api/v1/pipeline/entity/${m.entityId}`, { method: "PATCH", body: m.patch }, `HRsync(${m.entityId})`); }
        catch { remaining.push({ ...m, attempts: m.attempts + 1 }); }
      }
      writeJSON(outboxKey, remaining);
      setPendingSync(remaining.length);
    })();
  }, [outboxKey]);

  const updateEmployee = useCallback((id: string, patch: Partial<EmployeeRecord>) => {
    setOverrides((prev) => {
      const next = { ...prev, [id]: { ...prev[id], ...patch } };
      if (overridesKey) writeJSON(overridesKey, next);
      return next;
    });
    if (outboxKey) {
      const queue = readJSON<{ entityId: string; patch: Partial<EmployeeRecord>; attempts: number }[]>(outboxKey, []);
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

  const employees = useMemo(() => (remote ?? []).map((e) => ({ ...e, ...(overrides[e.id] ?? {}) })), [remote, overrides]);

  return { employees, isLoading, error: error ? String(error) : null, pendingSync,
    updateEmployee, logNote, notesFor: (id: string) => notes[id] ?? [], refetch: () => void refetch() };
}
