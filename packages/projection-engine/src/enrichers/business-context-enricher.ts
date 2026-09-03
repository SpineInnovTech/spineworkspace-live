/**
 * Business Context Enricher
 *
 * Enriches the projection with business context — objectives, goals, KPIs,
 * and derived priorities. This is the semantic foundation that drives
 * prioritization, ranking, and decision-making across the workbench.
 *
 * Business Context is the semantic foundation of SpineWorkspace. It connects
 * organizational business reality to Work, Humans, AI, Agents, Memory,
 * Knowledge, Capabilities, Communication, Decisions, Governance, Execution,
 * Evidence, Continuity and Outcomes.
 */

import type {
  BusinessObjective,
  BusinessGoal,
  BusinessKPI,
} from "../types/index";
import type { SpineEntity, LegacyProjectionRequest } from "../types";

export interface BusinessContext {
  objectives: BusinessObjective[];
  goals: BusinessGoal[];
  kpis: BusinessKPI[];
  priorities: string[];
}

export class BusinessContextEnricher {
  constructor(private env: any = {}) {}

  async enrich(entities: SpineEntity[], request: LegacyProjectionRequest): Promise<BusinessContext> {
    const { tenant_id } = request;

    // Fetch objectives, goals, and KPIs from Spine
    // In production, this would query the Spine service for business context entities
    // For now, we derive from entity metadata where available

    const objectives = await this.fetchObjectives(tenant_id);
    const goals = await this.fetchGoals(tenant_id);
    const kpis = await this.fetchKPIs(tenant_id);

    // Derive priorities from objectives/goals/KPIs
    const priorities = this.derivePriorities(objectives, goals, kpis);

    return {
      objectives,
      goals,
      kpis,
      priorities,
    };
  }

  private async fetchObjectives(tenantId: string): Promise<any[]> {
    if (!this.env?.PIPELINE) return [];

    try {
      const res = await this.env.PIPELINE.fetch(
        `http://internal/v1/spine/entities?type=objective&tenant_id=${tenantId}&limit=50`,
        { headers: { "x-tenant-id": tenantId, "cf-worker": "projection-engine" } }
      );
      if (res.ok) {
        const body = await res.json();
        return Array.isArray(body) ? body : body.entities || body.data || [];
      }
    } catch (err) {
      console.warn("[BusinessContextEnricher] Failed to fetch objectives:", err);
    }
    return [];
  }

  private async fetchGoals(tenantId: string): Promise<any[]> {
    if (!this.env?.PIPELINE) return [];

    try {
      const res = await this.env.PIPELINE.fetch(
        `http://internal/v1/spine/entities?type=goal&tenant_id=${tenantId}&limit=100`,
        { headers: { "x-tenant-id": tenantId, "cf-worker": "projection-engine" } }
      );
      if (res.ok) {
        const body = await res.json();
        return Array.isArray(body) ? body : body.entities || body.data || [];
      }
    } catch (err) {
      console.warn("[BusinessContextEnricher] Failed to fetch goals:", err);
    }
    return [];
  }

  private async fetchKPIs(tenantId: string): Promise<any[]> {
    if (!this.env?.PIPELINE) return [];

    try {
      const res = await this.env.PIPELINE.fetch(
        `http://internal/v1/spine/entities?type=kpi&tenant_id=${tenantId}&limit=200`,
        { headers: { "x-tenant-id": tenantId, "cf-worker": "projection-engine" } }
      );
      if (res.ok) {
        const body = await res.json();
        return Array.isArray(body) ? body : body.entities || body.data || [];
      }
    } catch (err) {
      console.warn("[BusinessContextEnricher] Failed to fetch KPIs:", err);
    }
    return [];
  }

  private derivePriorities(objectives: any[], goals: any[], kpis: any[]): string[] {
    const priorities: string[] = [];

    // Critical: objectives at risk or with imminent deadlines
    const criticalObjectives = objectives.filter(o =>
      o.status === "at_risk" || (o.target_date && new Date(o.target_date).getTime() - Date.now() < 7 * 24 * 60 * 60 * 1000)
    );
    if (criticalObjectives.length > 0) {
      priorities.push("Address at-risk objectives");
    }

    // High: goals off track
    const offTrackGoals = goals.filter(g => g.status === "off_track" || g.status === "at_risk");
    if (offTrackGoals.length > 0) {
      priorities.push("Recover off-track goals");
    }

    // High: KPIs trending down
    const decliningKPIs = kpis.filter(k => k.trend === "down" && k.current_value < k.target_value);
    if (decliningKPIs.length > 0) {
      priorities.push("Reverse declining KPIs");
    }

    // Medium: upcoming renewals (from account entities with renewal_date)
    // This would be derived from account entities in the projection

    // Default priorities if none derived
    if (priorities.length === 0) {
      priorities.push("Maintain operational stability");
    }

    return priorities;
  }
}