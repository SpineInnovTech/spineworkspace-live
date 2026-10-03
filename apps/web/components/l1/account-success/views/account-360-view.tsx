"use client";

/**
 * Account 360 — the reference Workbench surface for the WorkbenchProjection
 * contract. Renders ONLY from the versioned, browser-safe WorkbenchProjection.
 *
 * Routed through the canonical projection path (Workbench route →
 * projection-route-loader → DomainViewShell → ProjectionDataProvider). The
 * authorized SharedWorkbench payload reaches this view via useProjectionPayload;
 * the canonical mapToWorkbenchProjection mapper is the single deterministic
 * derivation from the internal model to the browser DTO.
 *
 * QA mode: when Playwright injects window.__WORKBENCH_PROJECTION__ (a complete
 * WorkbenchProjection fixture), render it directly so the fixture matrix drives
 * the exact browser contract the live path produces.
 */

import { useEffect, useLayoutEffect, useState } from "react";
import { mapToWorkbenchProjection } from "@spineworkspace/projection-engine";
import type { SharedWorkbench } from "@spineworkspace/projection-engine";
import type { WorkbenchProjection } from "@spineworkspace/contracts";

import { useProjectionPayload } from "@/lib/hooks/use-hydrate-projection";
import { Account360View } from "@/components/workbench/account-360";

function injectedProjection(): WorkbenchProjection | null {
  if (typeof window === "undefined") return null;
  const candidate = (window as { __WORKBENCH_PROJECTION__?: unknown }).__WORKBENCH_PROJECTION__;
  return candidate && typeof candidate === "object" ? (candidate as WorkbenchProjection) : null;
}

// #region agent log
function dbg(hypothesisId: string, message: string, data: Record<string, unknown>) {
  try {
    fetch("/api/agent-debug-log", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        hypothesisId,
        location: "account-360-view.tsx",
        message,
        data,
        timestamp: Date.now(),
        runId: "post-fix",
      }),
    }).catch(() => {});
  } catch {
    /* ignore */
  }
}
// #endregion

export function Account360DomainView() {
  const payload = useProjectionPayload();
  // Keep SSR + first client paint identical, then apply Playwright fixtures
  // before paint (same contract as /workspace/accounts/:id).
  const [qaProjection, setQaProjection] = useState<WorkbenchProjection | null>(null);

  useLayoutEffect(() => {
    const injected = injectedProjection();
    // #region agent log
    dbg("A", "domain-view layout hydrate", {
      hasInjected: !!injected,
      injectedKpis: injected?.kpis?.length ?? 0,
      hasPayload: !!payload,
      qaMode: !!(window as { __WORKBENCH_QA_MODE__?: boolean }).__WORKBENCH_QA_MODE__,
      path: window.location.pathname,
      viewport: { w: window.innerWidth, h: window.innerHeight },
    });
    // #endregion
    if (injected) setQaProjection(injected);
  }, [payload]);

  // #region agent log
  useEffect(() => {
    const cards = document.querySelectorAll("[data-testid^=kpi-card]").length;
    dbg("C", "domain-view after paint", {
      branch: qaProjection ? "qa" : payload ? "payload" : "empty",
      kpiCardsInDom: cards,
      path: window.location.pathname,
    });
  }, [qaProjection, payload]);
  // #endregion

  if (qaProjection) {
    return <Account360View projection={qaProjection} />;
  }

  if (!payload) {
    return (
      <div
        role="status"
        aria-label="Account 360 projection unavailable"
        className="rounded-lg border bg-card p-4 text-sm text-muted-foreground"
      >
        No authorized projection is available for this Account view.
      </div>
    );
  }

  const projection = mapToWorkbenchProjection(payload.workbench as unknown as SharedWorkbench, {
    route: { entityRef: "account" },
  });
  return <Account360View projection={projection} />;
}
