/**
 * Workbench Assembled Route Hook — replaces individual /api/* fan-out
 *
 * Optimization: Browser → Workbench Worker assembles via service bindings
 * instead of: Browser → Workbench → Gateway → multiple services
 *
 * Reference: ADR-2026-10-07-02, services/workbench/src/assembled-route.ts
 *
 * The worker returns AssembledWorkbenchRoute (contractVersion
 * "workbench-route.v1"): top-level slices `{ status, data }`, authorization
 * "ok" | "denied". Older callers and tests still send a legacy envelope
 * `{ businessContext, degraded, source }`. Both are accepted. A skipped or
 * unavailable slice is not a row list — callers keep prior data for those.
 */

import { useEffect, useState } from "react";

export type HydrationLevel = "instant" | "deep" | "operational";

export interface AssembledRouteParams {
  route?: string;
  account?: string;
  entity?: string;
  hydration?: HydrationLevel;
}

export type AssembledSliceStatus = "ready" | "empty" | "skipped" | "unavailable";

/** Spine row shape Home / Tasks / My Work already map. */
export interface SpineWorkRow {
  id: string;
  name?: string;
  status?: string;
  data?: Record<string, unknown>;
  updated_at?: string;
}

export interface AssembledRouteError extends Error {
  status?: number;
}

export interface AssembledRouteData {
  ok?: boolean;
  contractVersion?: string;
  authorization?: "allowed" | "denied" | "ok";
  degraded?: boolean;
  source?: string;
  identity?: {
    tenantId: string;
    workspaceId?: string;
    principalId: string;
    accountId?: string;
    entityId?: string;
    projectionId?: string;
    routeId: string;
  };
  requirements?: {
    maturity?: "day1" | "operational" | "complete" | "gradual";
    hydration?: HydrationLevel;
  } | Record<string, unknown>;
  businessContext?: {
    goals?: unknown[];
    kpis?: unknown[];
    signals?: unknown[];
    work?: unknown[];
    evidence?: unknown[];
    [key: string]: unknown;
  };
  work?: unknown;
  signals?: unknown;
  goals?: unknown;
  kpis?: unknown;
  capabilities?: unknown;
  continuity?: unknown;
  account?: unknown;
  entity?: unknown;
  data?: {
    businessContext?: AssembledRouteData["businessContext"];
    work?: unknown[];
    signals?: unknown[];
    capabilities?: unknown[];
    continuity?: unknown;
    [key: string]: unknown;
  };
  telemetry?: {
    assemblyDurationMs: number;
    sourcesReached: number;
    sourcesFailed: number;
  };
  [key: string]: unknown;
}

export interface UseAssembledRouteResult {
  data: AssembledRouteData | null;
  loading: boolean;
  error: AssembledRouteError | null;
  refetch: () => void;
}

export interface AssembledRowsRead {
  /** ready or empty — replace prior rows. skipped/unavailable/absent — keep prior. */
  present: boolean;
  status: AssembledSliceStatus | "legacy" | "absent";
  rows: SpineWorkRow[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function asString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

const SLICE_STATUSES = new Set<AssembledSliceStatus>(["ready", "empty", "skipped", "unavailable"]);

function sliceStatus(value: unknown): AssembledSliceStatus | null {
  if (!isRecord(value)) return null;
  const status = value.status;
  return typeof status === "string" && SLICE_STATUSES.has(status as AssembledSliceStatus)
    ? (status as AssembledSliceStatus)
    : null;
}

/** Normalize one work row from either SpineItem or AssembledOpenWork. */
export function normalizeSpineWorkRow(row: unknown): SpineWorkRow | null {
  if (!isRecord(row)) return null;
  if (asString(row.workId) || ("title" in row && !("id" in row))) {
    const id = asString(row.workId) ?? asString(row.id);
    if (!id) return null;
    const title = asString(row.title) ?? asString(row.name) ?? "Work";
    const status = asString(row.status);
    const existing = isRecord(row.data) ? row.data : {};
    return {
      id,
      name: title,
      status,
      updated_at: asString(row.updated_at) ?? asString(row.dueAt) ?? undefined,
      data: {
        ...existing,
        work_type: asString(row.workType) ?? asString(existing.work_type) ?? "",
        status: status ?? asString(existing.status),
        priority: asString(row.priority) ?? asString(existing.priority) ?? "medium",
        due_at: row.dueAt ?? existing.due_at ?? null,
        objective: row.objective ?? existing.objective ?? null,
        related_entity_ids: row.relatedEntityIds ?? existing.related_entity_ids ?? [],
      },
    };
  }
  const id = asString(row.id);
  if (!id) return null;
  return {
    id,
    name: asString(row.name),
    status: asString(row.status),
    updated_at: asString(row.updated_at),
    data: isRecord(row.data) ? row.data : {},
  };
}

function normalizeRowList(value: unknown): SpineWorkRow[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((row) => {
    const normalized = normalizeSpineWorkRow(row);
    return normalized ? [normalized] : [];
  });
}

function legacyContext(payload: AssembledRouteData): AssembledRouteData["businessContext"] | null {
  if (isRecord(payload.businessContext)) return payload.businessContext;
  if (isRecord(payload.data) && isRecord(payload.data.businessContext)) {
    return payload.data.businessContext as AssembledRouteData["businessContext"];
  }
  return null;
}

/**
 * Read one assembled slice, or the matching legacy businessContext array.
 * `present: false` means the caller must not wipe server or previous rows.
 */
export function readAssembledRows(
  payload: AssembledRouteData | null | undefined,
  key: "work" | "signals" | "goals" | "kpis"
): AssembledRowsRead {
  if (!payload) return { present: false, status: "absent", rows: [] };

  const slice = payload[key];
  const status = sliceStatus(slice);
  if (status) {
    if (status === "skipped" || status === "unavailable") {
      return { present: false, status, rows: [] };
    }
    const data = isRecord(slice) ? slice.data : [];
    return { present: true, status, rows: normalizeRowList(data) };
  }

  const legacy = legacyContext(payload);
  if (legacy && Array.isArray(legacy[key])) {
    return { present: true, status: "legacy", rows: normalizeRowList(legacy[key]) };
  }
  // `businessContext: {}` with degraded is an incomplete read (absent).
  // The same object without degraded is an honest empty list.
  if (legacy && payload.degraded !== true) {
    return { present: true, status: "legacy", rows: [] };
  }

  if (Array.isArray(slice)) {
    return { present: true, status: "legacy", rows: normalizeRowList(slice) };
  }
  if (isRecord(payload.data) && Array.isArray(payload.data[key])) {
    return { present: true, status: "legacy", rows: normalizeRowList(payload.data[key]) };
  }

  return { present: false, status: "absent", rows: [] };
}

export function assembledRouteDenied(
  error: AssembledRouteError | null | undefined,
  payload?: AssembledRouteData | null
): boolean {
  if (error?.status === 401 || error?.status === 403) return true;
  return payload?.authorization === "denied";
}

/** Degraded only when the payload says so. A thrown fetch error is separate. */
export function assembledRouteDegraded(payload: AssembledRouteData | null | undefined): boolean {
  return payload?.degraded === true;
}

function routeError(status: number, statusText: string): AssembledRouteError {
  const error = new Error(`Assembled route failed: ${status} ${statusText}`) as AssembledRouteError;
  error.status = status;
  return error;
}

/**
 * Fetch assembled route data using the optimized Workbench service binding path.
 *
 * @param params Route parameters (route, account, entity, hydration level)
 * @param enabled Whether to auto-fetch on mount (default: true). Home passes
 *   false while a server Business Context payload is already on screen.
 */
export function useAssembledRoute(
  params: AssembledRouteParams = {},
  enabled = true
): UseAssembledRouteResult {
  const [data, setData] = useState<AssembledRouteData | null>(null);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState<AssembledRouteError | null>(null);
  const [trigger, setTrigger] = useState(0);

  const route = params.route ?? "my-work";
  const hydration = params.hydration ?? "operational";

  useEffect(() => {
    if (!enabled) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const url = new URL("/_workbench/assembled-route", window.location.origin);
        url.searchParams.set("route", route);
        url.searchParams.set("hydration", hydration);
        if (params.account) url.searchParams.set("account", params.account);
        if (params.entity) url.searchParams.set("entity", params.entity);

        const response = await fetch(url.toString(), {
          credentials: "include",
          headers: {
            "X-Request-Id": crypto.randomUUID(),
          },
        });

        if (!response.ok) {
          throw routeError(response.status, response.statusText);
        }

        const assembled = (await response.json()) as AssembledRouteData;
        if (!cancelled) {
          setData(assembled);
          setLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          const next =
            err instanceof Error ? (err as AssembledRouteError) : routeError(0, String(err));
          setError(next);
          setLoading(false);
        }
      }
    };

    void fetchData();

    return () => {
      cancelled = true;
    };
  }, [route, hydration, params.account, params.entity, enabled, trigger]);

  const refetch = () => setTrigger((t) => t + 1);

  return { data, loading, error, refetch };
}

/**
 * Fetch assembled route data imperatively (for event handlers, callbacks).
 */
export async function fetchAssembledRoute(
  params: AssembledRouteParams = {}
): Promise<AssembledRouteData> {
  const route = params.route ?? "my-work";
  const hydration = params.hydration ?? "operational";

  const url = new URL("/_workbench/assembled-route", window.location.origin);
  url.searchParams.set("route", route);
  url.searchParams.set("hydration", hydration);
  if (params.account) url.searchParams.set("account", params.account);
  if (params.entity) url.searchParams.set("entity", params.entity);

  const response = await fetch(url.toString(), {
    credentials: "include",
    headers: {
      "X-Request-Id": crypto.randomUUID(),
    },
  });

  if (!response.ok) {
    throw routeError(response.status, response.statusText);
  }

  return response.json();
}

/**
 * Check if current environment supports assembled routes
 * (Workbench Worker with service bindings)
 */
export async function supportsAssembledRoutes(): Promise<boolean> {
  try {
    const response = await fetch("/bootstrap", { cache: "no-store" });
    if (!response.ok) return false;
    const data = (await response.json()) as { gatewayBound?: boolean };
    return data.gatewayBound === true;
  } catch {
    return false;
  }
}
