"use client";

export function useSpineEntities<T = Record<string, unknown>>(
  _entityType: string,
  _options?: Record<string, unknown>
) {
  return {
    data: [] as T[],
    isLoading: false,
    error: null as Error | null,
    refetch: async () => ({ data: [] as T[] }),
  };
}

export function useSpineEntitiesBatch<T = Record<string, unknown>>(
  entityTypes: string[],
  _options?: Record<string, unknown>
) {
  const data = Object.fromEntries(entityTypes.map((type) => [type, []])) as Record<string, T[]>;
  return {
    data,
    isLoading: false,
    error: null as Error | null,
    refetch: async () => ({ data }),
  };
}

export function useSpineEntityCounts(entityTypes: string[]) {
  return {
    counts: Object.fromEntries(entityTypes.map((type) => [type, 0])) as Record<string, number>,
    isLoading: false,
    error: null as Error | null,
  };
}
