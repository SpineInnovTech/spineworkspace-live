"use client";

/**
 * ProjectionDataContext — provides SharedWorkbench data to view components.
 *
 * This is the single point where projection data enters the UI layer.
 * View components consume data through view adapters, never fetch Spine directly.
 *
 * Data flow:
 *   Gateway → loadProjectionRoute → ProjectionRouteRuntime → DomainViewShell
 *   → ProjectionDataContext → view adapters → view components
 */

import { createContext, useContext, type ReactNode } from "react";
import type { SharedWorkbench } from "@spineworkspace/projection-engine";
import {
  adaptWorkbench,
  type ViewKind,
  type ViewDataMap,
  type TableViewData,
  type BoardViewData,
  type DashboardViewData,
  type CalendarViewData,
  type FeedViewData,
  type CanvasViewData,
} from "@/lib/view-adapters";

// ─── Context ────────────────────────────────────────────────────────────────

interface ProjectionDataContextValue {
  workbench: SharedWorkbench | null;
  isLive: boolean;
}

const ProjectionDataContext = createContext<ProjectionDataContextValue>({
  workbench: null,
  isLive: false,
});

export function ProjectionDataProvider({
  workbench,
  children,
}: {
  workbench: SharedWorkbench | null;
  children: ReactNode;
}) {
  return (
    <ProjectionDataContext.Provider
      value={{ workbench, isLive: workbench !== null }}
    >
      {children}
    </ProjectionDataContext.Provider>
  );
}

// ─── Hooks ──────────────────────────────────────────────────────────────────

/**
 * Get the raw SharedWorkbench projection data.
 * Returns null if no projection is available (preview/fallback mode).
 */
export function useProjection(): SharedWorkbench | null {
  return useContext(ProjectionDataContext).workbench;
}

/**
 * Check if the view is consuming live projection data (vs mock/fallback).
 */
export function useIsLiveProjection(): boolean {
  return useContext(ProjectionDataContext).isLive;
}

/**
 * Consume projection data through a view-kind adapter.
 * Returns the adapter output for the specified view kind.
 *
 * Usage:
 *   const tableData = useProjectionView("table", { entityType: "opportunity" });
 *   const boardData = useProjectionView("board", { entityType: "deal", stages: [...] });
 *   const dashboardData = useProjectionView("dashboard");
 */
export function useProjectionView<K extends ViewKind>(
  kind: K,
  options?: Record<string, unknown>
): ViewDataMap[K] | null {
  const workbench = useProjection();
  if (!workbench) return null;
  return adaptWorkbench(workbench, kind, options);
}

/**
 * Get entities of a specific type from the projection.
 * Returns empty array if no projection is available.
 */
export function useProjectionEntities(entityType: string) {
  const workbench = useProjection();
  return workbench?.entities[entityType] ?? [];
}

/**
 * Get signals from the projection.
 */
export function useProjectionSignals() {
  const workbench = useProjection();
  return workbench?.signals ?? [];
}

/**
 * Get Business Context from the projection.
 */
export function useBusinessContext() {
  const workbench = useProjection();
  return {
    goals: workbench?.business_goals ?? [],
    objectives: workbench?.business_objectives ?? [],
    kpis: workbench?.business_kpis ?? [],
    priorities: workbench?.current_priorities ?? [],
  };
}

/**
 * Get capabilities and actions from the projection.
 */
export function useProjectionCapabilities() {
  const workbench = useProjection();
  return {
    capabilities: workbench?.capabilities ?? [],
    actions: workbench?.actions ?? [],
    governance: workbench?.governance ?? [],
  };
}

/**
 * Get Twin context from the projection.
 */
export function useTwinContext() {
  const workbench = useProjection();
  return workbench?.twinContext ?? null;
}