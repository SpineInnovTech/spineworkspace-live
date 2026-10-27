"use client";

// Projection Route Runtime — resolves the route to a Work section view.
// Takes ProjectionRouteResult (view + authorized payload) → passes to DomainViewShell.
// Part of the User path: Workbench resolves role-specific View → context:fetch → bundle → render.

import { useEffect, useLayoutEffect, useState, type ComponentType, type ReactNode } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { WorkRegionSlots } from "@/components/projections/work-region-slots";
import { KpiStrip, WorkContextRail } from "@/components/projections/work-context-rail";
import { WorkbenchScopedContextRibbon } from "@/components/workbench/workbench-scoped-context-ribbon";
import { BlueprintModeBar } from "@/components/workbench/blueprint/blueprint-mode-bar";
import { TeleportSwitcher } from "@/components/shell/teleport-switcher";
import { approveWorkbenchCapabilityPlan } from "@/lib/workbench/governed-capability-flow";
import { getRuntimeDomainView } from "@/components/l1/domain-view-runtime-registry";
import { canonicalWorkbenchMode, workbenchModePath, type WorkbenchMode } from "@spineworkspace/workbench-config";
import type { ProjectionRouteResult } from "@/lib/projection-route-loader";
import type { CanvasBlockDefinition } from "@/lib/projection-registry/registry";
import { PublishNavSummary } from "@/lib/hooks/use-nav-summary";
import { EditableDomainView } from "@/components/l1/shared/editable-domain-view";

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
   * states and nav-summary publishing stay in force. Custom surfaces own
   * their heading and summary; the context rail appears for a selected record
   * or work item, avoiding a duplicate empty dashboard around My Work/Twin.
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
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryText = searchParams.toString();
  const currentMode: WorkbenchMode =
    canonicalWorkbenchMode(searchParams.get("mode") ?? searchParams.get("surface")) ?? "workbench";

  const hasCustomCanvas = readyContent != null && currentMode === "workbench";

  const [isTeleportOpen, setIsTeleportOpen] = useState(false);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setIsTeleportOpen((prev) => !prev);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  function handleModeChange(nextMode: WorkbenchMode) {
    const path = pathname + (queryText ? `?${queryText}` : "");
    const destination = workbenchModePath(path, nextMode);
    if (destination) {
      router.replace(destination, { scroll: false });
    }
  }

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
    const domainFromPath = requestedViewPath?.split("/")[0] || "workbench";
    const viewFromPath = requestedViewPath?.split("/").slice(1).join("/") || "overview";
    return (
      <section role="status" aria-label="Workspace view unavailable" className="flex h-full min-h-0 flex-col">
        <div className="border-b border-border/80 bg-muted/40 px-6 py-3 text-xs text-muted-foreground flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-foreground">Workspace view unavailable:</span>
            <span>{result.message}</span>
          </div>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex min-h-7 items-center rounded-md bg-primary px-3 py-1 text-xs font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none"
          >
            Retry loading
          </button>
        </div>
        <div className="flex min-w-0 flex-1 flex-col overflow-y-auto">
          <BlueprintModeBar
            activeMode={currentMode}
            onModeChange={handleModeChange}
          />
          <EditableDomainView
            domainId={domainFromPath}
            domainLabel={domainFromPath.replace(/-/g, " ").toUpperCase()}
            viewId={viewFromPath}
            viewTitle={viewFromPath.replace(/-/g, " ")}
            viewDescription="Blank-first editable workspace with structured context slots."
          />
        </div>
      </section>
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

  const domainSlug =
    result.profile?.projectionId ||
    result.view?.path?.split("/")[0] ||
    "account-success";
  const domainUpper = domainSlug.replace(/-/g, " ").toUpperCase();

  return (
    <>
      {/* Governed nav counts — published only when the canvas carried them. */}
      <PublishNavSummary summary={result.navigationSummary ?? null} />
      <PublishWorkbenchScope scope={result.scopeAvailable ?? null} />
      <div className="flex h-full min-h-0">
        <div className="flex min-w-0 flex-1 flex-col overflow-y-auto">
          {/* 1. Persistent Top 8-Mode Bar */}
          <BlueprintModeBar
            activeMode={currentMode}
            onModeChange={handleModeChange}
          />

          {!hasCustomCanvas && <div className="shrink-0 space-y-4 border-b border-border px-4 py-3 sm:px-6">
            {/* 2. Full-Width Find a Work View Jump Bar */}
            <button
              type="button"
              aria-label="Find a work view"
              onClick={() => setIsTeleportOpen(true)}
              className="flex w-full min-h-10 items-center gap-2.5 rounded-xl border border-slate-200/90 bg-white px-4 py-2 text-sm text-slate-500 shadow-xs hover:border-blue-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/20 dark:border-border dark:bg-card"
              title="Find a work view (⌘K)"
            >
              <Search className="size-4 shrink-0 text-slate-400" />
              <span className="flex-1 text-left">Find a work view…</span>
              <kbd className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-xs text-slate-500 dark:border-border dark:bg-muted">
                ⌘K
              </kbd>
            </button>

            {/* 3. Role-Aware Header & Scoped Context Badge */}
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  {domainUpper} · ROLE-AWARE VIEW
                </p>
                <h1 className="text-2xl font-bold tracking-tight text-[#032D60] dark:text-foreground">
                  {result.view.label}
                </h1>
              </div>
              <span className="inline-flex items-center rounded-full border border-[#CBE5FA] bg-[#EBF7FF] px-3.5 py-1 text-xs font-semibold text-[#006FE8] shadow-xs">
                Same scoped context
              </span>
            </div>

            {/* 4. 3-Column Context Grid (GOAL · EVIDENCE · CONTROL) */}
            <WorkbenchScopedContextRibbon
              goalsContext={result.activeContext?.goalsContext}
              domainLabel={result.view.label}
              accountId={goalsAccountId}
            />

            {result.activeContext ? <KpiStrip bundle={result.activeContext} /> : null}
          </div>}

          {/* 5. Work Mode Content Surface */}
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
            showModeBar={false}
          />
        </div>
        {/* Twin rail — proposals, governed approve, business context,
            evidence, signals. Hidden below xl (self-managed). */}
        {(!hasCustomCanvas || activeContext?.selection.entityId || activeContext?.workRoot?.workId) && <WorkContextRail
          payload={result.payload}
          activeContext={activeContext}
          onApproveProposal={onApproveProposal}
        />}
      </div>

      {/* Teleport HUD Modal */}
      <TeleportSwitcher
        isOpen={isTeleportOpen}
        onClose={() => setIsTeleportOpen(false)}
        currentDomain={domainSlug}
      />
    </>
  );
}
