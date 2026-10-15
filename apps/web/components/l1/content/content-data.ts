/**
 * Content — Asset-pipeline data layer (L1 Work Surface)
 *
 * READ:  Spine via useSpineEntities("content_asset")
 * WRITE: Local-first outbox, sync out to the gateway asynchronously.
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import { apiFetch } from "@/lib/api-client";
import { useSpineEntities } from "@/hooks/use-spine-entities";
import { useAuthenticatedUser } from "@/lib/hooks/use-authenticated-user";

export type AssetStage = "DRAFT" | "IN_REVIEW" | "SCHEDULED" | "PUBLISHED" | "ARCHIVED";

export interface ContentAsset {
  id: string;
  title: string;
  asset_type: string;
  channel: string | null;
  campaign: string | null;
  stage: AssetStage;
  owner: string | null;
  scheduled_for: string | null;
  account_id: string | null;
  updated_at?: string;
}

export interface ContentNote { id: string; ts: string; summary: string; }

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = typeof window !== "undefined" ? localStorage.getItem(key) : null;
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch { return fallback; }
}
function writeJSON(key: string, value: unknown) {
  try { if (typeof window !== "undefined") localStorage.setItem(key, JSON.stringify(value)); } catch { /* quota */ }
}

export const ASSET_STAGE_LABELS: Record<AssetStage, string> = {
  DRAFT: "Draft", IN_REVIEW: "In review", SCHEDULED: "Scheduled", PUBLISHED: "Published", ARCHIVED: "Archived",
};

export function assetBadgeClass(stage: AssetStage): string {
  switch (stage) {
    case "DRAFT": return "bg-muted text-muted-foreground";
    case "IN_REVIEW": return "bg-iw-gold-pale/70 text-iw-gold";
    case "SCHEDULED": return "bg-blue-500/10 text-blue-600 dark:text-blue-400";
    case "PUBLISHED": return "bg-iw-forest-mid/10 text-iw-forest-mid";
    case "ARCHIVED": return "bg-muted/60 text-muted-foreground";
  }
}

export function useContentAssets() {
  const { data: remote, isLoading, error, refetch } = useSpineEntities<ContentAsset>("content_asset");
  const { user: authUser } = useAuthenticatedUser();
  const userId = authUser?.userId || (authUser as any)?.id || (authUser as any)?.sub || null;
  const tenantId = authUser?.tenantId || null;
  const workspaceId = authUser?.workspaceId || (authUser as any)?.workspace_id || null;

  // Principal-Scoped Local Storage Prefix (Strict tenant + workspace + user isolation)
  const storagePrefix = useMemo(() => {
    if (!tenantId || !userId || !workspaceId) return null;
    return `iw_content_v1_${tenantId}_${workspaceId}_${userId}`;
  }, [tenantId, workspaceId, userId]);

  const overridesKey = storagePrefix ? `${storagePrefix}_overrides` : null;
  const outboxKey = storagePrefix ? `${storagePrefix}_outbox` : null;
  const notesKey = storagePrefix ? `${storagePrefix}_notes` : null;

  const [overrides, setOverrides] = useState<Record<string, Partial<ContentAsset>>>({});
  const [notes, setNotes] = useState<Record<string, ContentNote[]>>({});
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
      const queue = readJSON<{ ticketId: string; patch: Partial<ContentAsset>; ts: string; attempts: number }[]>(outboxKey, []);
      if (!queue.length) return;
      const remaining: typeof queue = [];
      for (const m of queue) {
        try { await apiFetch(`/api/v1/pipeline/entity/${m.ticketId}`, { method: "PATCH", body: m.patch }, `ContentSync(${m.ticketId})`); }
        catch { remaining.push({ ...m, attempts: m.attempts + 1 }); }
      }
      writeJSON(outboxKey, remaining);
      setPendingSync(remaining.length);
    })();
  }, [outboxKey]);

  const updateAsset = useCallback((id: string, patch: Partial<ContentAsset>) => {
    setOverrides((prev) => {
      const next = { ...prev, [id]: { ...prev[id], ...patch } };
      if (overridesKey) writeJSON(overridesKey, next);
      return next;
    });
    if (outboxKey) {
      const queue = readJSON<{ ticketId: string; patch: Partial<ContentAsset>; ts: string; attempts: number }[]>(outboxKey, []);
      queue.push({ ticketId: id, patch, ts: new Date().toISOString(), attempts: 0 });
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

  const assets = useMemo(() => (remote ?? []).map((a) => ({ ...a, ...(overrides[a.id] ?? {}) })), [remote, overrides]);

  return { assets, isLoading, error: error ? String(error) : null, pendingSync,
    updateAsset, logNote, notesFor: (id: string) => notes[id] ?? [], refetch: () => void refetch() };
}
