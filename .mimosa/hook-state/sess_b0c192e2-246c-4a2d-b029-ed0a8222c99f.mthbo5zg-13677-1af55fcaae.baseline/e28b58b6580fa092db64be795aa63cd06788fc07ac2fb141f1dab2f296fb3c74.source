"use client";

import useSWR from "swr";

/**
 * Data hooks for the IntegrateWise Workbench.
 *
 * ARCHITECTURAL CHANGE (wiring audit 2026-08-11):
 * These hooks previously called Supabase directly from the browser,
 * violating the frozen architecture (AGENTS.md §12: "No AI or agent
 * has direct access to the Neon canonical database").
 *
 * Now all hooks go through Next.js API routes which proxy to the
 * Gateway Worker (gateway.dev.integratewise.ai) → D1 Spine cache.
 *
 * Entity-typed data (tasks, events, emails, etc.) is fetched via
 * /api/spine/entities?type=<entityType> which returns canonical
 * Spine entities from D1.
 */

// ── Generic fetcher ──────────────────────────────────────────────────────────

export async function apiFetcher<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`API ${res.status}: ${res.statusText}`);
  }
  return res.json();
}

// ── Spine entity URL builder ────────────────────────────────────────────────
// Pure, testable key builder. Distinct filter inputs MUST produce distinct
// URLs so SWR keeps separate cache entries per parameter set. Exported so
// use-data.test.ts can assert cache isolation without rendering React.

/** Shape of a Spine entity row returned by /api/spine/entities. */
export interface SpineEntityRow {
  id: string;
  type: string;
  name: string;
  email?: string;
  workspace?: string;
  metadata?: Record<string, unknown>;
  updatedAt?: string;
  [key: string]: unknown;
}

/** Response envelope from /api/spine/entities. */
export interface SpineEntitiesResponse {
  data: SpineEntityRow[];
  total: number;
}

export interface SpineEntitiesQuery {
  type?: string;
  limit?: number;
  date?: string;
  category?: string;
  source?: string;
}

export function spineEntitiesKey(query: SpineEntitiesQuery = {}): string {
  const params = new URLSearchParams();
  if (query.type) params.set("type", query.type);
  if (query.limit != null) params.set("limit", String(query.limit));
  if (query.date) params.set("date", query.date);
  if (query.category) params.set("category", query.category);
  if (query.source) params.set("source", query.source);
  return `/api/spine/entities?${params}`;
}

// ── Spine entity hooks ─────────────────────────────────────────────────────
// These use the wired /api/spine/entities endpoint which proxies
// to Gateway → D1. Each hook filters by entity type.

export function useSpineEntities(entityType?: string, limit = 50) {
  return useSWR<SpineEntitiesResponse>(spineEntitiesKey({ type: entityType, limit }), apiFetcher, {
    revalidateOnFocus: false,
    dedupingInterval: 30000,
  });
}

// Tasks — Spine entity type "task"
export function useTasks() {
  const { data, error, isLoading, mutate } = useSWR<SpineEntitiesResponse>(
    spineEntitiesKey({ type: "task", limit: 50 }),
    apiFetcher,
    { revalidateOnFocus: false, dedupingInterval: 30000 }
  );
  return {
    data: data?.data || [],
    error,
    isLoading,
    mutate,
  };
}

// Calendar events — Spine entity type "event"
export function useCalendarEvents(date?: Date) {
  const { data, error, isLoading, mutate } = useSWR<SpineEntitiesResponse>(
    spineEntitiesKey({
      type: "event",
      limit: 50,
      date: date ? date.toISOString().split("T")[0] : undefined,
    }),
    apiFetcher,
    { revalidateOnFocus: false, dedupingInterval: 30000 }
  );
  return {
    data: data?.data || [],
    error,
    isLoading,
    mutate,
  };
}

// Emails — Spine entity type "email"
export function useEmails(folder = "inbox") {
  const { data, error, isLoading, mutate } = useSWR<SpineEntitiesResponse>(
    spineEntitiesKey({ type: "email", limit: 20, category: folder }),
    apiFetcher,
    { revalidateOnFocus: false, dedupingInterval: 30000 }
  );
  return {
    data: data?.data || [],
    error,
    isLoading,
    mutate,
  };
}

// Drive files — Spine entity type "document"
export function useDriveFiles() {
  const { data, error, isLoading, mutate } = useSWR<SpineEntitiesResponse>(
    spineEntitiesKey({ type: "document", limit: 20 }),
    apiFetcher,
    { revalidateOnFocus: false, dedupingInterval: 30000 }
  );
  return {
    data: data?.data || [],
    error,
    isLoading,
    mutate,
  };
}

// Activities — Spine entity type "activity"
export function useActivities(limit = 10) {
  const { data, error, isLoading, mutate } = useSWR<SpineEntitiesResponse>(
    spineEntitiesKey({ type: "activity", limit }),
    apiFetcher,
    { revalidateOnFocus: false, dedupingInterval: 15000 }
  );
  return {
    data: data?.data || [],
    error,
    isLoading,
    mutate,
  };
}

// Documents — Spine entity type "document" with optional category filter
export function useDocuments(category?: string) {
  const { data, error, isLoading, mutate } = useSWR<SpineEntitiesResponse>(
    spineEntitiesKey({ type: "document", limit: 50, category }),
    apiFetcher,
    { revalidateOnFocus: false, dedupingInterval: 30000 }
  );
  return {
    data: data?.data || [],
    error,
    isLoading,
    mutate,
  };
}

// Metrics — Gateway workspace dashboard
export function useMetrics() {
  const { data, error, isLoading, mutate } = useSWR<Record<string, unknown>>(
    "/api/platform/api/v1/workspace/dashboard",
    apiFetcher,
    { revalidateOnFocus: false, dedupingInterval: 60000 }
  );
  return {
    data: data || {},
    error,
    isLoading,
    mutate,
  };
}

// Interactions — Spine entity type "interaction"
export function useInteractions(source?: string, limit = 50) {
  const { data, error, isLoading, mutate } = useSWR<SpineEntitiesResponse>(
    spineEntitiesKey({ type: "interaction", limit, source }),
    apiFetcher,
    { revalidateOnFocus: false, dedupingInterval: 30000 }
  );
  return {
    data: data?.data || [],
    error,
    isLoading,
    mutate,
  };
}

export interface SearchResults {
  documents?: any[];
  tasks?: any[];
  metrics?: any[];
  results?: any[];
}

// Search — uses the existing /api/search endpoint
export function useSearch(query: string) {
  const { data, error, isLoading, mutate } = useSWR<SearchResults | any>(
    query ? `/api/search?q=${encodeURIComponent(query)}` : null,
    apiFetcher,
    { revalidateOnFocus: false, dedupingInterval: 10000 }
  );
  return {
    data: (data || { documents: [], tasks: [], metrics: [], results: [] }) as SearchResults,
    error,
    isLoading,
    mutate,
  };
}
