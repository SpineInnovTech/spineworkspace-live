/**
 * use-supabase-entities.ts — Cloudflare Edge D1 Partitioned Spine reads
 *
 * ARCHITECTURE CHANGE (Phase 4):
 *   useSupabaseEntities now queries the Edge Spine via the Gateway to bypass
 *   direct Supabase connections completely, ensuring sub-50ms reads.
 */
import { useState, useEffect, useCallback, useRef } from "react";
import { apiFetch } from "@/lib/api-client";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
export interface SupabaseEntitiesResult<T = any> {
  data: T[];
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

export interface SupabaseEntitiesBatchResult<T = any> {
  /** Keyed by entity type name (same key you passed in) */
  data: Record<string, T[]>;
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

export interface SupabaseEntityCountResult {
  counts: Record<string, number>;
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

interface QueryOptions {
  limit?: number;
  offset?: number;
  /** Set false to disable auto-fetch on mount (default true) */
  enabled?: boolean;
}

// ---------------------------------------------------------------------------
// Single entity type — drop-in replacement for useWorkspaceEntities
// ---------------------------------------------------------------------------
export function useSupabaseEntities<T = any>(
  entityType: string,
  options?: QueryOptions
): SupabaseEntitiesResult<T> {
  const [data, setData] = useState<T[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const cancelRef = useRef(false);

  const enabled = options?.enabled !== false;
  const limit = options?.limit ?? 100;
  const offset = options?.offset ?? 0;

  const refetch = useCallback(() => setReloadToken((v) => v + 1), []);

  useEffect(() => {
    if (!enabled || !entityType) {
      setIsLoading(false);
      return;
    }

    cancelRef.current = false;
    setIsLoading(true);
    setError(null);

    const load = async () => {
      try {
        const result = await apiFetch<any>(
          `/api/v1/pipeline/entities?type=${entityType}&limit=${limit}&offset=${offset}`,
          {},
          `Entities(${entityType})`
        );

        if (cancelRef.current) return;

        const rows = result?.entities || [];
        setData(Array.isArray(rows) ? rows : []);
      } catch (e: any) {
        if (!cancelRef.current) {
          setError(e?.message || "Failed to load data");
          setData([]);
        }
      } finally {
        if (!cancelRef.current) setIsLoading(false);
      }
    };

    load();

    return () => {
      cancelRef.current = true;
    };
  }, [entityType, limit, offset, enabled, reloadToken]);

  return { data, isLoading, error, refetch };
}

// ---------------------------------------------------------------------------
// Batch — multiple entity types in ONE API call
// ---------------------------------------------------------------------------
export function useSupabaseEntitiesBatch<T = any>(
  entityTypes: string[],
  options?: QueryOptions
): SupabaseEntitiesBatchResult<T> {
  const [data, setData] = useState<Record<string, T[]>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const cancelRef = useRef(false);

  const enabled = options?.enabled !== false;
  const limit = options?.limit ?? 100;
  const offset = options?.offset ?? 0;

  // Stable key for the entity types array
  const typesKey = entityTypes.slice().sort().join(",");

  const refetch = useCallback(() => setReloadToken((v) => v + 1), []);

  useEffect(() => {
    if (!enabled || entityTypes.length === 0) {
      setIsLoading(false);
      return;
    }

    cancelRef.current = false;
    setIsLoading(true);
    setError(null);

    const load = async () => {
      try {
        const result = await apiFetch<any>(
          `/api/v1/pipeline/entities/batch`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              types: entityTypes,
              limit,
              offset,
            }),
          },
          `EntitiesBatch(${typesKey})`
        );

        if (cancelRef.current) return;

        const normalized: Record<string, T[]> = {};
        const results = result?.results || {};
        for (const et of entityTypes) {
          const rows = results[et] || [];
          normalized[et] = Array.isArray(rows) ? rows : [];
        }
        setData(normalized);
      } catch (e: any) {
        if (!cancelRef.current) {
          setError(e?.message || "Failed to load data");
          setData({});
        }
      } finally {
        if (!cancelRef.current) setIsLoading(false);
      }
    };

    load();

    return () => {
      cancelRef.current = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [typesKey, limit, offset, enabled, reloadToken]);

  return { data, isLoading, error, refetch };
}

// ---------------------------------------------------------------------------
// Entity counts — for dashboard KPI widgets
// ---------------------------------------------------------------------------
export function useSupabaseEntityCounts(
  entityTypes: string[],
  options?: Pick<QueryOptions, "enabled">
): SupabaseEntityCountResult {
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const cancelRef = useRef(false);

  const enabled = options?.enabled !== false;
  const typesKey = entityTypes.slice().sort().join(",");

  const refetch = useCallback(() => setReloadToken((v) => v + 1), []);

  useEffect(() => {
    if (!enabled || entityTypes.length === 0) {
      setIsLoading(false);
      return;
    }

    cancelRef.current = false;
    setIsLoading(true);
    setError(null);

    const load = async () => {
      try {
        const result = await apiFetch<any>(
          `/api/v1/pipeline/entities/counts?types=${typesKey}`,
          {},
          `EntityCounts(${typesKey})`
        );

        if (cancelRef.current) return;

        const normalized: Record<string, number> = {};
        const countsData = result?.counts || {};
        for (const et of entityTypes) {
          normalized[et] = countsData[et] || 0;
        }
        setCounts(normalized);
      } catch (e: any) {
        if (!cancelRef.current) {
          setError(e?.message || "Failed to load counts");
          setCounts({});
        }
      } finally {
        if (!cancelRef.current) setIsLoading(false);
      }
    };

    load();

    return () => {
      cancelRef.current = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [typesKey, enabled, reloadToken]);

  return { counts, isLoading, error, refetch };
}
