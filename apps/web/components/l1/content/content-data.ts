/**
 * Content — Asset-pipeline data layer (L1 Work Surface)
 *
 * READ:  Spine via useSpineEntities("content_asset")
 * WRITE: Local-first outbox, sync out to the gateway asynchronously.
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import { apiFetch } from "@/lib/api-client";
import { useSpineEntities } from "@/hooks/use-spine-entities";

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

const OVERRIDES_KEY = "iw_content_local_v1";
const OUTBOX_KEY = "iw_content_outbox_v1";
const NOTES_KEY = "iw_content_notes_v1";

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch { return fallback; }
}
function writeJSON(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* quota */ }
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
  const [overrides, setOverrides] = useState<Record<string, Partial<ContentAsset>>>(() => readJSON(OVERRIDES_KEY, {}));
  const [notes, setNotes] = useState<Record<string, ContentNote[]>>(() => readJSON(NOTES_KEY, {}));
  const [pendingSync, setPendingSync] = useState(() => readJSON<unknown[]>(OUTBOX_KEY, []).length);

  useEffect(() => {
    (async () => {
      const queue = readJSON<{ ticketId: string; patch: Partial<ContentAsset>; ts: string; attempts: number }[]>(OUTBOX_KEY, []);
      if (!queue.length) return;
      const remaining: typeof queue = [];
      for (const m of queue) {
        try { await apiFetch(`/api/v1/pipeline/entity/${m.ticketId}`, { method: "PATCH", body: m.patch }, `ContentSync(${m.ticketId})`); }
        catch { remaining.push({ ...m, attempts: m.attempts + 1 }); }
      }
      writeJSON(OUTBOX_KEY, remaining);
      setPendingSync(remaining.length);
    })();
  }, []);

  const updateAsset = useCallback((id: string, patch: Partial<ContentAsset>) => {
    setOverrides((prev) => { const next = { ...prev, [id]: { ...prev[id], ...patch } }; writeJSON(OVERRIDES_KEY, next); return next; });
    const queue = readJSON<{ ticketId: string; patch: Partial<ContentAsset>; ts: string; attempts: number }[]>(OUTBOX_KEY, []);
    queue.push({ ticketId: id, patch, ts: new Date().toISOString(), attempts: 0 });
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

  const assets = useMemo(() => (remote ?? []).map((a) => ({ ...a, ...(overrides[a.id] ?? {}) })), [remote, overrides]);

  return { assets, isLoading, error: error ? String(error) : null, pendingSync,
    updateAsset, logNote, notesFor: (id: string) => notes[id] ?? [], refetch: () => void refetch() };
}
