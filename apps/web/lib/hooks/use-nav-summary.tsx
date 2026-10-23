"use client";

/**
 * Workbench navigation summary — governed badge counts for the shared shell.
 *
 * The counts are composed once inside the Projection Canvas response (the
 * gateway's `WorkbenchNavigationSummary` on `op:"canvas"` results), resolved
 * under the same tenant/actor/workspace authority as the view itself. The
 * sidebar reads them through this context; `ProjectionRouteRuntime` publishes
 * each canvas response's summary so every governed view refreshes badges on
 * load. Views resolved off the canvas path leave the summary untouched — a
 * missing summary renders no badge rather than a fabricated count.
 */

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { WorkScopeAccess } from "@/lib/projection-route-loader";

const WorkScopeContext = createContext<WorkScopeAccess | null>(null);
const SetWorkScopeContext = createContext<(scope: WorkScopeAccess | null) => void>(() => undefined);
export function useWorkbenchScope() { return useContext(WorkScopeContext); }
export function PublishWorkbenchScope({ scope }: { scope: WorkScopeAccess | null }) {
  const setScope = useContext(SetWorkScopeContext);
  useEffect(() => { setScope(scope); return () => setScope(null); }, [setScope, scope]);
  return null;
}

export interface WorkbenchNavigationSummary {
  /** Twin proposals awaiting human decision (status "pending"). */
  pendingApprovals: number;
  /** Signals not yet acknowledged (read === false). */
  unreadNotifications: number;
  /** Work entities not in a closed lifecycle state. */
  openWork: number;
  /** Composition timestamp of the canvas that produced these counts. */
  asOf: string;
}

const NavSummaryContext = createContext<WorkbenchNavigationSummary | null>(null);
const SetNavSummaryContext = createContext<(s: WorkbenchNavigationSummary | null) => void>(
  () => undefined
);

export function WorkbenchNavSummaryProvider({ children }: { children: ReactNode }) {
  const [summary, setSummary] = useState<WorkbenchNavigationSummary | null>(null);
  const [scope, setScope] = useState<WorkScopeAccess | null>(null);
  return (
    <WorkScopeContext.Provider value={scope}><SetWorkScopeContext.Provider value={setScope}>
    <NavSummaryContext.Provider value={summary}>
      <SetNavSummaryContext.Provider value={setSummary}>
        {children}
      </SetNavSummaryContext.Provider>
    </NavSummaryContext.Provider>
    </SetWorkScopeContext.Provider></WorkScopeContext.Provider>
  );
}

export function useWorkbenchNavSummary(): WorkbenchNavigationSummary | null {
  return useContext(NavSummaryContext);
}

/**
 * Mount inside any component holding a canvas-resolved Ready result; pushes
 * the governed summary into shell context. Clears on unmount only when it was
 * the publisher — stale counts are never left behind after navigation to a
 * non-canvas surface.
 */
export function PublishNavSummary({ summary }: { summary: WorkbenchNavigationSummary | null }) {
  const setSummary = useContext(SetNavSummaryContext);
  useEffect(() => {
    setSummary(summary);
    return () => setSummary(null);
  }, [setSummary, summary]);
  return null;
}
