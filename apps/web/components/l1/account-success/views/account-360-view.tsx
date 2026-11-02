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

import { useLayoutEffect, useState } from "react";
import { mapToWorkbenchProjection } from "@spineworkspace/projection-engine";
import type { SharedWorkbench } from "@spineworkspace/projection-engine";
import type { WorkbenchProjection } from "@spineworkspace/contracts";

import { focusAccountProjection } from "@/lib/account-projection";
import { useProjectionPayload } from "@/lib/hooks/use-hydrate-projection";
import { Account360View } from "@/components/workbench/account-360";

function injectedProjection(): WorkbenchProjection | null {
  if (typeof window === "undefined") return null;
  const candidate = (window as { __WORKBENCH_PROJECTION__?: unknown }).__WORKBENCH_PROJECTION__;
  return candidate && typeof candidate === "object" ? (candidate as WorkbenchProjection) : null;
}

export function Account360DomainView() {
  const payload = useProjectionPayload();
  // Keep SSR + first client paint identical, then apply Playwright fixtures
  // before paint (same contract as /workspace/accounts/:id).
  const [qaProjection, setQaProjection] = useState<WorkbenchProjection | null>(null);

  useLayoutEffect(() => {
    const injected = injectedProjection();
    if (injected) setQaProjection(injected);
  }, [payload]);

  // A ready gateway compose is the account story. The injected fixture is only
  // the visual harness fallback when no authorized payload was supplied.
  if (payload) {
    const projection = mapToWorkbenchProjection(payload.workbench as unknown as SharedWorkbench, {
      route: { entityRef: "account" },
    });
    return (
      <Account360View
        projection={focusAccountProjection(
          projection,
          payload.workbench.profile?.dimensions?.activeEntityId
        )}
      />
    );
  }

  if (qaProjection) {
    return <Account360View projection={qaProjection} />;
  }

  if (!payload) {
    return (
      <div
        role="status"
        aria-label="Account 360 projection unavailable"
        className="rounded-lg border bg-white border-[var(--iw-border)] p-4 text-sm text-muted-foreground"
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
