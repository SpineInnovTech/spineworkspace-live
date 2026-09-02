"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { AuthorizedProjectionPayload } from "@/components/projections/domain-view-shell";

interface ProjectionDataContextValue {
  payload: AuthorizedProjectionPayload | null;
  projectionId: string | null;
}

const ProjectionDataContext = createContext<ProjectionDataContextValue>({
  payload: null,
  projectionId: null,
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
  children,
}: {
  payload: AuthorizedProjectionPayload | null;
  projectionId: string | null;
  children: ReactNode;
}) {
  return (
    <ProjectionDataContext.Provider value={{ payload, projectionId }}>
      {children}
    </ProjectionDataContext.Provider>
  );
}

export function useProjectionPayload(): AuthorizedProjectionPayload | null {
  return useContext(ProjectionDataContext).payload;
}

export function useHydrateProjection<T = Record<string, unknown>>(
  _projectionId?: string
): { data: T | null; loading: boolean; error: null } {
  const { payload } = useContext(ProjectionDataContext);
  if (!payload) return { data: null, loading: false, error: null };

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

  return { data, loading: false, error: null };
}

export function useSpineProjection<T = Record<string, unknown>>(
  projectionId?: string
): { data: T | null; loading: boolean; error: null } {
  return useHydrateProjection<T>(projectionId);
}

export function useHydrateDomainTable<T = unknown[]>(
  _projectionId: string,
  entityType: string
): { data: T | null; loading: boolean; error: null } {
  const { payload } = useContext(ProjectionDataContext);
  if (!payload) return { data: null, loading: false, error: null };

  const entities = payload.workbench.entities[entityType] ?? [];
  return { data: entities as T, loading: false, error: null };
}
