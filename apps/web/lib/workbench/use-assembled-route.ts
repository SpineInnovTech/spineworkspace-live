/**
 * Workbench Assembled Route Hook — replaces individual /api/* fan-out
 *
 * Optimization: Browser → Workbench Worker assembles via service bindings
 * instead of: Browser → Workbench → Gateway → multiple services
 *
 * Reference: ADR-2026-10-07-02, services/workbench/src/assembled-route.ts
 */

import { useEffect, useState } from "react";

export type HydrationLevel = "instant" | "deep" | "operational";

export interface AssembledRouteParams {
  route?: string;
  account?: string;
  entity?: string;
  hydration?: HydrationLevel;
}

export interface AssembledRouteData {
  ok: boolean;
  authorization: "allowed" | "denied";
  degraded: boolean;
  identity: {
    tenantId: string;
    workspaceId?: string;
    principalId: string;
    accountId?: string;
    entityId?: string;
    projectionId?: string;
    routeId: string;
  };
  requirements: {
    maturity: "day1" | "operational" | "complete";
    hydration: HydrationLevel;
  };
  data: {
    businessContext?: unknown;
    work?: unknown[];
    signals?: unknown[];
    capabilities?: unknown[];
    continuity?: unknown;
    [key: string]: unknown;
  };
  telemetry: {
    assemblyDurationMs: number;
    sourcesReached: number;
    sourcesFailed: number;
  };
}

export interface UseAssembledRouteResult {
  data: AssembledRouteData | null;
  loading: boolean;
  error: Error | null;
  refetch: () => void;
}

/**
 * Fetch assembled route data using the optimized Workbench service binding path
 *
 * @param params Route parameters (route, account, entity, hydration level)
 * @param enabled Whether to auto-fetch on mount (default: true)
 * @returns Assembled route data, loading state, error, and refetch function
 *
 * @example
 * ```tsx
 * function MyWorkView() {
 *   const { data, loading, error } = useAssembledRoute({
 *     route: "my-work",
 *     hydration: "operational"
 *   });
 *
 *   if (loading) return <Skeleton />;
 *   if (error) return <Error message={error.message} />;
 *
 *   return <WorkList items={data?.data.work ?? []} />;
 * }
 * ```
 */
export function useAssembledRoute(
  params: AssembledRouteParams = {},
  enabled = true
): UseAssembledRouteResult {
  const [data, setData] = useState<AssembledRouteData | null>(null);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState<Error | null>(null);
  const [trigger, setTrigger] = useState(0);

  const route = params.route ?? "my-work";
  const hydration = params.hydration ?? "operational";

  useEffect(() => {
    if (!enabled) return;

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
          const failure = new Error(
            `Assembled route failed: ${response.status} ${response.statusText}`
          ) as Error & { status?: number };
          failure.status = response.status;
          throw failure;
        }

        const assembled = (await response.json()) as AssembledRouteData;
        if (!cancelled) {
          setData(assembled);
          setLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err : new Error(String(err)));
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
 * Fetch assembled route data imperatively (for event handlers, callbacks)
 *
 * @param params Route parameters
 * @returns Promise<AssembledRouteData>
 *
 * @example
 * ```tsx
 * async function handleAction() {
 *   const data = await fetchAssembledRoute({ route: "account-360", account: accountId });
 *   console.log(data.data.businessContext);
 * }
 * ```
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
    throw new Error(
      `Assembled route failed: ${response.status} ${response.statusText}`
    );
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
