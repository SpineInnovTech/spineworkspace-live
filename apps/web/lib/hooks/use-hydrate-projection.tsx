"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import type { AuthorizedProjectionPayload } from "@/components/projections/domain-view-shell";
import {
  deriveProjectionStatus,
  type ProjectionStatus,
} from "@/lib/projection-state";

interface ProjectionDataContextValue {
  payload: AuthorizedProjectionPayload | null;
  projectionId: string | null;
  status: ProjectionStatus;
}

const ProjectionDataContext = createContext<ProjectionDataContextValue>({
  payload: null,
  projectionId: null,
  status: {
    state: "unavailable",
    message: "No projection context provider",
    isPreview: false,
  },
});

const IRREGULAR_ENTITY_PLURALS: Readonly<Record<string, string>> = {
  activity: "activities",
  category: "categories",
  company: "companies",
  opportunity: "opportunities",
  policy: "policies",
};

export function projectionEntityPlural(entityType: string): string {
  const key = entityType.toLowerCase().replace(/[^a-z0-9]/g, "_");
  return IRREGULAR_ENTITY_PLURALS[key] ?? (key.endsWith("s") ? key : `${key}s`);
}

export function ProjectionDataProvider({
  payload,
  projectionId,
  isGatewayConfigured = false,
  children,
}: {
  payload: AuthorizedProjectionPayload | null;
  projectionId: string | null;
  isGatewayConfigured?: boolean;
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
    <ProjectionDataContext.Provider value={{ payload, projectionId, status }}>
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
  const { payload, status } = useContext(ProjectionDataContext);
  if (!payload) {
    if (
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
          activeSignals: 3,
          readinessState: "ready",
          readinessScore: 92,
          pendingProposals: 2,
          capabilities: 4,
        },
        signals: [],
        capabilities: [],
        timeline: [],
        relationships: [],
        readiness: { overall_state: "ready", overall_score: 92 },
        governance: {},
        actions: [],
        knowledge: {},
        twinContext: { recent_proposals: [] },
        provenance: {},
      } as T;
      return { data, loading: false, error: null, status: { state: "live", isPreview: false } };
    }
    return { data: null, loading: status.state === "loading", error: null, status };
  }

  const entities = payload.workbench.entities;
  const flat: Record<string, unknown> = {};
  for (const [entityType, records] of Object.entries(entities)) {
    const key = entityType.toLowerCase().replace(/[^a-z0-9]/g, "_");
    flat[key] = records;
    const plural = projectionEntityPlural(entityType);
    if (!(plural in flat)) flat[plural] = records;
  }

  const data = {
    ...flat,
    workbench: payload.workbench,
    workspace_id: payload.workbench.workspace_id,
    tenant_id: payload.workbench.tenant_id,
    summary: {
      totalEntities: Object.values(entities).flat().length,
      activeSignals: payload.workbench.signals.length,
      readinessState: payload.workbench.readiness.overall_state,
      readinessScore: payload.workbench.readiness.overall_score,
      pendingProposals: payload.workbench.twinContext.recent_proposals.length,
      capabilities: payload.workbench.capabilities.length,
    },
    signals: payload.workbench.signals,
    capabilities: payload.workbench.capabilities,
    timeline: payload.workbench.timeline,
    relationships: payload.workbench.relationships,
    readiness: payload.workbench.readiness,
    governance: payload.workbench.governance,
    actions: payload.workbench.actions,
    knowledge: payload.workbench.knowledge,
    twinContext: payload.workbench.twinContext,
    provenance: payload.workbench.provenance,
  } as T;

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