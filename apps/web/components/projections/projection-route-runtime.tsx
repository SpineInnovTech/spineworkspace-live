"use client";

// Projection Route Runtime — resolves the route to a Work section view.
// Takes ProjectionRouteResult (view + authorized payload) → passes to DomainViewShell.
// Part of the User path: Workbench resolves role-specific View → context:fetch → bundle → render.

import { DomainViewShell } from "@/components/projections/domain-view-shell";
import type { ProjectionRouteResult } from "@/lib/projection-route-loader";

function RouteState({ name, message }: { name: string; message: string }) {
  return (
    <div role="status" aria-label={name} className="rounded-lg border bg-card p-4 text-sm">
      {message}
    </div>
  );
}

export function ProjectionRouteRuntime({ result }: { result: ProjectionRouteResult }) {
  if (result.status === "forbidden") {
    return <RouteState name="Projection forbidden" message={result.message} />;
  }
  if (result.status === "not_found") {
    return <RouteState name="Projection not found" message={result.message} />;
  }
  if (result.status === "error") {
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
