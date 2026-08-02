/**
 * usePlatformQuery — Generic data-fetching hook with loading/empty/error states.
 *
 * Follows FRONTEND_CREATOR_INSTRUCTIONS §17 — every Platform-backed surface
 * must consider: Loading, Success, Empty, Partial, Stale, Unauthorized,
 * Forbidden, Not Found, Conflict, Validation Error, Platform Error,
 * Retrying, Offline.
 *
 * Usage:
 *   const { data, state, error, refetch } = usePlatformQuery(
 *     (platform) => platform.getEntities({ type: "account" }),
 *     [entityType]
 *   );
 *
 *   if (state === "loading") return <Skeleton />;
 *   if (state === "error") return <ErrorState error={error} />;
 *   if (state === "empty") return <EmptyState />;
 *   return <DataGrid data={data} />;
 */

import { useState, useEffect, useCallback, useRef } from "react";
import { usePlatform } from "./platform-provider";
import type { Platform } from "./types";

// ─── Types ─────────────────────────────────────────────────────────────────

export type QueryState =
  | "idle"
  | "loading"
  | "success"
  | "empty"
  | "error"
  | "unauthorized"
  | "forbidden"
  | "not-found"
  | "offline"
  | "retrying";

interface PlatformQueryResult<T> {
  data: T | null;
  state: QueryState;
  error: Error | null;
  refetch: () => void;
  isStale: boolean;
  lastUpdated: Date | null;
}

interface UsePlatformQueryOptions {
  /** Enable/disable the query (default: true) */
  enabled?: boolean;
  /** Auto-refetch interval in ms (0 = disabled) */
  refetchInterval?: number;
  /** Treat empty array as "empty" state (default: true) */
  treatEmptyAsEmpty?: boolean;
  /** Retry count on error (default: 0) */
  retryCount?: number;
  /** Retry delay in ms (default: 1000) */
  retryDelay?: number;
  /** Callback when data is fetched successfully */
  onSuccess?: (data: unknown) => void;
  /** Callback when fetch fails */
  onError?: (error: Error) => void;
}

// ─── Hook ──────────────────────────────────────────────────────────────────

export function usePlatformQuery<T>(
  fetcher: (platform: Platform) => Promise<T>,
  deps: unknown[] = [],
  options: UsePlatformQueryOptions = {}
): PlatformQueryResult<T> {
  const { platform } = usePlatform();
  const {
    enabled = true,
    refetchInterval = 0,
    treatEmptyAsEmpty = true,
    retryCount = 0,
    retryDelay = 1000,
    onSuccess,
    onError,
  } = options;

  const [data, setData] = useState<T | null>(null);
  const [state, setState] = useState<QueryState>("idle");
  const [error, setError] = useState<Error | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [retryAttempt, setRetryAttempt] = useState(0);
  const abortRef = useRef<AbortController | null>(null);

  const execute = useCallback(async () => {
    if (!enabled) return;

    // Cancel previous request
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setState((prev) => (prev === "error" || prev === "retrying" ? "retrying" : "loading"));
    setError(null);

    try {
      const result = await fetcher(platform);

      if (controller.signal.aborted) return;

      setData(result);
      setLastUpdated(new Date());
      setRetryAttempt(0);

      // Determine if result is "empty"
      if (
        treatEmptyAsEmpty &&
        Array.isArray(result) &&
        result.length === 0
      ) {
        setState("empty");
      } else {
        setState("success");
        onSuccess?.(result);
      }
    } catch (err) {
      if (controller.signal.aborted) return;

      const error = err instanceof Error ? err : new Error(String(err));
      setError(error);

      // Map error to specific state
      const status = (error as any).status;
      if (status === 401) {
        setState("unauthorized");
      } else if (status === 403) {
        setState("forbidden");
      } else if (status === 404) {
        setState("not-found");
      } else if (!navigator.onLine) {
        setState("offline");
      } else if (retryAttempt < retryCount) {
        setState("retrying");
        setRetryAttempt((n) => n + 1);
        setTimeout(execute, retryDelay * (retryAttempt + 1));
        return;
      } else {
        setState("error");
      }

      onError?.(error);
    }
  }, [platform, enabled, fetcher, treatEmptyAsEmpty, retryCount, retryDelay, retryAttempt, onSuccess, onError, ...deps]);

  // Initial fetch + refetch interval
  useEffect(() => {
    execute();
    return () => abortRef.current?.abort();
  }, [execute]);

  useEffect(() => {
    if (!refetchInterval || !enabled) return;
    const interval = setInterval(execute, refetchInterval);
    return () => clearInterval(interval);
  }, [refetchInterval, enabled, execute]);

  const isStale = lastUpdated
    ? Date.now() - lastUpdated.getTime() > 5 * 60 * 1000 // 5 minutes
    : false;

  return { data, state, error, refetch: execute, isStale, lastUpdated };
}

// ─── Convenience Hooks ─────────────────────────────────────────────────────

/**
 * usePlatformEntities — Fetch entities of a given type.
 */
export function usePlatformEntities(
  entityType: string,
  options?: UsePlatformQueryOptions
) {
  return usePlatformQuery(
    (platform) => platform.getEntities({ type: entityType as any }),
    [entityType],
    options
  );
}

/**
 * usePlatformEntity360 — Fetch Entity 360 for a specific entity.
 */
export function usePlatformEntity360(
  entityId: string,
  entityType: string,
  options?: UsePlatformQueryOptions
) {
  return usePlatformQuery(
    (platform) => platform.getEntity360(entityId, entityType as any),
    [entityId, entityType],
    options
  );
}
