"use client";

import useSWR from "swr";
import { apiFetcher, spineEntitiesKey, type SpineEntitiesResponse } from "./use-data";

/**
 * Compatibility hook for donor views that use useWorkspaceEntitiesBatch.
 * Maps to the existing /api/spine/entities endpoint.
 *
 * ARCHITECTURAL NOTE: This is a migration shim. Donor views were written against
 * a different hook API. This adapter lets them work with the Gateway/Spine path
 * without rewriting every view immediately.
 */

export interface WorkspaceEntitiesBatch {
  [entityType: string]: unknown[];
}

export interface UseWorkspaceEntitiesBatchResult {
  data: WorkspaceEntitiesBatch;
  isLoading: boolean;
  error: unknown;
}

/**
 * Fetch multiple entity types in a single call.
 * Maps to /api/spine/entities?type=<type> for each type.
 */
export function useWorkspaceEntitiesBatch(
  entityTypes: string[],
  filter?: Record<string, string>
): UseWorkspaceEntitiesBatchResult {
  // For now, fetch each type separately and combine
  // Future optimization: batch endpoint
  const results = entityTypes.map((type) => {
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

  return { data, isLoading, error };
}

export interface UseWorkspaceEntitiesResult {
  data: unknown[];
  isLoading: boolean;
  error: unknown;
}

export function useWorkspaceEntities(
  entityType: string,
  filter?: Record<string, string>
): UseWorkspaceEntitiesResult {
  const key = spineEntitiesKey({ type: entityType, limit: 100 });
  const { data, isLoading, error } = useSWR<SpineEntitiesResponse>(key, apiFetcher, {
    revalidateOnFocus: false,
    dedupingInterval: 30000,
  });

  return { data: data?.data || [], isLoading, error };
}
