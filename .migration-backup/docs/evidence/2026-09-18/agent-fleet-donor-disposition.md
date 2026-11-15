# Agent-fleet donor report — disposition audit — 2026-09-18

**Disposition: Agent-fleet donor → no port required.**
The donor report is a reconciliation document for functionality already
present in this repository — not a port source.

## Item dispositions

| Donor item                                              | Disposition                    | Evidence                                                                                                                                              |
| ------------------------------------------------------- | ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fleet taxonomy (7 core + 18 domain twins + 4 subagents) | **PRESERVE**                   | `apps/web/lib/agents/agent-registry.ts` — 29 definitions; registry tests 7/7                                                                          |
| Agent activation drawer                                 | **PRESERVE**                   | `apps/web/components/projections/agent-activation-drawer.tsx` — switcher, OODA stream, four-button bindings (Store in Spine / Ask / Assign / Approve) |
| OODA action grammar                                     | **PRESERVE**                   | drawer bindings + `services/iw-agent-runtime` `/v1/twin/act`                                                                                          |
| Continuity-gated activation                             | **PRESERVE**                   | `services/iw-agent-runtime/src/activation.ts` — Twin activates because continuity exists, not onboarding                                              |
| Model-routing abstraction                               | **PRESERVE**                   | `apps/web/lib/ai/catalog.ts` + `ToolRuntimeAdapter`; GATE-04 rule keeps literal model ids out of the registry                                         |
| Fleet page runtime state                                | **GAP**                        | `apps/platform/components/admin/agent-fleet.tsx` renders `initialAgents` demo data                                                                    |
| "mimo" model claim                                      | **UNVERIFIED / NOT CANONICAL** | not in `apps/web/lib/ai/catalog.ts`                                                                                                                   |

## Corrections recorded

- 29 registry **definitions** ≠ 29 active agents. Runtime availability stays
  tenant/context/continuity-governed (`activation.ts` thresholds).
- The registry must continue to avoid hard-coded model IDs; selection belongs
  behind the routing/catalog layer.
- Donor ids diverge slightly: donor "coworker" = repo `governed-executor`;
  donor "mimo-v2.5-pro / gemini-1.5-flash / claude-3-5-sonnet" labels do not
  match the catalog (`anthropic/claude-3-5-sonnet|haiku`,
  `google/gemini-1.5-pro`).

## Fleet-page data-source audit (the GAP, resolved as STOP)

Checked for an authoritative runtime source exposing agent activation,
health, current work, autonomy, last activity, execution state:

| Candidate                    | Exposes                                                                                                                                      | Fleet state?                                                                                               |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `services/iw-agent-runtime`  | `/health` (binding checks), `/v1/agent/invoke` (stub), `/v1/twin/act`, `/v1/twin/config`, `/v1/execution-packages`, `/do/brain/:tenant_id/*` | No per-agent enumeration or activity state                                                                 |
| `services/twin-orchestrator` | `/health`, `/v1/chat/completions`, `/v1/models`, `/v1/twin/observe`                                                                          | No                                                                                                         |
| `apps/platform/app/api/**`   | connectors, auth, workspace/discovery, connections, keys, profiles                                                                           | No `agents` route — `admin-data.ts` declares `/api/v1/agents` but it is demo metadata, not a live endpoint |
| `activation.ts`              | continuity snapshot → activation decision                                                                                                    | Twin only, evaluation not telemetry                                                                        |

**Verdict:** no runtime contract for fleet state exists. Wiring the fleet
page would require designing that contract — an architectural decision
outside this audit's scope. The fleet page stays on demo data; it is
honestly labeled as such via `initialAgents` rather than a fake live wire.

## Follow-ups

1. Fleet-page data source audited — no authoritative runtime exists (this doc).
2. Replace demo fleet state **only if** an authoritative runtime state
   contract lands (needs its own design first).
3. Keep continuity-gated activation semantics.
4. Do not hard-code model routing into `agent-registry`.
5. Do not add `mimo` without approved OmniRoute/provider capability support —
   it remains external donor vocabulary, not product truth.
