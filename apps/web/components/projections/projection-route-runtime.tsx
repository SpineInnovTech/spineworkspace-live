"use client";

// Projection Route Runtime — resolves the route to a Work section view.
// Takes ProjectionRouteResult (view + authorized payload) → passes to DomainViewShell.
// Part of the User path: Workbench resolves role-specific View → context:fetch → bundle → render.

import { DomainViewShell } from "@/components/projections/domain-view-shell";
import { getRuntimeDomainView } from "@/components/l1/domain-view-runtime-registry";
import type { ComponentType } from "react";
import type { ProjectionRouteResult } from "@/lib/projection-route-loader";

function RouteState({ name, message }: { name: string; message: string }) {
  return (
    <div role="status" aria-label={name} className="rounded-lg border bg-card p-4 text-sm">
      {message}
    </div>
  );
}

/**
 * Visual-QA fallback: when the harness injected a WorkbenchProjection and no
 * gateway resolved the route, resolve the registered domain view directly.
 * The view self-reads window.__WORKBENCH_PROJECTION__, so this exercises the
 * canonical domain-view composition rather than a test-only mount. Never
 * active outside __WORKBENCH_QA_MODE__.
 */
function qaViewFor(viewPath?: string): ComponentType | null {
  if (
    typeof window === "undefined" ||
    !(window as any).__WORKBENCH_QA_MODE__ ||
    !(window as any).__WORKBENCH_PROJECTION__ ||
    !viewPath
  ) {
    return null;
  }
  const [domain, view] = viewPath.split("/");
  return getRuntimeDomainView(domain ?? "", view ?? "") ?? null;
}

export function ProjectionRouteRuntime({
  result,
  requestedViewPath,
}: {
  result: ProjectionRouteResult;
  requestedViewPath?: string;
}) {
  const QaView = result.status === "ready" ? null : qaViewFor(requestedViewPath);

  if (result.status === "forbidden") {
    return <RouteState name="Projection forbidden" message={result.message} />;
  }
  if (result.status === "not_found") {
    if (QaView) return <QaView />;
    return <RouteState name="Projection not found" message={result.message} />;
  }
  if (result.status === "error") {
    if (QaView) return <QaView />;
    return <RouteState name="Projection error" message={result.message} />;
  }
  return (
    <DomainViewShell
      key={result.authorityKey}
      status="ready"
      requestedViewPath={result.view.path}
      view={result.view}
      authorizedPayload={result.payload}
      activeContext={result.activeContext}
      activeContextState={result.activeContextState}
    />
  );
}
