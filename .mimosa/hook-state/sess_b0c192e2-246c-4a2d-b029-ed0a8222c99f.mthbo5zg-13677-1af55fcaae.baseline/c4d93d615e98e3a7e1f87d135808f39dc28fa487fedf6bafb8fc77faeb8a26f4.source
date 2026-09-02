"use client";

import useSWR from "swr";
import { apiFetcher, spineEntitiesKey, type SpineEntitiesResponse } from "./use-data";

export interface WorkspaceEntitiesBatch {
  [entityType: string]: any[];
}

export interface UseWorkspaceEntitiesBatchResult {
  data: WorkspaceEntitiesBatch;
  isLoading: boolean;
  error: unknown;
  refetch: () => void;
}

export function useWorkspaceEntities<T = any>(
  entityType: string,
  _filter?: any
): { data: T[]; isLoading: boolean; error: unknown; refetch: () => void } {
  const key = spineEntitiesKey({ type: entityType, limit: 100 });
  const { data, isLoading, error, mutate } = useSWR<SpineEntitiesResponse>(key, apiFetcher, {
    revalidateOnFocus: false,
    dedupingInterval: 30000,
  });

  return {
    data: (data?.data || []) as T[],
    isLoading,
    error,
    refetch: () => mutate(),
  };
}

export function useWorkspaceEntitiesBatch(
  entityTypes: readonly string[] | string[],
  _filter?: Record<string, string> | any
): UseWorkspaceEntitiesBatchResult {
  const results = (entityTypes as string[]).map((type) => {
    const key = spineEntitiesKey({ type, limit: 100 });
    return useSWR<SpineEntitiesResponse>(key, apiFetcher, {
      revalidateOnFocus: false,
      dedupingInterval: 30000,
    });
  });

  const isLoading = results.some((r) => r.isLoading);
  const error = results.find((r) => r.error)?.error;

  const data: WorkspaceEntitiesBatch = {};
  entityTypes.forEach((type, i) => {
    data[type] = results[i]?.data?.data || [];
  });

  return {
    data,
    isLoading,
    error,
    refetch: () => {
      results.forEach((r) => r.mutate());
    },
  };
}
