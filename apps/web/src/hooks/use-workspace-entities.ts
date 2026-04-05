import { useState, useEffect, useCallback } from "react";
import { apiFetch } from "@/lib/api-client";

export interface UseWorkspaceEntitiesResult<T = any> {
  data: T[];
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useWorkspaceEntities<T = any>(
  entityType: string,
  params?: Record<string, string>
): UseWorkspaceEntitiesResult<T> {
  const [data, setData] = useState<T[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  const refetch = useCallback(() => setReloadToken((v) => v + 1), []);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const qs = new URLSearchParams({ entity_type: entityType, ...params });
        const res = await apiFetch<{ entities?: T[] }>(
          `/api/v1/workspace/entities?${qs.toString()}`,
          {},
          `Entities(${entityType})`
        );
        if (!cancelled) setData(res.entities || []);
      } catch (e: any) {
        if (!cancelled) {
          setError(e?.message || "Failed to load data");
          setData([]);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [entityType, JSON.stringify(params), reloadToken]);

  return { data, isLoading, error, refetch };
}

export function useWorkspaceProjection<T = any>(
  department: string
): UseWorkspaceEntitiesResult<T> & { projection: any } {
  const [data, setData] = useState<T[]>([]);
  const [projection, setProjection] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  const refetch = useCallback(() => setReloadToken((v) => v + 1), []);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const res = await apiFetch<any>(
          `/api/v1/workspace/projection/${department}`,
          {},
          `Projection(${department})`
        );
        if (!cancelled) {
          setProjection(res);
          setData(res?.entities || res?.data || []);
        }
      } catch (e: any) {
        if (!cancelled) {
          setError(e?.message || "Failed to load projection");
          setData([]);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [department, reloadToken]);

  return { data, isLoading, error, refetch, projection };
}

export function useWorkspaceDashboard(domain?: string) {
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  const refetch = useCallback(() => setReloadToken((v) => v + 1), []);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const qs = domain ? `?domain=${domain}` : "";
        const res = await apiFetch<any>(
          `/api/v1/workspace/dashboard${qs}`,
          {},
          `Dashboard(${domain || "all"})`
        );
        if (!cancelled) setData(res);
      } catch (e: any) {
        if (!cancelled) {
          setError(e?.message || "Failed to load dashboard");
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [domain, reloadToken]);

  return { data, isLoading, error, refetch };
}

export function useAdminData<T = any>(endpoint: string) {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  const refetch = useCallback(() => setReloadToken((v) => v + 1), []);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const res = await apiFetch<T>(endpoint, {}, `Admin(${endpoint})`);
        if (!cancelled) setData(res);
      } catch (e: any) {
        if (!cancelled) {
          setError(e?.message || "Failed to load admin data");
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [endpoint, reloadToken]);

  return { data, isLoading, error, refetch };
}
