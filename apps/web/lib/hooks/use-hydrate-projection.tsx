"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import type { ActiveContextBundle } from "@spineworkspace/context-contracts";
import { projectionEntityPlural, projectionViewModel } from "./projection-view-model";
export { projectionEntityPlural } from "./projection-view-model";
import type { AuthorizedProjectionPayload } from "@/components/projections/domain-view-shell";
import {
  deriveProjectionStatus,
  type ProjectionStatus,
} from "@/lib/projection-state";

interface ProjectionDataContextValue {
  payload: AuthorizedProjectionPayload | null;
  projectionId: string | null;
  activeContext: ActiveContextBundle | null;
  status: ProjectionStatus;
}

const ProjectionDataContext = createContext<ProjectionDataContextValue>({
  payload: null,
  projectionId: null,
  activeContext: null,
  status: {
    state: "unavailable",
    message: "No projection context provider",
    isPreview: false,
  },
});

export function ProjectionDataProvider({
  payload,
  projectionId,
  isGatewayConfigured = false,
  activeContext = null,
  children,
}: {
  payload: AuthorizedProjectionPayload | null;
  projectionId: string | null;
  isGatewayConfigured?: boolean;
  activeContext?: ActiveContextBundle | null;
  children: ReactNode;
}) {
  const status = useMemo<ProjectionStatus>(() => {
    const entityCount = payload
      ? Object.values(payload.workbench.entities).flat().length
      : 0;
    return deriveProjectionStatus({
      hasPayload: payload !== null,
      entityCount,
      composedAt: payload?.workbench.composed_at,
      isGatewayConfigured,
      isAuthorized: payload !== null, // payload presence implies authorization
      previewMode: !isGatewayConfigured,
    });
  }, [payload, isGatewayConfigured]);

  return (
    <ProjectionDataContext.Provider value={{ payload, projectionId, activeContext, status }}>
      {children}
    </ProjectionDataContext.Provider>
  );
}

export function useProjectionPayload(): AuthorizedProjectionPayload | null {
  return useContext(ProjectionDataContext).payload;
}

export function useProjectionStatus(): ProjectionStatus {
  return useContext(ProjectionDataContext).status;
}

export function useHydrateProjection<T = Record<string, unknown>>(
  _projectionId?: string
): { data: T | null; loading: boolean; error: null; status: ProjectionStatus } {
  const { payload, activeContext, status } = useContext(ProjectionDataContext);
  if (!payload) {
    if (
      process.env.NODE_ENV !== "production" &&
      typeof window !== "undefined" &&
      (window as any).__WORKBENCH_QA_MODE__ &&
      (window as any).__WORKBENCH_ENTITIES__
    ) {
      const entities = (window as any).__WORKBENCH_ENTITIES__;
      const flat: Record<string, unknown> = {};
      for (const [entityType, records] of Object.entries(entities)) {
        const key = entityType.toLowerCase().replace(/[^a-z0-9]/g, "_");
        flat[key] = records;
        const plural = projectionEntityPlural(entityType);
        if (!(plural in flat)) flat[plural] = records;
      }
      const data = {
        ...flat,
        summary: {
          totalEntities: Object.values(entities).flat().length,
          activeSignals: 0,
          readinessState: "unavailable",
          pendingProposals: 0,
          capabilities: 0,
        },
        signals: [],
        capabilities: [],
        timeline: [],
        relationships: [],
        readiness: { overall_state: "off" },
        governance: {},
        actions: [],
        knowledge: {},
        twinContext: { recent_proposals: [] },
        provenance: {},
      } as T;
      return { data, loading: false, error: null, status: { state: "live", isPreview: true } };
    }
    return { data: null, loading: status.state === "loading", error: null, status };
  }

  const data = projectionViewModel(payload, activeContext) as T;

  return { data, loading: false, error: null, status };
}

export function useSpineProjection<T = Record<string, unknown>>(
  projectionId?: string
): { data: T | null; loading: boolean; error: null; status: ProjectionStatus } {
  return useHydrateProjection<T>(projectionId);
}

export function useHydrateDomainTable<T = unknown[]>(
  _projectionId: string,
  entityType: string
): { data: T | null; loading: boolean; error: null; status: ProjectionStatus } {
  const { payload, status } = useContext(ProjectionDataContext);
  if (!payload) {
    if (
      process.env.NODE_ENV !== "production" &&
      typeof window !== "undefined" &&
      (window as any).__WORKBENCH_QA_MODE__ &&
      (window as any).__WORKBENCH_ENTITIES__?.[entityType]
    ) {
      return {
        data: (window as any).__WORKBENCH_ENTITIES__[entityType] as T,
        loading: false,
        error: null,
        status: { state: "live", isPreview: false },
      };
    }
    return { data: null, loading: status.state === "loading", error: null, status };
  }

  const entities = payload.workbench.entities[entityType] ?? [];
  return { data: entities as T, loading: false, error: null, status };
}
