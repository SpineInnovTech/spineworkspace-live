"use client";

export function useWorkspaceEntities<T = any>(
  _entityType: string,
  _options?: any
): { data: T[]; isLoading: boolean; error: null; refetch: () => void } {
  return { data: [], isLoading: false, error: null, refetch: () => {} };
}

export function useWorkspaceEntitiesBatch(
  _entityTypes: readonly string[] | string[],
  _options?: any
): {
  data: Record<string, any[]>;
  isLoading: boolean;
  error: null;
  refetch: () => void;
} {
  return { data: {}, isLoading: false, error: null, refetch: () => {} };
}
