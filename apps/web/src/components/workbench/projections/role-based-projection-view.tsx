/**
 * Role-Based Projection View
 *
 * Renders a section from the role-workbench mapping package.
 * Each section is a projection over the Adaptive Spine, filtered
 * by RBAC/row-scope and enriched with AI projections.
 *
 * This component replaces the simple context lens model with the
 * full role-based projection model from the Excel package.
 */

import { useEffect, useState, useCallback } from "react";
import { fetchProjection, fetchAIProjection } from "@/lib/platform/spine-platform";

// ─── Types ─────────────────────────────────────────────────────────────────────

interface Section {
  sectionId: string;
  name: string;
  uiPattern: string;
  priority: string;
  entities: string;
  flows: string;
}

interface ProjectedEntity {
  id: string;
  entity_type: string;
  title: string;
  status: string;
  owner_name?: string;
  priority?: string;
  source_system?: string;
  // AI projection fields
  ai?: {
    health_score: number | null;
    health_trend: string | null;
    risk_score: number | null;
    risk_escalation: string | null;
    predicted_outcome: string | null;
    next_best_action: string | null;
    ai_summary: string | null;
    ai_briefing: string | null;
    composite_score: number | null;
  };
}

interface ProjectionResult {
  entities: Map<string, ProjectedEntity[]>;
  signals: any[];
  capabilities: any[];
  actions: any[];
  twinContext: any;
  readiness: any;
}

// ─── UI Pattern Renderers ──────────────────────────────────────────────────────

function GridPattern({ entities, onEntityClick }: { entities: ProjectedEntity[]; onEntityClick: (e: ProjectedEntity) => void }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {entities.map((entity) => (
        <div
          key={entity.id}
          className="p-4 border rounded-lg hover:shadow-md cursor-pointer transition-shadow"
          onClick={() => onEntityClick(entity)}
        >
          <div className="flex justify-between items-start">
            <h3 className="font-medium">{entity.title}</h3>
            {entity.ai?.health_score != null && (
              <span className={`px-2 py-1 text-xs rounded ${
                entity.ai.health_score >= 70 ? "bg-green-100 text-green-800" :
                entity.ai.health_score >= 40 ? "bg-yellow-100 text-yellow-800" :
                "bg-red-100 text-red-800"
              }`}>
                {entity.ai.health_score}
              </span>
            )}
          </div>
          <p className="text-sm text-gray-500 mt-1">{entity.status}</p>
          {entity.ai?.next_best_action && (
            <p className="text-xs text-blue-600 mt-2">
              💡 {entity.ai.next_best_action}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}

function KanbanPattern({ entities, onEntityClick }: { entities: ProjectedEntity[]; onEntityClick: (e: ProjectedEntity) => void }) {
  const grouped = entities.reduce((acc, e) => {
    const stage = e.status || "unknown";
    if (!acc[stage]) acc[stage] = [];
    acc[stage].push(e);
    return acc;
  }, {} as Record<string, ProjectedEntity[]>);

  return (
    <div className="flex gap-4 overflow-x-auto">
      {Object.entries(grouped).map(([stage, items]) => (
        <div key={stage} className="min-w-[250px]">
          <h3 className="font-medium mb-2 text-gray-700">{stage} ({items.length})</h3>
          <div className="space-y-2">
            {items.map((entity) => (
              <div
                key={entity.id}
                className="p-3 border rounded cursor-pointer hover:shadow-sm"
                onClick={() => onEntityClick(entity)}
              >
                <p className="font-medium text-sm">{entity.title}</p>
                {entity.ai?.risk_escalation && entity.ai.risk_escalation !== "none" && (
                  <span className="text-xs text-red-600">
                    ⚠️ {entity.ai.risk_escalation}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function TimelinePattern({ entities, onEntityClick }: { entities: ProjectedEntity[]; onEntityClick: (e: ProjectedEntity) => void }) {
  return (
    <div className="space-y-4">
      {entities.map((entity) => (
        <div
          key={entity.id}
          className="flex items-start gap-4 p-4 border-l-4 border-blue-500 cursor-pointer hover:bg-gray-50"
          onClick={() => onEntityClick(entity)}
        >
          <div className="flex-1">
            <h3 className="font-medium">{entity.title}</h3>
            <p className="text-sm text-gray-500">{entity.status}</p>
            {entity.ai?.ai_summary && (
              <p className="text-xs text-gray-600 mt-1 italic">
                📝 {entity.ai.ai_summary}
              </p>
            )}
          </div>
          {entity.ai?.composite_score != null && (
            <div className="text-right">
              <span className="text-sm font-medium">{entity.ai.composite_score}</span>
              <span className="text-xs text-gray-500 block">score</span>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function CanvasPattern({ entities, onEntityClick }: { entities: ProjectedEntity[]; onEntityClick: (e: ProjectedEntity) => void }) {
  return (
    <div className="p-6 border rounded-lg bg-gray-50">
      <h3 className="font-medium mb-4">Canvas View</h3>
      <div className="grid grid-cols-2 gap-4">
        {entities.map((entity) => (
          <div
            key={entity.id}
            className="p-4 bg-white border rounded cursor-pointer hover:shadow-md"
            onClick={() => onEntityClick(entity)}
          >
            <h4 className="font-medium">{entity.title}</h4>
            <p className="text-sm text-gray-500">{entity.status}</p>
            {entity.ai?.ai_briefing && (
              <p className="text-xs text-gray-600 mt-2">
                🤖 {entity.ai.ai_briefing}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────────

export function RoleBasedProjectionView({
  section,
  onEntityClick,
}: {
  section: Section;
  onEntityClick: (entity: ProjectedEntity) => void;
}) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ProjectionResult | null>(null);

  const loadProjection = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      // Extract entity types from section
      const entityTypes = section.entities.split(";").map((e) => e.trim().toLowerCase());

      // Fetch projection from Projection Engine
      const projection = await fetchProjection({
        department: "BIZOPS", // Founder role
        include: ["entities", "signals", "capabilities", "actions", "twinContext", "readiness"],
      });

      // Enrich entities with AI projections
      const enrichedEntities = new Map<string, ProjectedEntity[]>();

      for (const [entityType, entities] of projection.entities) {
        const enriched = await Promise.all(
          entities.map(async (entity: any) => {
            const aiProjection = await fetchAIProjection(entityType, entity.id);
            return {
              ...entity,
              ai: aiProjection.ai,
            };
          })
        );
        enrichedEntities.set(entityType, enriched);
      }

      setResult({
        entities: enrichedEntities,
        signals: projection.signals,
        capabilities: projection.capabilities,
        actions: projection.actions,
        twinContext: projection.twinContext,
        readiness: projection.readiness,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load projection");
    } finally {
      setLoading(false);
    }
  }, [section]);

  useEffect(() => {
    loadProjection();
  }, [loadProjection]);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-2 text-sm text-gray-500">Loading projection...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 border border-red-200 rounded-lg bg-red-50">
        <p className="text-red-800">{error}</p>
        <button
          onClick={loadProjection}
          className="mt-2 text-sm text-red-600 underline"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="p-4 border rounded-lg">
        <p className="text-gray-500">No data available</p>
      </div>
    );
  }

  // Get all entities from all types
  const allEntities: ProjectedEntity[] = [];
  for (const entities of result.entities.values()) {
    allEntities.push(...entities);
  }

  // Render based on UI pattern
  const pattern = section.uiPattern.toLowerCase();

  if (pattern.includes("kanban") || pattern.includes("board")) {
    return <KanbanPattern entities={allEntities} onEntityClick={onEntityClick} />;
  }

  if (pattern.includes("timeline")) {
    return <TimelinePattern entities={allEntities} onEntityClick={onEntityClick} />;
  }

  if (pattern.includes("canvas")) {
    return <CanvasPattern entities={allEntities} onEntityClick={onEntityClick} />;
  }

  // Default: Grid
  return <GridPattern entities={allEntities} onEntityClick={onEntityClick} />;
}
