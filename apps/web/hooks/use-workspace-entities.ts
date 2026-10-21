'use client';

import {
  useSpineEntities,
  useSpineEntitiesBatch,
} from "./use-spine-entities";

/**
 * use-workspace-entities — Domain-aware Spine entity reader.
 *
 * In QA mode (`window.__WORKBENCH_QA_MODE__`), serves test fixtures.
 * In live mode, reads real entity projections from Spine via Gateway → D1.
 */
export function useWorkspaceEntities<T = unknown>(
  entityType: string,
  filter?: any
): { data: T[]; isLoading: boolean; error: Error | null; refetch: () => void } {
  const isQa =
    typeof window !== "undefined" &&
    Boolean((window as any).__WORKBENCH_QA_MODE__) &&
    Boolean((window as any).__WORKBENCH_ENTITIES__?.[entityType]);

  const real = useSpineEntities<T>(entityType, {
    domain: typeof filter === "string" ? filter : filter?.domain,
  });

  if (isQa) {
    return {
      data: ((window as any).__WORKBENCH_ENTITIES__[entityType] as T[]) || [],
      isLoading: false,
      error: null,
      refetch: () => {},
    };
  }

  return {
    data: real.data,
    isLoading: real.isLoading,
    error: real.error,
    refetch: real.refetch,
  };
}

export function useWorkspaceEntitiesBatch(
  entityTypes: readonly string[] | string[],
  filter?: any
): { data: Record<string, unknown[]>; isLoading: boolean; error: Error | null; refetch: () => void } {
  const isQa =
    typeof window !== "undefined" &&
    Boolean((window as any).__WORKBENCH_QA_MODE__) &&
    Boolean((window as any).__WORKBENCH_ENTITIES__);

  const real = useSpineEntitiesBatch(entityTypes, {
    domain: typeof filter === "string" ? filter : filter?.domain,
  });

  if (isQa) {
    return {
      data: (window as any).__WORKBENCH_ENTITIES__ || {},
      isLoading: false,
      error: null,
      refetch: () => {},
    };
  }

  return {
    data: real.data,
    isLoading: real.isLoading,
    error: real.error,
    refetch: real.refetch,
  };
}
