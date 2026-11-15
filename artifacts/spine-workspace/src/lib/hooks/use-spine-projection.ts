"use client";

import useSWR from "swr";
import { apiFetcher } from "./use-data";

/**
 * Compatibility shim for donor views that use useSpineProjection.
 * Maps to the existing Gateway/Spine data path.
 *
 * ARCHITECTURAL NOTE: This is a migration shim. The donor views expected
 * a different API shape. This adapter lets them work with the existing
 * /api/spine endpoints without immediate rewrite.
 */

export interface SpineProjectionResult<T = unknown> {
  data: T | null;
  loading: boolean;
  error: unknown;
}

/**
 * Fetch a Spine projection by name.
 * Maps to /api/spine/entities?type=<projection>
 */
export function useSpineProjection<T = unknown>(projection: string): SpineProjectionResult<T> {
  const { data, error, isLoading } = useSWR<{ data: T }>(
    `/api/spine/entities?type=${projection}&limit=100`,
    apiFetcher,
    { revalidateOnFocus: false, dedupingInterval: 30000 }
  );

  return {
    data: data?.data || null,
    loading: isLoading,
    error,
  };
}
