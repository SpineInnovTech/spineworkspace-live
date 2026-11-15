/**
 * Seeds measurable default goals + metric targets when an operating profile is first configured.
 */

import {
  PRODUCT_OPERATING_PROFILE_METADATA,
  SERVICES_OPERATING_PROFILE_METADATA,
} from "@spineworkspace/spine-schema";

type Sql = (strings: TemplateStringsArray, ...values: unknown[]) => Promise<unknown[]>;

export async function bootstrapDefaultGoalMeasurement(
  sql: Sql,
  tenantId: string,
  actorId: string,
  profileVersion: number,
  primaryCategory: "product" | "services"
): Promise<void> {
  const objectiveRows = (await sql`
    SELECT objective_id FROM spine.organization_objectives
    WHERE tenant_id = ${tenantId}
    ORDER BY created_at ASC LIMIT 1
  `) as { objective_id?: string }[];
  const objectiveId = objectiveRows[0]?.objective_id;
  if (!objectiveId) return;

  const metadata =
    primaryCategory === "product"
      ? PRODUCT_OPERATING_PROFILE_METADATA
      : SERVICES_OPERATING_PROFILE_METADATA;

  for (const kpi of metadata.starterKpis) {
    const metricId = `md_default_${tenantId}_${primaryCategory}_${kpi.metricKey}`;
    const goalId = `goal_default_${tenantId}_${primaryCategory}_${kpi.metricKey}`;
    const targetId = `gmt_default_${tenantId}_${primaryCategory}_${kpi.metricKey}`;

    await sql`
      INSERT INTO spine.metric_definitions (
        metric_id, definition_version, tenant_id, metric_key, name,
        applicable_operating_profiles, formula_or_aggregation, output_unit, direction, owner_id
      ) VALUES (
        ${metricId}, 1, ${tenantId}, ${`${primaryCategory}.${kpi.metricKey}`},
        ${kpi.name}, ${JSON.stringify([primaryCategory])}::jsonb,
        ${kpi.formula}, ${kpi.outputUnit}, ${kpi.direction}, ${actorId}
      )
      ON CONFLICT (metric_id, definition_version) DO NOTHING
    `;

    await sql`
      INSERT INTO spine.organization_goals (
        goal_id, tenant_id, objective_id, profile_version, title, description,
        owner_id, lifecycle_state, version
      ) VALUES (
        ${goalId}, ${tenantId}, ${objectiveId}, ${profileVersion},
        ${kpi.goalTitle}, ${kpi.goalDescription}, ${actorId}, 'active', 1
      )
      ON CONFLICT (goal_id) DO NOTHING
    `;

    await sql`
      INSERT INTO spine.goal_metric_targets (
        target_id, tenant_id, goal_id, goal_version, metric_id, definition_version,
        baseline_value, target_value, direction, owner_id, effective_version
      ) VALUES (
        ${targetId}, ${tenantId}, ${goalId}, 1, ${metricId}, 1,
        ${kpi.defaultBaseline}, ${kpi.defaultTarget}, ${kpi.direction}, ${actorId}, 1
      )
      ON CONFLICT (target_id) DO NOTHING
    `;
  }
}
