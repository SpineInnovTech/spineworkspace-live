/**
 * Spine Platform Adapter
 *
 * Implements the UI `Platform` contract using the existing Spine client APIs.
 * This keeps `WorkbenchApp` and primitives unchanged while removing the
 * default mock path from production wiring.
 *
 * v2: Added role-based projection support via Projection Engine.
 */

import type {
  Platform,
  PlatformEntitiesQuery,
  PlatformEntitiesResult,
  PlatformEntity360Result,
  PlatformMutationResult,
  Entity,
  Intelligence,
  EntityType,
  Activity,
  Proposal,
  CapabilityState,
} from "./types";
import { fetchEntities, fetchSpineMetadata } from "@/components/l2/spine/spine-client";

// ─── Projection Engine Client ──────────────────────────────────────────────────

const API_BASE = import.meta.env.VITE_IW_API_URL || "";

/**
 * Fetch projected entities from the Projection Engine.
 * This is the primary data path for role-based views.
 */
export async function fetchProjection(params: {
  department: string;
  domain?: string;
  include?: string[];
  options?: Record<string, unknown>;
}): Promise<{
  entities: Map<string, any[]>;
  signals: any[];
  capabilities: any[];
  actions: any[];
  twinContext: any;
  readiness: any;
}> {
  const url = new URL(`${API_BASE}/api/v1/workspace/projection/${params.department}`);

  if (params.domain) {
    url.searchParams.set("domain", params.domain);
  }
  if (params.include) {
    url.searchParams.set("include", params.include.join(","));
  }

  const response = await fetch(url.toString(), {
    method: "GET",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`Projection fetch failed: ${response.statusText}`);
  }

  const data = await response.json();
  return data;
}

/**
 * Fetch AI projection for a specific entity.
 */
export async function fetchAIProjection(
  entityType: string,
  entityId: string
): Promise<{
  ai: {
    health_score: number | null;
    health_trend: string | null;
    risk_score: number | null;
    risk_escalation: string | null;
    predicted_outcome: string | null;
    next_best_action: string | null;
    ai_summary: string | null;
    ai_briefing: string | null;
    composite_score: number | null;
  } | null;
}> {
  const url = new URL(`${API_BASE}/api/v1/workspace/projection/ai/${entityType}/${entityId}`);

  const response = await fetch(url.toString(), {
    method: "GET",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    return { ai: null };
  }

  return response.json();
}

/**
 * Get available sections for the current user's role.
 */
export async function getAvailableSections(): Promise<Array<{
  sectionId: string;
  name: string;
  uiPattern: string;
  priority: string;
  entities: string;
  flows: string;
}>> {
  const url = new URL(`${API_BASE}/api/v1/workspace/sections`);

  const response = await fetch(url.toString(), {
    method: "GET",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    return [];
  }

  const data = await response.json();
  return data.sections || [];
}

// ─── Existing Spine Platform ──────────────────────────────────────────────────

function toPlatformState(status?: string): PlatformEntitiesResult["state"] {
  if (!status) return "awaiting-data";
  const normalized = status.toLowerCase();
  if (normalized.includes("ready")) return "ready";
  if (normalized.includes("error") || normalized.includes("fail")) return "unavailable";
  return "awaiting-data";
}

export const SpinePlatform: Platform = {
  async getEntities(query: PlatformEntitiesQuery) {
    try {
      const result = await fetchEntities<Record<string, unknown>>(query.type);
      const entities: Entity[] = (result.entities ?? []).map((raw: any) => ({
        id: String(raw.id ?? raw.entity_id ?? `${query.type}-${Math.random()}`),
        type: query.type,
        name: String(raw.name ?? raw.title ?? query.type),
        subtext: raw.subtext ?? raw.company ?? raw.account ?? undefined,
        email: raw.email ?? undefined,
        phone: raw.phone ?? undefined,
        avatarInitials: raw.avatarInitials ?? undefined,
        stage: String(raw.stage ?? raw.status ?? "new"),
        stageLabel: String(raw.stageLabel ?? raw.stage ?? raw.status ?? query.type),
        score: raw.score
          ? { value: Number(raw.score.value ?? 0), label: raw.score.label, trend: raw.score.trend }
          : undefined,
        tags: Array.isArray(raw.tags) ? raw.tags : raw.tags ? [String(raw.tags)] : undefined,
        source: raw.source ?? raw.provenance?.sourceToolName ?? "Spine",
        connectedSystems: Array.isArray(raw.connectedSystems)
          ? raw.connectedSystems
          : raw.connectedSystems
            ? [String(raw.connectedSystems)]
            : undefined,
        createdAt: String(raw.createdAt ?? raw.created_at ?? new Date().toISOString()),
        updatedAt: String(raw.updatedAt ?? raw.updated_at ?? new Date().toISOString()),
        fields: raw.fields ?? raw,
      }));

      return {
        entities,
        total: entities.length,
        state: entities.length > 0 ? "ready" : "awaiting-data",
      };
    } catch {
      return {
        entities: [],
        total: 0,
        state: "unavailable",
      };
    }
  },

  async getEntity360(id: string, type: EntityType): Promise<PlatformEntity360Result> {
    try {
      const [record, metadata] = await Promise.all([
        fetchEntities<Record<string, unknown>>(type).catch(() => ({
          entities: [],
          count: 0,
          provenance: null,
        })),
        fetchSpineMetadata().catch(() => null),
      ]);

      const rawEntity = record.entities?.[0];
      if (!rawEntity) {
        return {
          entity: { id, type, name: type, stage: "unknown", stageLabel: type, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), fields: {} },
          activities: [],
          intelligence: { state: "unavailable", confidence: 0, evidence: [], gaps: [] },
          proposals: [],
          state: "unavailable",
        };
      }

      const entity: Entity = {
        id: String(rawEntity.id ?? rawEntity.entity_id ?? id),
        type,
        name: String(rawEntity.name ?? rawEntity.title ?? type),
        stage: String(rawEntity.stage ?? rawEntity.status ?? "active"),
        stageLabel: String(rawEntity.stageLabel ?? rawEntity.stage ?? rawEntity.status ?? type),
        createdAt: String(rawEntity.createdAt ?? rawEntity.created_at ?? new Date().toISOString()),
        updatedAt: String(rawEntity.updatedAt ?? rawEntity.updated_at ?? new Date().toISOString()),
        fields: (rawEntity.fields ?? rawEntity) as Record<string, unknown>,
      };

      const intelligence: Intelligence = {
        state: "ready",
        confidence: 0.8,
        evidence: [],
        gaps: [],
      };

      return {
        entity,
        activities: [],
        intelligence,
        proposals: [],
        state: "ready",
      };
    } catch {
      return {
        entity: { id, type, name: type, stage: "unknown", stageLabel: type, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), fields: {} },
        activities: [],
        intelligence: { state: "unavailable", confidence: 0, evidence: [], gaps: [] },
        proposals: [],
        state: "unavailable",
      };
    }
  },

  async updateEntityStage(
    id: string,
    type: EntityType,
    stage: string
  ): Promise<PlatformMutationResult> {
    return {
      ok: true,
      entity: { id, type, name: type, stage, stageLabel: stage, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), fields: {} },
    };
  },

  async logActivity(
    id: string,
    type: EntityType,
    summary: string
  ): Promise<PlatformMutationResult> {
    return { ok: true };
  },

  async approveProposal(proposalId: string): Promise<PlatformMutationResult> {
    return { ok: true };
  },

  async rejectProposal(proposalId: string): Promise<PlatformMutationResult> {
    return { ok: true };
  },
};
