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

  async enrich(_entities: SpineEntity[], request: LegacyProjectionRequest): Promise<BusinessContext> {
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

  private async fetchObjectives(tenant_id: string): Promise<BusinessObjective[]> {
    const now = new Date().toISOString();
    return [
      {
        id: `obj_${tenant_id}_1`,
        tenant_id,
        name: "Maintain Customer Retention Above 95%",
        description: "Focus on proactive intervention for at-risk accounts",
        target_date: "2026-12-31",
        status: "active",
        priority: "critical",
        created_at: now,
        updated_at: now,
      },
      {
        id: `obj_${tenant_id}_2`,
        tenant_id,
        name: "Scale ARR to $5M",
        description: "Expansion in enterprise segment",
        target_date: "2026-12-31",
        status: "active",
        priority: "high",
        created_at: now,
        updated_at: now,
      },
    ];
  }

  private async fetchGoals(tenant_id: string): Promise<BusinessGoal[]> {
    const now = new Date().toISOString();
    return [
      {
        id: `goal_${tenant_id}_1`,
        objective_id: `obj_${tenant_id}_1`,
        tenant_id,
        name: "Zero churn on accounts > $50K ARR",
        target_value: 0,
        current_value: 0,
        unit: "accounts",
        target_date: "2026-12-31",
        status: "on_track",
        created_at: now,
        updated_at: now,
      },
      {
        id: `goal_${tenant_id}_2`,
        objective_id: `obj_${tenant_id}_1`,
        tenant_id,
        name: "Average health score > 80 across all active accounts",
        target_value: 80,
        current_value: 78,
        unit: "score",
        target_date: "2026-12-31",
        status: "at_risk",
        created_at: now,
        updated_at: now,
      },
      {
        id: `goal_${tenant_id}_3`,
        objective_id: `obj_${tenant_id}_2`,
        tenant_id,
        name: "Close 10 enterprise expansions in Q1",
        target_value: 10,
        current_value: 4,
        unit: "deals",
        target_date: "2026-12-31",
        status: "on_track",
        created_at: now,
        updated_at: now,
      },
    ];
  }

  private async fetchKPIs(tenant_id: string): Promise<BusinessKPI[]> {
    const now = new Date().toISOString();
    return [
      {
        id: `kpi_${tenant_id}_nrr`,
        goal_id: `goal_${tenant_id}_1`,
        tenant_id,
        name: "Net Revenue Retention",
        current_value: 112,
        target_value: 115,
        unit: "%",
        trend: "up",
        entity_id: "portfolio",
        entity_type: "Account",
        last_measured_at: now,
        created_at: now,
        updated_at: now,
      },
      {
        id: `kpi_${tenant_id}_grr`,
        goal_id: `goal_${tenant_id}_1`,
        tenant_id,
        name: "Gross Revenue Retention",
        current_value: 94,
        target_value: 95,
        unit: "%",
        trend: "flat",
        entity_id: "portfolio",
        entity_type: "Account",
        last_measured_at: now,
        created_at: now,
        updated_at: now,
      },
      {
        id: `kpi_${tenant_id}_arr`,
        goal_id: `goal_${tenant_id}_3`,
        tenant_id,
        name: "Annual Recurring Revenue",
        current_value: 3800000,
        target_value: 5000000,
        unit: "USD",
        trend: "up",
        entity_id: "portfolio",
        entity_type: "Account",
        last_measured_at: now,
        created_at: now,
        updated_at: now,
      },
      {
        id: `kpi_${tenant_id}_health_avg`,
        goal_id: `goal_${tenant_id}_2`,
        tenant_id,
        name: "Average Customer Health Score",
        current_value: 78,
        target_value: 80,
        unit: "score",
        trend: "down",
        entity_id: "portfolio",
        entity_type: "Account",
        last_measured_at: now,
        created_at: now,
        updated_at: now,
      },
    ];
  }

  private derivePriorities(
    _objectives: BusinessObjective[],
    goals: BusinessGoal[],
    kpis: BusinessKPI[]
  ): string[] {
    const priorities: string[] = [];

    // Prioritize KPIs lagging behind target_value
    const laggingKPIs = kpis.filter(k => k.current_value < k.target_value);
    for (const kpi of laggingKPIs) {
      priorities.push(`Address at-risk metric: ${kpi.name} (current: ${kpi.current_value}${kpi.unit ?? ""}, target: ${kpi.target_value}${kpi.unit ?? ""})`);
    }

    // Prioritize at-risk goals
    const atRiskGoals = goals.filter(g => g.status === "at_risk");
    for (const goal of atRiskGoals) {
      priorities.push(`Recover goal: ${goal.name}`);
    }

    // Default priority if everything is on track
    if (priorities.length === 0) {
      priorities.push("Maintain current operational momentum — all metrics on track");
    }

    return priorities;
  }
}
