"use client";

import { useProjectionPayload } from "@/lib/hooks/use-hydrate-projection";

function findEntitiesInPayload(
  entities: Record<string, unknown[]> | undefined,
  entityType: string
): unknown[] {
  if (!entities) return [];
  if (Array.isArray(entities[entityType])) return entities[entityType];
  const lower = entityType.toLowerCase();
  if (Array.isArray(entities[lower])) return entities[lower];
  const snake = lower.replace(/[^a-z0-9]/g, "_");
  if (Array.isArray(entities[snake])) return entities[snake];
  return [];
}

/**
 * use-workspace-entities — Domain-aware Spine entity reader.
 *
 * In QA mode (`window.__WORKBENCH_QA_MODE__`), serves test fixtures.
 * In live mode, reads exclusively from the authorized ProjectionDataProvider context
 * supplied by DomainViewShell, preserving authorized projection boundaries and
 * complying with Rule 12 (prohibition on unrouted parallel direct table API reads).
 */
export function useWorkspaceEntities<T = unknown>(
  entityType: string,
  _filter?: any
): { data: T[]; isLoading: boolean; error: string | null; refetch: () => void } {
  const isQa =
    typeof window !== "undefined" &&
    Boolean((window as any).__WORKBENCH_QA_MODE__) &&
    Boolean((window as any).__WORKBENCH_ENTITIES__?.[entityType]);

  const payload = useProjectionPayload();

  if (isQa) {
    return {
      data: ((window as any).__WORKBENCH_ENTITIES__[entityType] as T[]) || [],
      isLoading: false,
      error: null,
      refetch: () => {},
    };
  }

  if (payload) {
    const list = findEntitiesInPayload(payload.workbench?.entities, entityType);
    return {
      data: list as unknown as T[],
      isLoading: false,
      error: null,
      refetch: () => {},
    };
  }

  return {
    data: [],
    isLoading: false,
    error: null,
    refetch: () => {},
  };
}

export function useWorkspaceEntitiesBatch(
  entityTypes: readonly string[] | string[],
  _filter?: any
): { data: Record<string, any[]>; isLoading: boolean; error: string | null; refetch: () => void } {
  const isQa =
    typeof window !== "undefined" &&
    Boolean((window as any).__WORKBENCH_QA_MODE__) &&
    Boolean((window as any).__WORKBENCH_ENTITIES__);

  const payload = useProjectionPayload();

  if (isQa) {
    return {
      data: (window as any).__WORKBENCH_ENTITIES__ || {},
      isLoading: false,
      error: null,
      refetch: () => {},
    };
  }

  if (payload) {
    const batchData: Record<string, any[]> = {};
    for (const type of entityTypes) {
      batchData[type] = findEntitiesInPayload(payload.workbench?.entities, type) as any[];
    }
    return {
      data: batchData,
      isLoading: false,
      error: null,
      refetch: () => {},
    };
  }

  const emptyData: Record<string, any[]> = {};
  for (const type of entityTypes) {
    emptyData[type] = [];
  }
  return {
    data: emptyData,
    isLoading: false,
    error: null,
    refetch: () => {},
  };
}
