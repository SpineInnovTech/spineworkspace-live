"use client";

export function useSpineEntities<T = any>(_entityType: string, _options?: Record<string, unknown>) {
  return {
    data: [] as T[],
    isLoading: false,
    error: null as Error | null,
    refetch: async () => ({ data: [] as T[] }),
  };
}

export function useSpineEntitiesBatch<T = any>(
  entityTypes: readonly string[] | string[],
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

export function useSpineEntityCounts(entityTypes: readonly string[] | string[]) {
  return {
    counts: Object.fromEntries(entityTypes.map((type) => [type, 0])) as Record<string, number>,
    isLoading: false,
    error: null as Error | null,
  };
}
