/**
 * Leads — Local-first data layer (L1 Work Surface)
 *
 * READ:  Spine via useSpineEntities("lead") — /api/v1/pipeline/entities?type=lead
 * WRITE: Local-first. Mutations apply to local state immediately (Spine-of-record
 *        pattern), persist to a localStorage outbox, and sync out to the gateway
 *        asynchronously. Tool sync (HubSpot, Salesforce...) rides connector-sync
 *        downstream — the workbench never blocks on an external tool.
 *
 * DECISION (locked): "Local-first, sync out" — actions are instant in the UI,
 * external tools are eventually consistent.
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import { apiFetch } from "@/lib/api-client";
import { useSpineEntities } from "@/hooks/use-spine-entities";
import { useAuthenticatedUser } from "@/lib/hooks/use-authenticated-user";
import type { Lead, LeadStage, CRMActivity } from "@/components/l1/bizops/bizops-data";
import type { SpineLoad } from "@/lib/spine-business-context";

export type { Lead, LeadStage, CRMActivity };

// ─── Outbox (pending sync-out) ──────────────────────────────────────────────

export interface LeadMutation {
  id: string;
  leadId: string;
  patch: Partial<Lead>;
  ts: string;
  attempts: number;
}

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = typeof window !== "undefined" ? localStorage.getItem(key) : null;
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key: string, value: unknown) {
  try {
    if (typeof window !== "undefined") localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* quota / private mode */
  }
}

// ─── Local-first leads hook ─────────────────────────────────────────────────

export interface UseLeadsResult {
  leads: Lead[];
  isLoading: boolean;
  loadStatus: SpineLoad;
  error: string | null;
  pendingSync: number;
  updateLead: (leadId: string, patch: Partial<Lead>) => void;
  logActivity: (leadId: string, summary: string, type?: CRMActivity["type"]) => void;
  refetch: () => void;
}

export function useLeads(): UseLeadsResult {
  const { data: remote, isLoading, loadStatus, error, refetch } = useSpineEntities<Lead>("lead");
  const { user: authUser } = useAuthenticatedUser();
  const userId = authUser?.userId || (authUser as any)?.id || (authUser as any)?.sub || null;
  const tenantId = authUser?.tenantId || null;
  const workspaceId = authUser?.workspaceId || (authUser as any)?.workspace_id || null;

  // Principal-Scoped Local Storage Prefix (Strict tenant + workspace + user isolation)
  const storagePrefix = useMemo(() => {
    if (!tenantId || !userId || !workspaceId) return null;
    return `iw_leads_v1_${tenantId}_${workspaceId}_${userId}`;
  }, [tenantId, workspaceId, userId]);

  const overridesKey = storagePrefix ? `${storagePrefix}_overrides` : null;
  const outboxKey = storagePrefix ? `${storagePrefix}_outbox` : null;

  const [overrides, setOverrides] = useState<Record<string, Partial<Lead>>>({});
  const [pendingSync, setPendingSync] = useState(0);

  useEffect(() => {
    if (!storagePrefix || !overridesKey || !outboxKey) {
      setOverrides({});
      setPendingSync(0);
      return;
    }
    setOverrides(readJSON(overridesKey, {}));
    setPendingSync(readJSON<LeadMutation[]>(outboxKey, []).length);
  }, [storagePrefix, overridesKey, outboxKey]);

  // Attempt sync-out on mount and whenever mutations exist.
  useEffect(() => {
    if (!outboxKey) return;
    let cancelled = false;
    (async () => {
      const queue = readJSON<LeadMutation[]>(outboxKey, []);
      if (queue.length === 0) return;
      const remaining: LeadMutation[] = [];
      for (const m of queue) {
        try {
          await apiFetch(
            `/api/v1/pipeline/entity/${m.leadId}`,
            { method: "PATCH", body: m.patch },
            `LeadSync(${m.leadId})`
          );
        } catch {
          remaining.push({ ...m, attempts: m.attempts + 1 });
        }
      }
      writeJSON(outboxKey, remaining);
      if (!cancelled) setPendingSync(remaining.length);
    })();
    return () => {
      cancelled = true;
    };
  }, [outboxKey, overrides]);

  const applyLocal = useCallback((leadId: string, patch: Partial<Lead>) => {
    setOverrides((prev) => {
      const next = { ...prev, [leadId]: { ...prev[leadId], ...patch } };
      if (overridesKey) writeJSON(overridesKey, next);
      return next;
    });
    if (outboxKey) {
      const queue = readJSON<LeadMutation[]>(outboxKey, []);
      queue.push({
        id: `mut_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        leadId,
        patch,
        ts: new Date().toISOString(),
        attempts: 0,
      });
      writeJSON(outboxKey, queue);
      setPendingSync(queue.length);
    }
  }, [overridesKey, outboxKey]);

  const updateLead = useCallback(
    (leadId: string, patch: Partial<Lead>) => applyLocal(leadId, patch),
    [applyLocal]
  );

  const logActivity = useCallback(
    (leadId: string, summary: string, type: CRMActivity["type"] = "note") => {
      const activity: CRMActivity = {
        id: `act_${Date.now()}`,
        leadId,
        type,
        summary,
        timestamp: new Date().toISOString(),
        user: "You",
      };
      setOverrides((prev) => {
        const existing = prev[leadId]?.activities ?? [];
        const next = {
          ...prev,
          [leadId]: {
            ...prev[leadId],
            activities: [activity, ...existing],
            lastActivity: activity.timestamp,
          },
        };
        if (overridesKey) writeJSON(overridesKey, next);
        return next;
      });
      if (outboxKey) {
        const queue = readJSON<LeadMutation[]>(outboxKey, []);
        queue.push({
          id: `mut_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
          leadId,
          patch: { lastActivity: activity.timestamp },
          ts: activity.timestamp,
          attempts: 0,
        });
        writeJSON(outboxKey, queue);
        setPendingSync(queue.length);
      }
    },
    [overridesKey, outboxKey]
  );

  // Merge: remote (Spine) is the base, local overrides win until synced.
  const leads = useMemo(() => {
    const base = Array.isArray(remote) ? remote : [];
    return base.map((l) => {
      const o = overrides[l.id];
      if (!o) return l;
      return {
        ...l,
        ...o,
        activities: [...(o.activities ?? []), ...(l.activities ?? [])],
      };
    });
  }, [remote, overrides]);

  return {
    leads,
    isLoading,
    loadStatus,
    error: error ? String(error) : null,
    pendingSync,
    updateLead,
    logActivity,
    refetch,
  };
}

// ─── Stage helpers ──────────────────────────────────────────────────────────

export const STAGE_LABELS: Record<LeadStage, string> = {
  new: "New",
  contacted: "Contacted",
  qualified: "Qualified",
  converted: "Converted",
  lost: "Unqualified",
};

export function stageBadgeClass(stage: LeadStage): string {
  switch (stage) {
    case "new":
      return "bg-primary/10 text-primary";
    case "contacted":
      return "bg-secondary text-secondary-foreground";
    case "qualified":
      return "bg-amber-500/10 text-amber-600 dark:text-amber-400";
    case "converted":
      return "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400";
    case "lost":
      return "bg-muted text-muted-foreground";
  }
}

export function initials(name: string | undefined | null): string {
  const safe = (name ?? "").trim();
  if (!safe) return "—";
  return safe
    .split(/\s+/)
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}
