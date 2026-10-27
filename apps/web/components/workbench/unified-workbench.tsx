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
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  LayoutDashboard,
  FileText,
  Bot,
  Library,
  Layers,
  Sparkles,
} from "lucide-react";
import type {
  WorkbenchSurface,
  AuthorizedWorkbenchContext,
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
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border/80 px-6 py-3.5 bg-card/60 backdrop-blur sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <LayoutDashboard className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold tracking-tight text-foreground">
                {userRole}
              </h1>
              <Badge variant="outline" className="text-xs font-medium border-border/80">
                {userDepartment}
              </Badge>
              <Badge variant="secondary" className="text-[11px] font-mono">
                {tenantSlug}
              </Badge>
            </div>
            <div className="text-xs text-muted-foreground flex items-center gap-1.5 mt-0.5" data-testid="fabric-sync-status">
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

        {/* ── 4 Top-Level Surfaces: S1 Workbench | S2 Canvas | S3 Spine Twin | S4 Library ── */}
        <div className="flex items-center gap-1 rounded-xl border border-border bg-muted/40 p-1" data-testid="surface-switcher">
          <Button
            size="sm"
            variant={surface === "workbench" ? "secondary" : "ghost"}
            className={cn(
              "h-7 px-3 text-xs font-medium flex items-center gap-1.5 transition-all",
              surface === "workbench" && "bg-background shadow-xs text-foreground font-semibold"
            )}
            onClick={() => setSurface("workbench")}
            data-testid="surface-workbench"
          >
            <LayoutDashboard className="h-3.5 w-3.5" />
            <span>Workbench</span>
          </Button>

          <Button
            size="sm"
            variant={surface === "canvas" ? "secondary" : "ghost"}
            className={cn(
              "h-7 px-3 text-xs font-medium flex items-center gap-1.5 transition-all",
              surface === "canvas" && "bg-background shadow-xs text-foreground font-semibold"
            )}
            onClick={() => setSurface("canvas")}
            data-testid="surface-canvas"
          >
            <FileText className="h-3.5 w-3.5" />
            <span>Canvas</span>
          </Button>

          <Button
            size="sm"
            variant={surface === "twin" ? "secondary" : "ghost"}
            className={cn(
              "h-7 px-3 text-xs font-medium flex items-center gap-1.5 transition-all",
              surface === "twin" && "bg-background shadow-xs text-indigo-600 dark:text-indigo-400 font-semibold"
            )}
            onClick={() => setSurface("twin")}
            data-testid="surface-twin"
          >
            <Bot className="h-3.5 w-3.5" />
            <span>Spine Twin</span>
          </Button>

          <Button
            size="sm"
            variant={surface === "library" ? "secondary" : "ghost"}
            className={cn(
              "h-7 px-3 text-xs font-medium flex items-center gap-1.5 transition-all",
              surface === "library" && "bg-background shadow-xs text-foreground font-semibold"
            )}
            onClick={() => setSurface("library")}
            data-testid="surface-library"
          >
            <Library className="h-3.5 w-3.5" />
            <span>Library</span>
          </Button>
        </div>
      </header>

      {/* ── Surface Routing ── */}
      <main className="flex-1 flex flex-col">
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
