'use client'

/**
 * use-workspace-entities stub — returns empty datasets with isLoading: false
 * so that L1 domain views render in the workspace without backend plumbing.
 *
 * In Phase D this will be replaced with real connector-synced data.
 */

export function useWorkspaceEntities<T = unknown>(
  entityType: string,
  _filter?: any
): { data: T[]; isLoading: boolean; error: null; refetch: () => void } {
  if (
    typeof window !== "undefined" &&
    (window as any).__WORKBENCH_QA_MODE__ &&
    (window as any).__WORKBENCH_ENTITIES__?.[entityType]
  ) {
    return {
      data: (window as any).__WORKBENCH_ENTITIES__[entityType] as T[],
      isLoading: false,
      error: null,
      refetch: () => {},
    };
  }
  return { data: [], isLoading: false, error: null, refetch: () => {} };
}

export function useWorkspaceEntitiesBatch(
  _entityTypes: string[],
  _filter?: any
): { data: Record<string, unknown[]>; isLoading: boolean; error: null; refetch: () => void } {
  if (
    typeof window !== "undefined" &&
    (window as any).__WORKBENCH_QA_MODE__ &&
    (window as any).__WORKBENCH_ENTITIES__
  ) {
    return {
      data: (window as any).__WORKBENCH_ENTITIES__,
      isLoading: false,
      error: null,
      refetch: () => {},
    };
  }
  return { data: {}, isLoading: false, error: null, refetch: () => {} };
}
