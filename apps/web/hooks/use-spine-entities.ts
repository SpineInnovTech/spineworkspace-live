"use client";

import useSWR from "swr";
import {
  apiFetcher,
  spineEntitiesKey,
  type SpineEntitiesResponse,
  type SpineEntityRow,
} from "@/lib/hooks/use-data";

export interface UseSpineEntitiesOptions {
  limit?: number;
  /** Maps to gateway workspace filter (PERSONAL vs work domains). */
  domain?: string;
}

/** Flatten Spine entity envelope into L1 domain record shape (fields live in metadata). */
export function mapSpineEntityRow<T>(row: SpineEntityRow): T {
  const meta = (row.metadata ?? {}) as Record<string, unknown>;
  const base: Record<string, unknown> = {
    id: row.id,
    ...meta,
  };
  if (row.name && base.subject == null && base.title == null) {
    base.subject = row.name;
  }
  if (row.updatedAt && base.updated_at == null) {
    base.updated_at = row.updatedAt;
  }
  if (row.email && base.email == null) {
    base.email = row.email;
  }
  return base as T;
}

export function useSpineEntities<T = Record<string, unknown>>(
  entityType: string,
  options?: UseSpineEntitiesOptions
) {
  const limit = options?.limit ?? 50;
  const query = {
    type: entityType,
    limit,
    ...(options?.domain ? { search: options.domain } : {}),
  };
  const { data, error, isLoading, mutate } = useSWR<SpineEntitiesResponse>(
    spineEntitiesKey(query),
    apiFetcher,
    { revalidateOnFocus: false, dedupingInterval: 30_000 }
  );

  const mapped = (data?.data ?? []).map((row) => mapSpineEntityRow<T>(row));

  return {
    data: mapped,
    isLoading,
    error: (error as Error | undefined) ?? null,
    refetch: async () => {
      const next = await mutate();
      const rows = (next?.data ?? data?.data ?? []).map((row) => mapSpineEntityRow<T>(row));
      return { data: rows };
    },
  };
}

function batchCacheKey(
  entityTypes: readonly string[] | string[],
  options?: UseSpineEntitiesOptions
): string {
  const limit = options?.limit ?? 50;
  const domain = options?.domain ?? "";
  return `spine-entities-batch:${[...entityTypes].sort().join(",")}:${limit}:${domain}`;
}

export function useSpineEntitiesBatch<T = Record<string, unknown>>(
  entityTypes: readonly string[] | string[],
  options?: UseSpineEntitiesOptions
) {
  const limit = options?.limit ?? 50;
  const { data, error, isLoading, mutate } = useSWR<Record<string, T[]>>(
    batchCacheKey(entityTypes, options),
    async () => {
      const entries = await Promise.all(
        entityTypes.map(async (type) => {
          const params = new URLSearchParams({ type, limit: String(limit) });
          if (options?.domain) params.set("search", options.domain);
          const res = await apiFetcher<SpineEntitiesResponse>(`/api/spine/entities?${params}`);
          return [type, res.data.map((row) => mapSpineEntityRow<T>(row))] as const;
        })
      );
      return Object.fromEntries(entries) as Record<string, T[]>;
    },
    { revalidateOnFocus: false, dedupingInterval: 30_000 }
  );

  const empty = Object.fromEntries(entityTypes.map((type) => [type, [] as T[]])) as Record<
    string,
    T[]
  >;

  return {
    data: data ?? empty,
    isLoading,
    error: (error as Error | undefined) ?? null,
    refetch: async () => {
      const next = await mutate();
      return { data: next ?? empty };
    },
  };
}

export function useSpineEntityCounts(entityTypes: readonly string[] | string[]) {
  const { data, error, isLoading } = useSWR<Record<string, number>>(
    `spine-entities-counts:${[...entityTypes].sort().join(",")}`,
    async () => {
      const counts: Record<string, number> = {};
      await Promise.all(
        entityTypes.map(async (type) => {
          const res = await apiFetcher<SpineEntitiesResponse>(
            spineEntitiesKey({ type, limit: 1 })
          );
          counts[type] = res.total ?? res.data.length;
        })
      );
      return counts;
    },
    { revalidateOnFocus: false, dedupingInterval: 30_000 }
  );

  const fallback = Object.fromEntries(entityTypes.map((type) => [type, 0])) as Record<
    string,
    number
  >;

  return {
    counts: data ?? fallback,
    isLoading,
    error: (error as Error | undefined) ?? null,
  };
}
