/**
 * use-supabase-entities.ts — Direct Supabase reads for workspace views
 *
 * Replaces the Gateway chain:
 *   Frontend → Gateway → BFF → Spine → Supabase  (10 HTTP hops per view)
 * With:
 *   Frontend → supabase.rpc('get_workspace_entities')  (1 DB call)
 *
 * The RPC function is SECURITY DEFINER — resolves tenant_id from profiles
 * via auth.uid(), queries across domain schemas, returns tenant-scoped data.
 *
 * @see sql-migrations/070_workspace_direct_reads.sql
 * @see sql-migrations/073_explicit_architecture_fallback.sql (A/B fallback)
 */
import { useState, useEffect, useCallback, useRef } from "react";
import { supabase } from "@/utils/supabase/client";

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
        const { data: result, error: rpcError } = await supabase.rpc("get_workspace_entities", {
          p_entity_types: [entityType],
          p_limit: limit,
          p_offset: offset,
        });

        if (cancelRef.current) return;

        if (rpcError) {
          setError(rpcError.message || "Failed to load data");
          setData([]);
          return;
        }

        // result is { "entityType": { rows: [...], _architecture: "A"|"B" } }
        // or legacy { "entityType": [...] } — handle both shapes for backward compat
        const entry = result?.[entityType];
        const rows = Array.isArray(entry) ? entry : (entry?.rows ?? ([] as T[]));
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
// Batch — multiple entity types in ONE RPC call
// ---------------------------------------------------------------------------
// Use this in composite views (e.g. CSM Accounts Hub, Intelligence Center)
// that currently make 4-10 separate useWorkspaceEntities calls.
//
// Example:
//   const { data } = useSupabaseEntitiesBatch(
//     ["account_master", "task_item", "risk", "generated_insight"]
//   );
//   const accounts = data.account_master ?? [];
//   const tasks    = data.task_item ?? [];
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
        const { data: result, error: rpcError } = await supabase.rpc("get_workspace_entities", {
          p_entity_types: entityTypes,
          p_limit: limit,
          p_offset: offset,
        });

        if (cancelRef.current) return;

        if (rpcError) {
          setError(rpcError.message || "Failed to load data");
          setData({});
          return;
        }

        // Ensure every requested key has an array
        // Handles new shape { rows: [...], _architecture } and legacy [...] shape
        const normalized: Record<string, T[]> = {};
        for (const et of entityTypes) {
          const entry = result?.[et];
          const rows = Array.isArray(entry) ? entry : (entry?.rows ?? []);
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
        const { data: result, error: rpcError } = await supabase.rpc("get_entity_count", {
          p_entity_types: entityTypes,
        });

        if (cancelRef.current) return;

        if (rpcError) {
          setError(rpcError.message || "Failed to load counts");
          setCounts({});
          return;
        }

        // Handles new shape { count: N, _architecture } and legacy N shape
        const normalized: Record<string, number> = {};
        for (const et of entityTypes) {
          const entry = result?.[et];
          const count = typeof entry === "number" ? entry : (entry?.count ?? 0);
          normalized[et] = typeof count === "number" ? count : 0;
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
