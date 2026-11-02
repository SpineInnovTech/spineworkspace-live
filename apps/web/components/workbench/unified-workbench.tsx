"use client";

/**
 * Unified Workbench — Master Operating Surface
 *
 * "One Workspace. One Workbench. One Twin. Multiple Specialized Agents. One Governed Execution System."
 *
 * Coordinates the 4 canonical platform surfaces:
 * - S1: WORKBENCH (Default) — Role-based domain views, KPIs, live Spine Fabric tables, operational tasks.
 * - S2: CANVAS — Document, database, and context graph modes with live governed blocks.
 * - S3: SPINE TWIN — Full working surface (NOT a sidebar!), intent composer, goal board, work DAG, Hermes receipts.
 * - S4: WORKBENCH LIBRARY — Domain templates, canvas presets, and governed UI component blocks.
 *
 * Implements strict domain authorization via AuthorizedWorkbenchContext:
 * - Regular users receive exactly one assigned primary domain (locked).
 * - Founder / BizOps receive all configured domains with a domain selector.
 */

import { useState, useCallback, useMemo, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import {
  LayoutGrid,
  Table2,
  PenLine,
  FileText,
  Network,
  BarChart3,
  Workflow,
  Bot,
  Library,
  type LucideIcon,
} from "lucide-react";
import type {
  WorkbenchSurface,
  AuthorizedWorkbenchContext,
  CanvasViewMode,
} from "@spineworkspace/contracts";
import type { ProjectionRecord } from "@/components/projections/projection-surfaces";
import type { SelectedEntity } from "@/components/projections/projection-shell";
import type { GoalsCanvasSlice } from "@spineworkspace/context-contracts";
import { resolveAuthorizedWorkbenchContext } from "./registry/role-domain-resolver";
import { RoleWorkbenchSurface } from "./surfaces/role-workbench-surface";
import { CanvasWorkspaceSurface } from "./surfaces/canvas-workspace-surface";
import { useAuthenticatedUser } from "@/lib/hooks/use-authenticated-user";
import { TwinWorkSurface, DEFAULT_TWIN_STEPS } from "./surfaces/twin-work-surface";
import { WorkbenchLibrarySurface } from "./surfaces/workbench-library-surface";

type WorkbenchTabId =
  | "workbench"
  | "table"
  | "canvas"
  | "documents"
  | "graph"
  | "analytics"
  | "automations"
  | "twin"
  | "library";

interface WorkbenchTab {
  id: WorkbenchTabId;
  label: string;
  icon: LucideIcon;
  surface: WorkbenchSurface;
  canvasMode?: CanvasViewMode;
  testId?: string;
}

const WORKBENCH_TABS: WorkbenchTab[] = [
  { id: "workbench", label: "Workbench", icon: LayoutGrid, surface: "workbench", testId: "surface-workbench" },
  { id: "table", label: "Table", icon: Table2, surface: "canvas", canvasMode: "database" },
  { id: "canvas", label: "Canvas", icon: PenLine, surface: "canvas", canvasMode: "document", testId: "surface-canvas" },
  { id: "documents", label: "Documents", icon: FileText, surface: "canvas", canvasMode: "document" },
  { id: "graph", label: "Graph", icon: Network, surface: "canvas", canvasMode: "graph" },
  { id: "analytics", label: "Analytics", icon: BarChart3, surface: "workbench" },
  { id: "automations", label: "Automations", icon: Workflow, surface: "twin" },
  { id: "twin", label: "Twin", icon: Bot, surface: "twin", testId: "surface-twin" },
  { id: "library", label: "Library", icon: Library, surface: "library", testId: "surface-library" },
];

const DEFAULT_TAB_FOR_SURFACE: Record<WorkbenchSurface, WorkbenchTabId> = {
  workbench: "workbench",
  canvas: "canvas",
  twin: "twin",
  library: "library",
};

function handleTablistKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
  if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
  const tabs = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
  const index = tabs.indexOf(document.activeElement as HTMLButtonElement);
  if (index < 0) return;
  event.preventDefault();
  const next =
    event.key === "Home"
      ? 0
      : event.key === "End"
        ? tabs.length - 1
        : (index + (event.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
  tabs[next]?.focus();
}

export interface UnifiedWorkbenchProps {
  initialSurface?: WorkbenchSurface;
  initialDomainId?: string;
  initialViewId?: string;
  userRole?: string;
  userDepartment?: string;
  principalId?: string;
  membershipRoleId?: "owner" | "admin" | "member";
  entitlements?: string[];
  tenantSlug?: string;
  records?: ProjectionRecord[];
  onSelectEntity?: (entity: SelectedEntity) => void;
  /** Optional context:fetch slice when Unified Workbench is nested under a projection host. */
  goalsContext?: GoalsCanvasSlice | null;
  goalsAccountId?: string;
  className?: string;
}

export function UnifiedWorkbench({
  initialSurface = "workbench",
  initialDomainId,
  initialViewId,
  userRole: userRoleProp,
  userDepartment: userDepartmentProp,
  principalId: principalIdProp,
  membershipRoleId: membershipRoleIdProp,
  entitlements: entitlementsProp,
  tenantSlug: tenantSlugProp,
  records,
  onSelectEntity,
  goalsContext,
  goalsAccountId,
  className,
}: UnifiedWorkbenchProps) {
  const { user: authUser, status: authStatus } = useAuthenticatedUser();

  const principalId = principalIdProp ?? authUser?.userId ?? "user_current";
  const userRole = userRoleProp ?? authUser?.workProfile?.role ?? authUser?.roles?.[0] ?? "Account Success Lead";
  const userDepartment = userDepartmentProp ?? (authUser?.workProfile as { department?: string } | undefined)?.department ?? "Customer Success";
  const tenantSlug = tenantSlugProp ?? authUser?.tenantId ?? "spineworkspace";
  const membershipRoleId = membershipRoleIdProp ?? (authUser?.membershipRole as "owner" | "admin" | "member" | undefined);
  const entitlements = entitlementsProp ?? (authUser?.roles?.map((r) => `role:${r}`) || []);

  // ── S0: Resolve Authorized Workbench Context ──
  const authorizedContext: AuthorizedWorkbenchContext = useMemo(() => {
    return resolveAuthorizedWorkbenchContext({
      principalId,
      role: userRole,
      department: userDepartment,
      tenantId: tenantSlug,
      membershipRoleId,
      entitlements,
    });
  }, [principalId, userRole, userDepartment, tenantSlug, membershipRoleId, entitlements]);

  // Truthful Spine Fabric synchronization status (P0-5 / Zero Fabrication)
  const isLiveSynced =
    authStatus === "authenticated" &&
    records !== undefined &&
    records.length > 0;
  const isStandby = authStatus === "authenticated" && (!records || records.length === 0);
  const isFabricConnecting = authStatus === "loading";

  // Active surface: "workbench" (S1) | "canvas" (S2) | "twin" (S3) | "library" (S4)
  const [surface, setSurface] = useState<WorkbenchSurface>(initialSurface);
  const [selectedTabId, setSelectedTabId] = useState<WorkbenchTabId>(DEFAULT_TAB_FOR_SURFACE[initialSurface]);
  const [canvasMode, setCanvasMode] = useState<CanvasViewMode>("document");
  const [canvasMountKey, setCanvasMountKey] = useState(0);

  const activeTabId =
    WORKBENCH_TABS.find((tab) => tab.id === selectedTabId)?.surface === surface
      ? selectedTabId
      : DEFAULT_TAB_FOR_SURFACE[surface];

  const selectTab = useCallback((tab: WorkbenchTab) => {
    setSelectedTabId(tab.id);
    setSurface(tab.surface);
    if (tab.canvasMode) {
      setCanvasMode(tab.canvasMode);
      setCanvasMountKey((key) => key + 1);
    }
    if (tab.id === "analytics") {
      requestAnimationFrame(() =>
        document.getElementById("workbench-analytics")?.scrollIntoView({ block: "start" })
      );
    }
  }, []);

  // Active domain: strictly anchored to role. If multi-domain authority exists and initialDomainId is allowed, use it; otherwise primary domain
  const [currentDomainId, setCurrentDomainId] = useState<string>(() => {
    if (
      initialDomainId &&
      authorizedContext.domainAccessMode === "all_domains" &&
      authorizedContext.allowedDomainIds.includes(initialDomainId)
    ) {
      return initialDomainId;
    }
    return authorizedContext.primaryDomainId;
  });

  // Keep browser URL synchronized with surface and domain state
  useEffect(() => {
    if (typeof window === "undefined" || !window.history?.replaceState) return;
    const params = new URLSearchParams(window.location.search);
    let changed = false;
    if (params.get("surface") !== surface) {
      params.set("surface", surface);
      changed = true;
    }
    if (params.get("domain") !== currentDomainId) {
      params.set("domain", currentDomainId);
      changed = true;
    }
    if (changed) {
      const newUrl = `${window.location.pathname}?${params.toString()}`;
      window.history.replaceState(null, "", newUrl);
    }
  }, [surface, currentDomainId]);

  // Contextual handoff for Twin
  const [focalContext, setFocalContext] = useState<SelectedEntity | null>(null);

  // Durable Twin DAG and execution receipt state preserved across surfaces and browser restarts (Gap E)
  const [twinSteps, setTwinSteps] = useState(() => {
    if (typeof window !== "undefined" && window.localStorage) {
      try {
        const stored = window.localStorage.getItem(`spineworkspace:workbench:twin:${tenantSlug}:${principalId}`);
        if (stored) {
          const parsed = JSON.parse(stored);
          if (parsed.twinSteps && Array.isArray(parsed.twinSteps)) {
            return parsed.twinSteps;
          }
        }
      } catch {
        // Fallback to default
      }
    }
    return DEFAULT_TWIN_STEPS;
  });

  const [twinReceiptId, setTwinReceiptId] = useState<string | null>(() => {
    if (typeof window !== "undefined" && window.localStorage) {
      try {
        const stored = window.localStorage.getItem(`spineworkspace:workbench:twin:${tenantSlug}:${principalId}`);
        if (stored) {
          const parsed = JSON.parse(stored);
          if (parsed.twinReceiptId) {
            return parsed.twinReceiptId;
          }
        }
      } catch {
        // Fallback to default
      }
    }
    return null;
  });

  // Persist to localStorage whenever twinSteps or twinReceiptId changes
  useEffect(() => {
    if (typeof window === "undefined" || !window.localStorage) return;
    try {
      const storageKey = `spineworkspace:workbench:twin:${tenantSlug}:${principalId}`;
      window.localStorage.setItem(
        storageKey,
        JSON.stringify({ twinSteps, twinReceiptId, updatedAt: new Date().toISOString() })
      );
    } catch {
      // Ignore localStorage write failures
    }
  }, [tenantSlug, principalId, twinSteps, twinReceiptId]);

  // Contextual "Ask Twin" transition
  const handleOpenTwinWithContext = useCallback((entity: SelectedEntity) => {
    setFocalContext(entity);
    setSurface("twin");
  }, []);

  return (
    <div
      className={cn("flex flex-col min-h-screen bg-background text-foreground", className)}
      data-testid="unified-workbench"
    >
      {/* ── Top Workspace Shell Header & Surface Switcher ── */}
      <header className="sticky top-0 z-30 border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/85">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 border-b border-border/70 px-4 py-2.5 md:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <h1 className="truncate text-sm font-semibold tracking-tight text-foreground">
              {userRole}
            </h1>
            <Badge variant="outline" className="shrink-0 text-xs font-medium border-border/80">
              {userDepartment}
            </Badge>
            <Badge variant="secondary" className="hidden shrink-0 text-[11px] font-mono sm:inline-flex">
              {tenantSlug}
            </Badge>
          </div>
          <div>
            <div className="text-xs text-muted-foreground flex items-center gap-1.5" data-testid="fabric-sync-status">
              {isLiveSynced ? (
                <>
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span>Live Synced with Spine Fabric</span>
                </>
              ) : isStandby ? (
                <>
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-amber-500/80" />
                  <span>Spine Fabric: Standby</span>
                </>
              ) : isFabricConnecting ? (
                <>
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
                  <span>Connecting to Spine Fabric...</span>
                </>
              ) : (
                <>
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-zinc-400" />
                  <span>Spine Fabric: Unbound</span>
                </>
              )}
              <span className="text-muted-foreground/60">•</span>
              <span>Spine Twin Active</span>
            </div>
          </div>
        </div>

        </div>

        <div
          role="tablist"
          aria-label="Workbench surfaces"
          onKeyDown={handleTablistKeyDown}
          className="flex items-center gap-1 overflow-x-auto px-2 py-2 [scrollbar-width:none] md:px-4 [&::-webkit-scrollbar]:hidden"
          data-testid="surface-switcher"
        >
          {WORKBENCH_TABS.map((tab) => {
            const isActive = tab.id === activeTabId;
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`workbench-tab-${tab.id}`}
                aria-selected={isActive}
                aria-controls="workbench-surface-panel"
                tabIndex={isActive ? 0 : -1}
                data-testid={tab.testId}
                onClick={() => selectTab(tab)}
                className={cn(
                  "inline-flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-medium text-muted-foreground transition-colors",
                  "hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-card",
                  isActive &&
                    "bg-primary/10 text-primary ring-1 ring-inset ring-primary/30 hover:bg-primary/10 hover:text-primary"
                )}
              >
                <Icon aria-hidden="true" className="size-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* ── Surface Routing ── */}
      <main
        id="workbench-surface-panel"
        role="tabpanel"
        aria-labelledby={`workbench-tab-${activeTabId}`}
        className="flex-1 flex flex-col"
      >
        {/* S1: Role Workbench Surface */}
        {surface === "workbench" && (
          <RoleWorkbenchSurface
            authorizedContext={authorizedContext}
            goalsContext={goalsContext}
            goalsAccountId={goalsAccountId}
            currentDomainId={currentDomainId}
            onChangeDomain={setCurrentDomainId}
            onOpenTwinWithContext={handleOpenTwinWithContext}
            onOpenCanvas={() => setSurface("canvas")}
            records={records}
            onSelectEntity={onSelectEntity}
            initialViewId={initialViewId}
          />
        )}

        {/* S2: Canvas Workspace Surface */}
        {surface === "canvas" && (
          <CanvasWorkspaceSurface
            key={canvasMountKey}
            initialMode={canvasMode}
            goalsContext={goalsContext}
            goalsAccountId={goalsAccountId}
            onBackToWorkbench={() => setSurface("workbench")}
            onOpenTwinWithContext={handleOpenTwinWithContext}
            records={records}
            onSelectEntity={onSelectEntity}
          />
        )}

        {/* S3: Spine Twin Surface (Full Working Mode) */}
        {surface === "twin" && (
          <TwinWorkSurface
            onBackToWorkbench={() => setSurface("workbench")}
            focalContext={focalContext}
            onClearFocalContext={() => setFocalContext(null)}
            steps={twinSteps}
            onStepsChange={setTwinSteps}
            receiptId={twinReceiptId}
            onReceiptIdChange={setTwinReceiptId}
            domainId={currentDomainId}
            userRole={userRole}
          />
        )}

        {/* S4: Workbench Library Surface */}
        {surface === "library" && (
          <WorkbenchLibrarySurface
            authorizedContext={authorizedContext}
            onApplyTemplate={(tpl) => {
              if (authorizedContext.allowedDomainIds.includes(tpl)) {
                setCurrentDomainId(tpl);
                setSurface("workbench");
              }
            }}
          />
        )}
      </main>
    </div>
  );
}
