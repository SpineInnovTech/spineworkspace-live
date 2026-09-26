"use client";

// Projection Route Runtime — resolves the route to a Work section view.
// Takes ProjectionRouteResult (view + authorized payload) → passes to DomainViewShell.
// Part of the User path: Workbench resolves role-specific View → context:fetch → bundle → render.

import { DomainViewShell } from "@/components/projections/domain-view-shell";
import { getRuntimeDomainView } from "@/components/l1/domain-view-runtime-registry";
import type { ComponentType } from "react";
import type { ProjectionRouteResult } from "@/lib/projection-route-loader";

function RouteState({
  name,
  message,
  recovery = "none",
}: {
  name: string;
  message: string;
  recovery?: "none" | "home" | "retry";
}) {
  return (
    <section role="status" aria-label={name} className="mx-auto flex min-h-[360px] max-w-3xl flex-col justify-center gap-5 px-6 py-12 sm:px-12">
      <div className="max-w-xl border-l-2 border-primary pl-6">
        <h2 className="text-2xl font-semibold tracking-tight text-foreground">{name}</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{message}</p>
      </div>
      {recovery !== "none" && (
        <div className="flex flex-wrap items-center gap-3 pl-6">
          <a
            href="/workspace/home"
            className="inline-flex min-h-10 items-center rounded-md border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Go to Home
          </a>
          {recovery === "retry" && (
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex min-h-10 items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Retry loading
            </button>
          )}
        </div>
      )}
    </section>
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
    return <RouteState name="Access denied" message="This view isn't available to your current workspace profile. Ask your workspace administrator to review your access." recovery="home" />;
  }
  if (result.status === "not_found") {
    if (QaView) return <QaView />;
    return <RouteState name="View not found" message="This view isn't part of your current workspace. Choose another authorized view from Work, or return Home." recovery="home" />;
  }
  if (result.status === "error") {
    if (QaView) return <QaView />;
    return <RouteState name="Workspace view unavailable" message="We couldn't load this view from the projection service. Your work hasn't been changed. Retry loading or return Home." recovery="retry" />;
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
