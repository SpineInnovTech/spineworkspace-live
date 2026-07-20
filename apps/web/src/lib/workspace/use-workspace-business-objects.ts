/**
 * useWorkspaceBusinessObjects — Resolves real entities into Business Objects.
 *
 * Consumes:
 *   useSpineEntities(type) — real entity data from Spine
 *   useHydrateProjection(department) — real projection data
 *   useL2Insights(ctx) — AI insights
 *   useL2Recommendations(ctx) — pending decisions
 *   useWorkspaceOperations() — available operations
 *
 * Returns a list of Business Objects with real data, operations, and decisions.
 */
"use client";

import { useMemo } from "react";
import { useSpineEntities } from "@/hooks/use-spine-entities";
import { useHydrateProjection } from "@/components/core/hydration/use-hydrate-projection";
import { useL2Insights, useL2Recommendations } from "@/hooks/use-l2";
import { useWorkspaceOperations } from "@/lib/operations/use-workspace-operations";
import { useActiveContext } from "@/components/l1/workbench/active-context-provider";
import type {
  BusinessObject,
  BusinessObjectField,
  WorkspaceOperation,
  Decision,
  AttentionState,
  TimelineEntry,
} from "@/lib/workspace/business-object";
import { getOperationsForEntityType } from "@/lib/operations/operation-registry";

// ─── Entity → Business Object Mapping ────────────────────────────────────────

/**
 * Map raw Spine entity to a Business Object.
 * Extracts canonical fields, maps operations, and determines attention state.
 */
function entityToBusinessObject(
  entity: any,
  type: string,
  operations: WorkspaceOperation[],
  insights: any[],
  recommendations: any[]
): BusinessObject {
  // Determine attention state based on recommendations
  const entityRecommendations = recommendations.filter(
    (r) => r.entityId === entity.id || r.target === entity.id
  );
  const hasPendingDecisions = entityRecommendations.length > 0;
  const attentionState: AttentionState = hasPendingDecisions ? "assist" : "observe";

  // Map entity fields to BusinessObjectFields
  const fields: BusinessObjectField[] = Object.entries(entity)
    .filter(([key]) => !["id", "type", "created_at", "updated_at"].includes(key))
    .slice(0, 8)
    .map(([key, value]) => ({
      id: key,
      label: key.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase()),
      value: value,
      origin: typeof value === "string" && value.length > 100 ? "memory" : "spine",
      confidence: typeof value === "string" && value.length > 100 ? 75 : null,
      editable: false,
    }));

  // Map recommendations to Decisions
  const decisions: Decision[] = entityRecommendations.map((rec) => ({
    id: rec.id || `rec-${Math.random()}`,
    title: rec.title || rec.name || "Recommendation",
    reasoning: rec.description || rec.reasoning || "",
    recommendation: rec.recommendedAction || rec.action || "",
    evidence: rec.evidence || [],
    status: "pending" as const,
    createdAt: rec.createdAt || new Date().toISOString(),
  }));

  // Build timeline from entity data
  const timeline: TimelineEntry[] = [];
  if (entity.created_at) {
    timeline.push({
      id: `created-${entity.id}`,
      timestamp: entity.created_at,
      intent: "Creation",
      action: `Entity created`,
      actor: "system",
    });
  }
  if (entity.updated_at && entity.updated_at !== entity.created_at) {
    timeline.push({
      id: `updated-${entity.id}`,
      timestamp: entity.updated_at,
      intent: "Update",
      action: `Entity updated`,
      actor: "user",
    });
  }

  // Check insights for this entity
  const entityInsights = insights.filter(
    (i) => i.entityId === entity.id || i.entity_id === entity.id
  );
  const twin =
    entityInsights.length > 0
      ? {
          observations: entityInsights.map((i) => i.description || i.title || ""),
          recommendations: [],
          proposals: [],
          confidence:
            entityInsights.reduce((sum, i) => sum + (i.confidence || 50), 0) /
            entityInsights.length,
        }
      : undefined;

  return {
    id: entity.id || entity.canonical_id || `entity-${Math.random()}`,
    type: mapEntityType(type),
    name: entity.name || entity.title || entity.display_name || `${type} ${entity.id}`,
    attentionState,
    confidence: 85,
    fields,
    operations,
    decisions,
    timeline,
    relationships: [],
    twin,
    evidence: [],
    providerMapping: [],
  };
}

/**
 * Map Spine entity type to BusinessObjectType
 */
function mapEntityType(type: string): any {
  const map: Record<string, string> = {
    contact: "customer",
    person: "customer",
    account: "customer",
    opportunity: "opportunity",
    deal: "opportunity",
    task: "task",
    ticket: "ticket",
    project: "project",
    contract: "contract",
    invoice: "invoice",
    vendor: "vendor",
    campaign: "campaign",
    lead: "lead",
    document: "document",
    event: "event",
    risk: "risk",
    insight: "insight",
  };
  return map[type] || "customer";
}

// ─── Main Hook ───────────────────────────────────────────────────────────────

export interface UseWorkspaceBusinessObjectsOptions {
  /** Entity types to fetch */
  entityTypes?: string[];
  /** Department for projection data */
  department?: string;
}

export function useWorkspaceBusinessObjects(options: UseWorkspaceBusinessObjectsOptions = {}) {
  const { entityTypes = ["contact", "opportunity", "task"], department = "sales" } = options;
  const { context } = useActiveContext();
  const { operations } = useWorkspaceOperations();

  // Fetch real entity data from Spine
  const primaryType = entityTypes[0];
  const {
    data: entities,
    isLoading: entitiesLoading,
    error: entitiesError,
  } = useSpineEntities(primaryType);

  // Fetch projection data
  const { data: projection, loading: projectionLoading } = useHydrateProjection(department);

  // Fetch L2 insights and recommendations
  const l2Context = context?.entity?.id
    ? {
        domain: department,
        viewId: `${department}-dashboard`,
        userId: "current",
        entityType: context.entity.type,
        entityId: context.entity.id,
      }
    : null;

  const { data: insights = [], isLoading: insightsLoading } = useL2Insights(l2Context);
  const { data: recommendations = [], isLoading: recommendationsLoading } =
    useL2Recommendations(l2Context);

  // Resolve operations for current entity type
  const availableOperations = useMemo(() => {
    return getOperationsForEntityType(primaryType).map((op) => ({
      ...op,
      available: true,
    }));
  }, [primaryType]);

  // Transform entities to Business Objects
  const businessObjects = useMemo(() => {
    if (!entities) return [];
    return entities.map((entity) =>
      entityToBusinessObject(entity, primaryType, availableOperations, insights, recommendations)
    );
  }, [entities, primaryType, availableOperations, insights, recommendations]);

  // Calculate operational climate
  const climate = useMemo(() => {
    const assistCount = businessObjects.filter((b) => b.attentionState === "assist").length;
    const executeCount = businessObjects.filter((b) => b.attentionState === "execute").length;

    if (assistCount > 0) return "needs_decisions";
    if (executeCount > 0) return "executing";
    if (businessObjects.length > 0) return "calm";
    return "calm";
  }, [businessObjects]);

  // Pending decisions across all objects
  const pendingDecisions = useMemo(() => {
    return businessObjects.flatMap((b) => b.decisions.filter((d) => d.status === "pending"));
  }, [businessObjects]);

  const loading = entitiesLoading || projectionLoading || insightsLoading || recommendationsLoading;
  const error = entitiesError;

  return {
    businessObjects,
    projection,
    insights,
    recommendations,
    pendingDecisions,
    climate,
    loading,
    error,
  };
}
