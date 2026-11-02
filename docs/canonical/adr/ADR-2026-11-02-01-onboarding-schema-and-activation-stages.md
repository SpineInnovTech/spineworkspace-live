# ADR-2026-11-02-01 — Spine Schema Application and Agent Activation as governed onboarding stages

- **Status:** Proposed (awaiting founder acceptance)
- **Date:** 2026-11-02
- **Amends:** the frozen onboarding sequence in `apps/web/lib/onboarding/steps.ts`
- **Related:** `00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md`, `07-FULL-ARCHITECTURE-ASCII-MAP-AND-FLOWS.md`, `CONTEXT-FIRST-MASTER-IMPLEMENTATION-PLAN.md` (ADR-2026-10-08-01)

## Context

The founder direction (2026-11-02) is that the path between solution entry and
the Workbench must include onboarding, **Spine schema application**, and **agent
activation through the configuration fabric** — in that order.

Audit of the current implementation found:

1. `POST /api/onboarding/schema` derives entity types and domains locally and
   **persists nothing**. It is best-effort and never blocks onboarding.
2. Its domain keys (`bizops`, `knowledge-management`, `operations`) do not match
   the canonical solution catalog served by the 15 solution subdomains.
3. The gateway's `SCHEMA_AI` service binding is **commented out** in dev and
   prod `wrangler.toml`, so no live path reaches `services/schema-ai` today.
4. `Activate` renders static copy; `Configure` stores two preferences inside the
   onboarding progress blob. No effective configuration is resolved and no agent
   activation is recorded.
5. `/api/activation/readiness` cannot report `schema_validated`, so
   `operational` never becomes true.

## Decision

The frozen onboarding sequence becomes:

```text
Identity → Organization → Role/Work Profile → Discover → Connect → Resolve
  → Spine Schema Application (new: "schema")
  → Configure (configuration fabric: effective config for role/org)
  → Activate (agent + Twin activation under the effective config)
  → Initial Hydration → Workspace Ready → Workbench
```

Rules:

1. **Schema application is server-owned.** The browser never submits a tenant
   id or a schema version. `apps/web` forwards the session bearer to the
   gateway; the gateway resolves tenant/principal from the verified profile
   (R20) and registers the schema with `services/schema-ai`. `schema-ai` remains
   the only schema store — no parallel registry is created.
2. **Domain keys come from the canonical solution catalog**
   (`packages/workbench-config`), never from ad-hoc local mappings.
3. **Validation is readback, not echo.** A schema step is `validated` only after
   the gateway reads the registered schema back from `schema-ai` and finds the
   required entity types present.
4. **Honest unavailability.** If the gateway endpoint or the `SCHEMA_AI`
   binding is absent, the step reports `unavailable` with the reason. It does
   not fabricate success, and it does not silently continue. The user may skip
   only with that consequence recorded in onboarding state.
5. **Activation requires the effective configuration.** Configure resolves the
   effective configuration (`packages/config-fabric`) for org + role; Activate
   records which role agents and Twin capabilities are switched on under it.
   Consequential actions remain approval-gated regardless of posture.
6. **Workspace Ready gates.** `/api/activation/readiness` reports
   `schema_validated` from the schema-application readback, and
   `agents_activated` from the activation receipt.

## Agent placement across the flow (founder direction, 2026-11-02)

Agents operate throughout onboarding, not only at Activate. These are logical
responsibilities served by one shared onboarding orchestration layer that
invokes existing services and agents and records evidence at every stage. They
are **not** twelve deployed agents.

| Stage                    | Responsibility                  | Kind                     |
| ------------------------ | ------------------------------- | ------------------------ |
| Sign-in                  | Identity resolution (One Auth)  | Deterministic            |
| Organization             | Organization discovery          | Setup-time agent         |
| Role / Work Profile      | Role mapping                    | Setup-time agent         |
| Discover                 | Connector / host discovery      | Setup-time agent         |
| Connect                  | Connection orchestration        | Deterministic + verify   |
| Resolve                  | Context resolution              | Setup-time agent         |
| Spine Schema Application | Schema derivation + validation  | Setup-time agent         |
| Configure                | Effective config proposal       | Setup-time agent         |
| Activate                 | Agent + Twin capability enable  | Deterministic orchestration |
| Hydration                | Load / normalize into Spine     | Platform agent           |
| Workspace Ready          | Readiness gates + receipts      | Deterministic            |
| Workbench                | The single role-aware Twin      | Work agents via Twin     |

Categories:

1. **Setup-time agents** run during onboarding without the user's operational
   Twin being active.
2. **Platform agents** (normalization, triage, governance, readiness,
   observability, autotuning) run as authorized platform capabilities.
3. **Work agents** are domain skills invoked through the single Twin, available
   by role, configuration, permissions and approved connections.

Rules: an agent exists only where reasoning, discovery or adaptive decisions are
needed. Auth, permission checks, persistence, readiness gates and governed
execution stay deterministic. **Activate enables user-facing capabilities
only**, never the platform agents required to complete onboarding.

## Consequences

- `steps.ts` gains `schema` between `resolve` and `configure`; the route
  partition maps it to `/onboarding/review` (no new URL segment).
- Deployment prerequisite (separate, approval-gated): enable the gateway
  `SCHEMA_AI` service binding in dev and prod `wrangler.toml` after confirming
  the target Worker names exist. Until then the step honestly reports
  `unavailable`.
- Effective-config persistence and activation receipts land in
  `services/tenants` (D1) in a follow-up slice; until then Activate reports
  that activation is not yet recorded server-side.

## Not decided here

- Final effective-config table shape and receipt idempotency keys.
- Which role agents are default-on per solution domain.
