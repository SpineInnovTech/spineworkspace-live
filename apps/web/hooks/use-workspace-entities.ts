'use client'

/**
 * use-workspace-entities stub — returns empty datasets with isLoading: false
 * so that L1 domain views render in the workspace without backend plumbing.
 *
 * In Phase D this will be replaced with real connector-synced data.
 */

export function useWorkspaceEntities<T = unknown>(
  _entityType: string,
  _filter?: any
): { data: T[]; isLoading: boolean; error: null; refetch: () => void } {
  return { data: [], isLoading: false, error: null, refetch: () => {} }
}

export function useWorkspaceEntitiesBatch(
  _entityTypes: string[],
  _filter?: any
): { data: Record<string, unknown[]>; isLoading: boolean; error: null; refetch: () => void } {
  return { data: {}, isLoading: false, error: null, refetch: () => {} }
}
