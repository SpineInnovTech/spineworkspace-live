/**
 * useSpineData — React hook for fetching real data from Spine via the Gateway API.
 * Replaces mock/demo data throughout the workspace.
 * Falls back to empty arrays when API is not configured (dev mode without backend).
 */

import { useState, useEffect, useCallback } from "react";
import { pipeline, cognitive, workspace } from "../lib/api-client";

function getApiBaseUrl(): string | null {
  try {
    const url = (import.meta as any).env?.VITE_API_BASE_URL;
    return url && url !== "" ? url : null;
  } catch {
    return null;
  }
}

export interface SpineEntity {
  id?: string;
  entity_type: string;
  name: string;
  source?: string;
  source_id?: string;
  data?: Record<string, any>;
  created_at?: string;
  updated_at?: string;
  [key: string]: any;
}

interface UseSpineDataResult<T> {
  data: T;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useSpineEntities(
  entityType?: string,
  limit = 50
): UseSpineDataResult<SpineEntity[]> {
  const [data, setData] = useState<SpineEntity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch_ = useCallback(async () => {
    if (!getApiBaseUrl()) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await pipeline.entities({ type: entityType, limit });
      setData(res?.entities || []);
    } catch (e: any) {
      setError(e?.message || "Failed to fetch entities");
    } finally {
      setLoading(false);
    }
  }, [entityType, limit]);

  useEffect(() => {
    fetch_();
  }, [fetch_]);

  return { data, loading, error, refetch: fetch_ };
}

export function useSpineAccounts(limit = 20): UseSpineDataResult<SpineEntity[]> {
  return useSpineEntities("account", limit);
}

export function useSpineDeals(limit = 20): UseSpineDataResult<SpineEntity[]> {
  return useSpineEntities("deal", limit);
}

export function useSpineContacts(limit = 20): UseSpineDataResult<SpineEntity[]> {
  return useSpineEntities("contact", limit);
}

export function useSpineTickets(limit = 20): UseSpineDataResult<SpineEntity[]> {
  return useSpineEntities("ticket", limit);
}

export function useSpineSignals(limit = 20): UseSpineDataResult<any[]> {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch_ = useCallback(async () => {
    if (!getApiBaseUrl()) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const res = await cognitive.signals();
      setData(res?.signals || []);
    } catch (e: any) {
      setError(e?.message || "Failed to fetch signals");
    } finally {
      setLoading(false);
    }
  }, [limit]);

  useEffect(() => {
    fetch_();
  }, [fetch_]);

  return { data, loading, error, refetch: fetch_ };
}

export function useDashboardStats(): UseSpineDataResult<{
  entity_count: number;
  active_signals: number;
  pending_approvals: number;
  connectors: any[];
}> {
  const emptyStats = { entity_count: 0, active_signals: 0, pending_approvals: 0, connectors: [] };
  const [data, setData] = useState(emptyStats);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch_ = useCallback(async () => {
    if (!getApiBaseUrl()) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const [dashboardRes, queueRes] = await Promise.all([
        workspace.dashboard("all"),
        cognitive.hitlQueue().catch(() => ({ approvals: [] })),
      ]);
      setData({
        entity_count: Number((dashboardRes as any)?.entity_count || 0),
        active_signals: Array.isArray((dashboardRes as any)?.signals)
          ? (dashboardRes as any).signals.length
          : 0,
        pending_approvals: Array.isArray((queueRes as any)?.approvals)
          ? (queueRes as any).approvals.length
          : 0,
        connectors: Array.isArray((dashboardRes as any)?.tenant_domains)
          ? (dashboardRes as any).tenant_domains
          : [],
      });
    } catch (e: any) {
      setError(e?.message || "Failed to fetch dashboard stats");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch_();
  }, [fetch_]);

  return { data, loading, error, refetch: fetch_ };
}
