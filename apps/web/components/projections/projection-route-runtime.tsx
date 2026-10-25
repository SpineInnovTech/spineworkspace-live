"use client";

// Projection Route Runtime — resolves the route to a Work section view.
// Takes ProjectionRouteResult (view + authorized payload) → passes to DomainViewShell.
// Part of the User path: Workbench resolves role-specific View → context:fetch → bundle → render.

import { useLayoutEffect, useState, type ComponentType, type ReactNode } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { WorkRegionSlots } from "@/components/projections/work-region-slots";
import { KpiStrip, WorkContextRail } from "@/components/projections/work-context-rail";
import { WorkbenchScopedContextRibbon } from "@/components/workbench/workbench-scoped-context-ribbon";
import { approveWorkbenchCapabilityPlan } from "@/lib/workbench/governed-capability-flow";
import { getRuntimeDomainView } from "@/components/l1/domain-view-runtime-registry";
import type { ProjectionRouteResult } from "@/lib/projection-route-loader";
import type { CanvasBlockDefinition } from "@/lib/projection-registry/registry";
import { PublishNavSummary } from "@/lib/hooks/use-nav-summary";

function PublishWorkbenchScope(_props: { scope: unknown }) {
  return null;
}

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
        <h2 className="font-display text-2xl font-semibold tracking-tight text-foreground">{name}</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{message}</p>
      </div>
      {recovery !== "none" && (
        <div className="flex flex-wrap items-center gap-3 pl-6">
          <a
            href="/home"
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
    process.env.NODE_ENV === "production" ||
    typeof window === "undefined" ||
    !(window as any).__WORKBENCH_QA_MODE__ ||
    !(window as any).__WORKBENCH_PROJECTION__ ||
    !viewPath
  ) {
    return null;
  }
  const parts = viewPath.split("/").filter(Boolean);
  if (parts.length >= 2) {
    return getRuntimeDomainView(parts[0] ?? "", parts.slice(1).join("/")) ?? null;
  }
  // Bare view ids (e.g. "account-360") — resolve against the injected projection's
  // department, then common Account Success fallback used by the visual fixtures.
  const department =
    (window as any).__WORKBENCH_PROJECTION__?.workspace?.department ??
    (window as any).__WORKBENCH_PROJECTION__?.workspace?.projectionId ??
    "";
  return getRuntimeDomainView(String(department), viewPath) ?? null;
}

export function ProjectionRouteRuntime({
  result,
  requestedViewPath,
  canvasBlocks,
  readyContent,
}: {
  result: ProjectionRouteResult;
  requestedViewPath?: string;
  canvasBlocks?: CanvasBlockDefinition[];
  /**
   * Optional surface rendered in place of WorkRegionSlots when the route is
   * authorized-ready (e.g. MyWorkCanvas on /workspace/my-work). Authority
   * states, nav-summary publishing, and the Twin rail stay in force — only
   * the generic domain dashboard is suppressed, per the blueprint
   * composition contract (no duplicate dashboards).
   */
  readyContent?: ReactNode;
}) {
  // SSR cannot see Playwright window.__WORKBENCH_* globals. Computing QaView
  // during the first client render mismatches the server RouteState HTML and
  // can leave the error shell mounted (empty kpiStates). Activate QA views in
  // useLayoutEffect so SSR + first paint match, then swap before paint.
  const [QaView, setQaView] = useState<ComponentType | null>(null);

  useLayoutEffect(() => {
    if (result.status === "ready") {
      setQaView(null);
      return;
    }
    const next = qaViewFor(requestedViewPath);
    setQaView(() => next);
  }, [result.status, requestedViewPath]);

  const router = useRouter();

  const searchParams = useSearchParams();
  const requestedEntityId = searchParams.get("entityId") ?? searchParams.get("entity");

  // Loader messages surface verbatim: each failure mode carries its own
  // honest cause (unknown view vs authority mismatch vs Gateway outage).
  // Collapsing them into generic copy would hide the reason from the user.
  if (result.status === "forbidden") {
    return <RouteState name="Access denied" message={result.message} recovery="home" />;
  }
  if (result.status === "not_found") {
    if (QaView) return <QaView />;
    return <RouteState name="View not found" message={result.message} recovery="home" />;
  }
  if (result.status === "error") {
    if (QaView) return <QaView />;
    return (
      <RouteState name="Workspace view unavailable" message={result.message} recovery="retry" />
    );
  }
  // Navigation may update URL hints before the fresh authorized RSC result.
  // Suppress the previous entity's context during that transition.
  const requestedWorkId = searchParams.get("workId");
  const activeContext =
    (requestedEntityId && result.activeContext?.selection.entityId !== requestedEntityId) ||
    (requestedWorkId &&
      result.activeContext?.workRoot &&
      result.activeContext.workRoot.workId !== requestedWorkId)
      ? null
      : result.activeContext;
  const activeContextState: typeof result.activeContextState =
    activeContext === result.activeContext ? result.activeContextState : "unavailable";
  const currentResult = { ...result, activeContext, activeContextState };

  // Approve a pending governed action_proposals row — the ONLY approve path
  // on the rail. It hits the capability-plans gate (pending→approved →
  // Govern→Hermes), never a status-only flip.
  const onApproveProposal = async (proposalId: string) => {
    try {
      await approveWorkbenchCapabilityPlan(proposalId);
      router.refresh();
    } catch {
      // The governed endpoint reports its own denial; the rail keeps the
      // pending proposal visible rather than pretending it was approved.
    }
  };

  const goalsAccountId =
    result.activeContext?.selection.entityType?.toLowerCase() === "account"
      ? result.activeContext.selection.entityId
      : undefined;

  return (
    <>
      {/* Governed nav counts — published only when the canvas carried them. */}
      <PublishNavSummary summary={result.navigationSummary ?? null} />
      <PublishWorkbenchScope scope={result.scopeAvailable ?? null} />
      <div className="flex h-full min-h-0">
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="shrink-0 space-y-3 border-b border-border px-4 py-3 sm:px-6">
            <WorkbenchScopedContextRibbon
              goalsContext={result.activeContext?.goalsContext}
              domainLabel={result.view.label}
              accountId={goalsAccountId}
            />
            {result.activeContext ? <KpiStrip bundle={result.activeContext} /> : null}
          </div>
          <WorkRegionSlots
            workbenchContent={readyContent}
            readyResult={currentResult}
            authorityKey={result.authorityKey}
            profile={result.profile}
            view={result.view}
            canvasBlocks={canvasBlocks}
            authorizedPayload={result.payload}
            activeContext={activeContext}
            activeContextState={activeContextState}
          />
        </div>
        {/* Twin rail — proposals, governed approve, business context,
            evidence, signals. Hidden below xl (self-managed). */}
        <WorkContextRail
          payload={result.payload}
          activeContext={activeContext}
          onApproveProposal={onApproveProposal}
        />
      </div>
    </>
  );
}
