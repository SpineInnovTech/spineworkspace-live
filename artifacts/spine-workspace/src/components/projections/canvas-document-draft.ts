"use client";

import { useCallback, useEffect, useMemo, useState, type SetStateAction } from "react";
import type { CanvasBlock } from "@spineworkspace/contracts";

export interface CanvasStorageScope {
  tenantId: string;
  workspaceId: string;
  principalId: string;
  projectionId: string;
  viewId: string;
  entityId?: string;
  workId?: string;
  scope?: string;
  teamId?: string;
}

interface CanvasDraft {
  schemaVersion: 1;
  title: string;
  blocks: CanvasBlock[];
}

export function canvasDraftStorageKey(scope?: CanvasStorageScope): string | null {
  if (!scope || [scope.tenantId, scope.workspaceId, scope.principalId, scope.projectionId, scope.viewId].some(value => !value?.trim())) return null;
  return "spineworkspace:canvas-draft:v1:" + [scope.tenantId, scope.workspaceId, scope.principalId, scope.projectionId, scope.viewId, scope.entityId ?? "", scope.workId ?? "", scope.scope ?? "personal", scope.teamId ?? ""].map(encodeURIComponent).join(":");
}

const BLOCK_TYPES = new Set(["paragraph", "heading", "table", "kpi_strip", "signal_stream", "action_button", "twin_assistant", "twin_work_session", "document_vault", "multimodal_image", "callout", "checklist", "context_graph"]);
function readDraft(key: string | null): CanvasDraft | null {
  if (!key || typeof window === "undefined") return null;
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(key) ?? "null");
    if (!value || typeof value !== "object") return null;
    const draft = value as Partial<CanvasDraft>;
    if (draft.schemaVersion !== 1 || typeof draft.title !== "string" || !Array.isArray(draft.blocks) || draft.blocks.length > 500) return null;
    if (!draft.blocks.every(block => block && typeof block.id === "string" && BLOCK_TYPES.has(block.type) && block.properties && typeof block.properties === "object" && !Array.isArray(block.properties))) return null;
    return draft as CanvasDraft;
  } catch { return null; }
}

/** Persist editable composition only. Authoritative metric values are supplied again by the current projection. */
function persistedBlocks(blocks: CanvasBlock[]): CanvasBlock[] {
  return blocks.map(block => block.type === "kpi_strip" ? { ...block, properties: { ...block.properties, kpis: Array.isArray(block.properties.kpis) ? block.properties.kpis.map((item: Record<string, unknown>) => ({ ...item, value: "—", status: "unbound", trend: "unbound" })) : [] } } : block);
}

export function useCanvasDocumentDraft(scope: CanvasStorageScope | undefined, title: string, blocks: CanvasBlock[]) {
  const storageKey = canvasDraftStorageKey(scope);
  const identity = storageKey ?? `memory:${title}`;
  // A new scope reads only that scope's draft. The old tenant's state is never returned for a new identity.
  const initial = useMemo(() => ({ identity, ...(readDraft(storageKey) ?? { schemaVersion: 1 as const, title, blocks }) }), [identity, storageKey, title, blocks]);
  const [state, setState] = useState(initial);
  const [persistedIdentity, setPersistedIdentity] = useState<string | null>(null);
  const [writeFailed, setWriteFailed] = useState(false);
  const current = state.identity === identity ? state : initial;
  const setTitle = useCallback((value: string) => setState(previous => ({ ...(previous.identity === identity ? previous : initial), title: value })), [identity, initial]);
  const setBlocks = useCallback((value: SetStateAction<CanvasBlock[]>) => setState(previous => {
    const draft = previous.identity === identity ? previous : initial;
    return { ...draft, blocks: typeof value === "function" ? value(draft.blocks) : value };
  }), [identity, initial]);
  useEffect(() => {
    if (!storageKey) return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify({ schemaVersion: 1, title: current.title, blocks: persistedBlocks(current.blocks) }));
      setPersistedIdentity(identity);
      setWriteFailed(false);
    } catch { setWriteFailed(true); }
  }, [storageKey, identity, current.title, current.blocks]);
  return { title: current.title, blocks: current.blocks, setTitle, setBlocks, isPersisted: persistedIdentity === identity && !writeFailed, persistenceAvailable: Boolean(storageKey), writeFailed };
}
