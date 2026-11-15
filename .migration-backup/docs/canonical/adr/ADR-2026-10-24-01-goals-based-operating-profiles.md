# ADR-2026-10-24-01 — Goals-based organization operating profiles and measurement contract

- **Status:** Accepted
- **Date:** 2026-10-24
- **Decision owner:** Founder (directed via Goals-Based Architecture v2)
- **Scope:** Organization operating model (product vs services/consulting), mission → objectives → goals → KPIs measurement loop, AS/TAS shared account work, and deterministic goal evaluation. Does not introduce a new authorization plane, duplicate Canvas data plane, or additional product Twins.

## Context

Founder requirement: the tenant’s **primary operating model** (product-based vs services/consulting-based) must drive operational flows, goal templates, KPI definitions, source requirements, and Work presented to humans and Twin — not dashboard label changes alone.

The repository already has KPI catalog (`packages/spine-schema`), canonical `spine.kpi_records`, signal→work chains, and Accounts Intelligence domain shapes. It does **not** yet have versioned `OrganizationOperatingProfile`, `GoalMetricTarget`, `MetricSourceBinding`, or `GoalEvaluation` as first-class governed contracts.

## Decision

1. Adopt [`39-GOALS-BASED-ORGANIZATION-ARCHITECTURE.md`](../39-GOALS-BASED-ORGANIZATION-ARCHITECTURE.md) as the **downstream implementation specification** for goals-directed behavior.
2. **Terminology lock** (per v2 §0.1): **objective** = strategic outcome; **goal** = scoped, time-bound measurable outcome supporting an objective; **KPI/metric** measures a goal.
3. **Two outcome loops** remain distinct: operational execution closure (Govern → Hermes → readback) vs business-goal achievement (eligible measurements over time).
4. **Metric source binding** is separate from **connection binding** (Flow D). Both are required for live measurement; neither grants the other.
5. **Deterministic calculation** for goal progress and evaluations lives in governed Pipeline/Fabric derivation — not model-generated SQL or ad-hoc Canvas fields.
6. Implementation proceeds per [`GOALS-CONTRACT-OWNER-MAP.md`](../GOALS-CONTRACT-OWNER-MAP.md) and gap register **G-25**; no new microservices solely because a v2 section has a name.

## Boundary

- Does not amend `00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md` prose; extends measurable behavior under existing four-flow and Context Assembly doctrine.
- Marketing copy and UI labels alone do not satisfy this ADR.
- Acceptance is evidenced per v2 §16.2 matrix (`docs/evidence/`).

## Consequences

- TypeScript contracts in `@spineworkspace/spine-schema` (`goals-based-architecture`, `goal-progress`).
- Neon tables under `spine.organization_*` and `spine.goal_*` families (migration `107_goals_based_organization.sql`).
- Spine read/write routes under `/api/v1/spine/organization/*` and `/api/v1/spine/goals/*`.
- Pipeline derivation module for observation → goal evaluation → existing signal/work chain.
- Canvas/context contract extensions for goals-aware projection.

## Precedence

Founder decision; consistent with ADR-2026-10-08-01 (Context Assembly), ADR-2026-09-04-11 (execution closure), and ADR-2026-10-22-01 (AS/TAS account hub).
