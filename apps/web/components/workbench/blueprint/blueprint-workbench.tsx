"use client";

/**
 * Blueprint Workbench — Master Operating Surface
 *
 * Implements the complete 7-surface architecture from the SpineWorkspace Blueprint:
 *
 * Top Mode Switcher Bar:
 * [ Workbench ] [ Canvas ] [ Table ] [ Graph ] [ Twin ] [ Documents ] [ Automations ] [ Analytics ]
 *
 * 1. Regular User Workbench Shell (Account Success) — One role -> One domain view -> Personalized workbench
 * 2. Founder / Business Ops Workbench Shell — All domains accessible -> Cross-domain view -> Organization workbench
 * 3. Sales User Workbench Shell — One role -> One domain view (Sales) -> Personalized workbench
 * 4. Workbench Mode (Default) — Operational dashboard with live data and actions
 * 5. Canvas Mode — Editable document-style workbench with live components (Hero, Executive Summary, Account Details, Renewal Timeline)
 * 6. Graph Mode — Visual relationship graph with business context (Interactive SVG Radial Context Graph & Legend)
 * 7. Twin Mode (Full Workbench) — AI coordination, plans, agent work and artifacts (Renewal Planning Active Work, Artifacts, Agent Activity)
 */

import { useState, useMemo, useEffect } from "react";
import { cn } from "@/lib/utils";
import { useAuthenticatedUser } from "@/lib/hooks/use-authenticated-user";
import { useDepartment } from "@/components/providers/department-provider";
import { BlueprintModeBar, type BlueprintMode, type WorkbenchShellView } from "./blueprint-mode-bar";
import { AccountSuccessShell } from "./shells/account-success-shell";
import { FounderBizOpsShell } from "./shells/founder-bizops-shell";
import { SalesShell } from "./shells/sales-shell";
import { DomainWorkShell } from "./shells/domain-work-shell";
import { WorkbenchMode } from "./modes/workbench-mode";
import { CanvasMode } from "./modes/canvas-mode";
import { GraphMode } from "./modes/graph-mode";
import { TwinMode } from "./modes/twin-mode";
import { TableMode } from "./modes/table-mode";
import { DocumentsMode } from "./modes/documents-mode";
import { AutomationsMode } from "./modes/automations-mode";
import { AnalyticsMode } from "./modes/analytics-mode";

export interface BlueprintWorkbenchProps {
  initialMode?: BlueprintMode;
  initialShell?: WorkbenchShellView;
  className?: string;
}

export function BlueprintWorkbench({
  initialMode = "workbench",
  initialShell,
  className,
}: BlueprintWorkbenchProps) {
  const { user } = useAuthenticatedUser();
  const { department, profile } = useDepartment();

  // Determine initial role shell based on authenticated work profile
  const defaultShell = useMemo<WorkbenchShellView>(() => {
    if (initialShell) return initialShell;
    const role = (user?.workProfile?.role || user?.roles?.[0] || "").toLowerCase();
    const dept = (department?.slug || profile?.projectionId || "").toLowerCase();

    if (role.includes("sale") || dept.includes("sale")) return "sales";
    if (role.includes("founder") || role.includes("admin") || role.includes("owner") || dept.includes("founder")) {
      return "founder-bizops";
    }
    if (role.includes("success") || dept.includes("success") || dept.includes("cs")) {
      return "account-success";
    }
    if (role.includes("eng") || dept.includes("eng") || dept.includes("tech") || dept.includes("producteng")) {
      return "product-engineering";
    }
    if (role.includes("market") || dept.includes("market")) {
      return "marketing";
    }
    if (role.includes("finan") || dept.includes("finan")) {
      return "finance";
    }
    if (role.includes("rev") || dept.includes("rev")) {
      return "revops";
    }
    if (role.includes("support") || role.includes("service") || dept.includes("support") || dept.includes("service")) {
      return "service";
    }
    return "default";
  }, [initialShell, user, department, profile]);

  const [activeMode, setActiveMode] = useState<BlueprintMode>(initialMode);
  const [activeShell, setActiveShell] = useState<WorkbenchShellView>(defaultShell);

  // Sync defaultShell if user loads later
  useEffect(() => {
    if (!initialShell && defaultShell) {
      setActiveShell(defaultShell);
    }
  }, [defaultShell, initialShell]);

  return (
    <div
      className={cn("flex flex-col min-h-full w-full bg-background text-foreground", className)}
      data-testid="blueprint-workbench"
    >
      {/* ── Top Blueprint Mode Switcher Bar ── */}
      <BlueprintModeBar
        activeMode={activeMode}
        onModeChange={setActiveMode}
        activeShell={activeShell}
        onShellChange={setActiveShell}
        onAskTwin={() => setActiveMode("twin")}
        onCustomize={() => setActiveMode("workbench")}
      />

      {/* ── Active Surface Routing ── */}
      <main className="flex-1 w-full overflow-y-auto">
        {/* Mode 1: WORKBENCH (Host of the 4 Role Shells) */}
        {activeMode === "workbench" && (
          <>
            {activeShell === "account-success" && (
              <AccountSuccessShell
                onOpenCanvasForAccount={() => setActiveMode("canvas")}
                onOpenTwinAction={() => setActiveMode("twin")}
              />
            )}

            {activeShell === "founder-bizops" && (
              <FounderBizOpsShell
                onOpenDomain={(dom) => {
                  if (dom === "account-success") setActiveShell("account-success");
                  else if (dom === "sales") setActiveShell("sales");
                  else setActiveMode("canvas");
                }}
              />
            )}

            {activeShell === "sales" && (
              <SalesShell
                onOpenCanvasForOpportunity={() => setActiveMode("canvas")}
                onOpenTwinAction={() => setActiveMode("twin")}
              />
            )}

            {activeShell === "product-engineering" && (
              <DomainWorkShell domain="product-engineering" />
            )}

            {activeShell === "marketing" && (
              <DomainWorkShell domain="marketing" />
            )}

            {activeShell === "finance" && (
              <DomainWorkShell domain="finance" />
            )}

            {activeShell === "revops" && (
              <DomainWorkShell domain="revops" />
            )}

            {activeShell === "service" && (
              <DomainWorkShell domain="service" />
            )}

            {activeShell === "default" && (
              <WorkbenchMode onOpenCanvas={() => setActiveMode("canvas")} />
            )}
          </>
        )}

        {/* Mode 2: CANVAS MODE (Shell 5 — Live Document with Hero, Summary, Account Details, Timeline) */}
        {activeMode === "canvas" && (
          <CanvasMode
            onOpenGraph={() => setActiveMode("graph")}
            onOpenTwin={() => setActiveMode("twin")}
          />
        )}

        {/* Mode 3: GRAPH MODE (Shell 6 — Visual Relationship Graph with SVG Nodes & Legend) */}
        {activeMode === "graph" && (
          <GraphMode
            onOpenCanvas={() => setActiveMode("canvas")}
            onOpenTwin={() => setActiveMode("twin")}
          />
        )}

        {/* Mode 4: TWIN MODE (Shell 7 — Full Workbench Twin with Active Work, Artifacts, Agent Activity) */}
        {activeMode === "twin" && (
          <TwinMode onOpenCanvas={() => setActiveMode("canvas")} />
        )}

        {/* Mode 5: TABLE MODE */}
        {activeMode === "table" && (
          <TableMode onOpenCanvas={() => setActiveMode("canvas")} />
        )}

        {/* Mode 6: DOCUMENTS MODE */}
        {activeMode === "documents" && (
          <DocumentsMode onOpenCanvas={() => setActiveMode("canvas")} />
        )}

        {/* Mode 7: AUTOMATIONS MODE */}
        {activeMode === "automations" && <AutomationsMode />}

        {/* Mode 8: ANALYTICS MODE */}
        {activeMode === "analytics" && <AnalyticsMode />}
      </main>
    </div>
  );
}

export default BlueprintWorkbench;
