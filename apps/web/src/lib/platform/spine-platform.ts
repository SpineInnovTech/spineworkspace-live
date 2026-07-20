/**
 * Spine Platform Adapter
 *
 * Implements the UI `Platform` contract using the existing Spine client APIs.
 * This keeps `WorkbenchApp` and primitives unchanged while removing the
 * default mock path from production wiring.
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
} from "./types";
import { fetchEntities, fetchSpineMetadata } from "@/components/l2/spine/spine-client";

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
      const entities = (result.entities ?? []).map((raw: any) => ({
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

      const base = record.entities.find((raw: any) => String(raw.id) === String(id)) as any;
      const entity: Entity = base
        ? {
            id: String(base.id),
            type: (base.type ?? type) as EntityType,
            name: String(base.name ?? base.title ?? id),
            subtext: base.subtext ?? base.company ?? undefined,
            email: base.email ?? undefined,
            phone: base.phone ?? undefined,
            avatarInitials: base.avatarInitials ?? undefined,
            stage: String(base.stage ?? base.status ?? "new"),
            stageLabel: String(base.stageLabel ?? base.stage ?? base.status ?? type),
            score: (base.score as any)
              ? {
                  value: Number((base.score as any).value ?? 0),
                  label: (base.score as any).label,
                  trend: (base.score as any).trend,
                }
              : undefined,
            tags: Array.isArray(base.tags)
              ? base.tags
              : base.tags
                ? [String(base.tags)]
                : undefined,
            source: base.source ?? "Spine",
            connectedSystems: Array.isArray(base.connectedSystems)
              ? base.connectedSystems
              : base.connectedSystems
                ? [String(base.connectedSystems)]
                : undefined,
            createdAt: String(base.createdAt ?? base.created_at ?? new Date().toISOString()),
            updatedAt: String(base.updatedAt ?? base.updated_at ?? new Date().toISOString()),
            fields: base.fields ?? base,
          }
        : {
            id,
            type,
            name: id,
            stage: "unknown",
            stageLabel: "Unknown",
            createdAt: "",
            updatedAt: "",
          };

      const intelligence: Intelligence = {
        state: entity.id ? "awaiting-data" : "unavailable",
        confidence: 0,
        evidence: [],
        gaps: [],
      };

      return {
        entity,
        activities: [],
        intelligence,
        proposals: [],
        state: entity.id ? "awaiting-data" : "unavailable",
      };
    } catch {
      return {
        entity: {
          id,
          type,
          name: id,
          stage: "unknown",
          stageLabel: "Unknown",
          createdAt: "",
          updatedAt: "",
        },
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
    const stageLabels: Record<string, string> = {
      new: "New",
      contacted: "Contacted",
      qualified: "Qualified",
      converted: "Converted",
      lost: "Unqualified",
      active: "Active",
      "at-risk": "At Risk",
      onboarding: "Onboarding",
      churned: "Churned",
      proposal: "Proposal",
      discovery: "Discovery",
      negotiation: "Negotiation",
      won: "Won",
      lost_deal: "Lost",
    };

    return {
      ok: false,
      queued: true,
      entity: {
        id,
        type: type as EntityType,
        name: id,
        stage,
        stageLabel: stageLabels[stage] ?? stage,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    } satisfies PlatformMutationResult;
  },

  async logActivity(
    id: string,
    type: EntityType,
    summary: string
  ): Promise<PlatformMutationResult> {
    return {
      ok: false,
      queued: false,
      entity: {
        id,
        type: type as EntityType,
        name: id,
        stage: "new",
        stageLabel: summary,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    } satisfies PlatformMutationResult;
  },

  async approveProposal(proposalId: string): Promise<PlatformMutationResult> {
    return { ok: false, queued: false } satisfies PlatformMutationResult;
  },

  async rejectProposal(proposalId: string): Promise<PlatformMutationResult> {
    return { ok: false, queued: false } satisfies PlatformMutationResult;
  },
};
