# Goals contract owner map

**Class:** DOWNSTREAM IMPLEMENTATION SPECIFICATION
**Status:** Living map — update when owners or tables change
**Authority:** [39-GOALS-BASED-ORGANIZATION-ARCHITECTURE.md](39-GOALS-BASED-ORGANIZATION-ARCHITECTURE.md) · [ADR-2026-10-24-01](adr/ADR-2026-10-24-01-goals-based-operating-profiles.md)

| Logical object (v2 §6.2) | TypeScript contract | Primary store | Write owner | Read / compose | Tests |
|---|---|---|---|---|---|
| OrganizationOperatingProfile | `packages/spine-schema/src/goals-based-architecture.ts` | `spine.organization_operating_profiles` | Gateway + Spine neon routes (authorized owner) | Context Assembly, Canvas | `services/spine/src/goals-neon-routes.test.ts` |
| Objective | same | `spine.organization_objectives` | Spine neon routes | Projections | same |
| Goal | same | `spine.organization_goals` | Spine neon routes | Workbench, Twin | same |
| MetricDefinition | same (+ extends `kpi.ts` catalog) | `spine.metric_definitions` | Pipeline + admin config API | KPI evaluator | `packages/spine-schema/src/goal-progress.test.ts` |
| MetricSourceBinding | same | `spine.metric_source_bindings` | Pipeline / mapping plane | Discovery UI | `services/pipeline/src/goals/goal-evaluation-derivation.test.ts` |
| GoalMetricTarget | same | `spine.goal_metric_targets` | Spine neon routes | Canvas | same |
| MetricObservation | `MetricObservation` + `spine.kpi_records` lineage | `spine.metric_observations` | Pipeline derivation | Business context enricher | derivation tests |
| GoalEvaluation | same | `spine.goal_evaluations` | Pipeline derivation | Canvas, Twin | derivation tests |
| ContributionLink | same | `spine.goal_contribution_links` | Spine neon routes | AS/TAS Work | integration tests |
| OutcomeEvidence | same | `spine.outcome_evidence` | Pipeline + Hermes reconciliation | Account 360 | e2e evidence doc |
| Connection binding (Flow D) | capability / connector contracts | D1 `connections` | `services/connector` | Capability resolver | existing connector tests |
| Goal progress math (v2 §6.4) | `packages/spine-schema/src/goal-progress.ts` | n/a (pure) | n/a | KPI + goal evaluation | `goal-progress.test.ts` |
| Remeasurement outbox | `GoalRemeasurementOutboxEvent` | `spine.goal_remeasurement_outbox` | Pipeline post-reconcile consumer | n/a | derivation tests |
| Canvas goals slice | `packages/context-contracts/src/goals-canvas.ts` | projection cache only | `context-fetch` + projection-engine | `DomainViewShell`, S1 Role Workbench, S2 Canvas (Sidebar IA v3 — all 13 domains) | `workbench-scoped-context-ribbon.test.tsx` |

**Rules**

- One primary writer per table; mirrors require version/causality per [RESOURCE_AUTHORITY_MATRIX.md](RESOURCE_AUTHORITY_MATRIX.md).
- `spine.kpi_records` remains the established KPI observation plane; `metric_observations` links goals to that lineage without duplicating authority.
- Twin and MCP expose goals only through the same domain owners as Workbench — no parallel goal store.
