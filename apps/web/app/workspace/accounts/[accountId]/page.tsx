/**
 * Account 360 route — /workspace/accounts/:accountId
 *
 * Renders the reference WorkbenchProjection-driven surface. The projection is
 * resolved in one of two modes:
 *   1. QA/fixture mode — reads window.__WORKBENCH_PROJECTION__ injected by
 *      Playwright (the Account screenshot-matrix fixtures).
 *   2. Live mode — fetches the canonical WorkbenchProjection from
 *      /api/workbench-projection, which resolves the authorized SharedWorkbench
 *      via loadProjectionRoute and compiles it to the browser-safe DTO
 *      server-side via the canonical mapToWorkbenchProjection mapper. The
 *      browser never receives the internal SharedWorkbench.
 *
 * The page never makes component-specific API calls or reads raw tables — it
 * renders only the compiled WorkbenchProjection.
 */

"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import type { WorkbenchProjection } from "@integratewise/contracts";
import { Account360View } from "@/components/workbench/account-360";

declare global {
  interface Window {
    __WORKBENCH_PROJECTION__?: WorkbenchProjection;
    __WORKBENCH_QA_MODE__?: boolean;
  }
}

function useAccountProjection(accountId: string): {
  projection: WorkbenchProjection | null;
  loading: boolean;
  error: string | null;
} {
  const [projection, setProjection] = useState<WorkbenchProjection | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Fixture / QA mode: the projection is injected by the visual QA harness.
    if (typeof window !== "undefined" && window.__WORKBENCH_PROJECTION__) {
      setProjection(window.__WORKBENCH_PROJECTION__);
      setLoading(false);
      // Model the live projection-refresh path: when the canonical state
      // changes, a refresh event lands a new compiled projection. QA mode
      // re-reads the injected fixture; live mode re-fetches from the API.
      const onRefresh = () => {
        if (window.__WORKBENCH_PROJECTION__) {
          setProjection(window.__WORKBENCH_PROJECTION__);
        }
      };
      window.addEventListener("workbench:projection-refresh", onRefresh);
      return () => window.removeEventListener("workbench:projection-refresh", onRefresh);
    }

    // Live mode: fetch the compiled WorkbenchProjection from the projection API.
    let cancelled = false;
    const load = () =>
      fetch(`/api/workbench-projection?account=${encodeURIComponent(accountId)}`)
        .then(async (res) => {
          if (!res.ok) throw new Error(`Projection fetch failed: ${res.status}`);
          return (await res.json()) as WorkbenchProjection;
        })
        .then((p) => {
          if (!cancelled) {
            setProjection(p);
            setError(null);
            setLoading(false);
          }
        })
        .catch((err) => {
          if (!cancelled) {
            setError(err instanceof Error ? err.message : String(err));
            setLoading(false);
          }
        });
    load();
    window.addEventListener("workbench:projection-refresh", load);
    return () => {
      cancelled = true;
      window.removeEventListener("workbench:projection-refresh", load);
    };
  }, [accountId]);

  return { projection, loading, error };
}

export default function Account360Page() {
  const params = useParams();
  const accountId = (params?.accountId as string) ?? "acme-corp";
  const { projection, loading, error } = useAccountProjection(accountId);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        Loading account…
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <p className="text-sm text-iw-red">Failed to load account projection</p>
          <p className="text-xs text-muted-foreground mt-1">{error}</p>
        </div>
      </div>
    );
  }

  if (!projection) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        No projection available for this account.
      </div>
    );
  }

  return <Account360View projection={projection} />;
}
