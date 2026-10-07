# Agent ingestion & Work wiring completion track

Date: 4 October 2026

Aligns domain Work surfaces with the governed agent runtime through the same Work view contract as Twin loops (`SpineWorkspace-Domain-Work-and-Twin-Loops.md`).

## Three wiring paths

| Path | Code entry |
|------|------------|
| Context ingestion | Pipeline + `/api/spine/business-context` → `agent-continuity-snapshot.ts` |
| Agent work assignment | `POST /api/agents/execute` + `domain-work-agent-binding.ts` |
| Agent result ingestion | Gateway propose / handoff prepare / capability prepare → participation record |

## Catalog vs runtime

| Layer | Location |
|-------|----------|
| 29 catalog definitions | `lib/agents/agent-registry.ts` (7 core + 18 domain + 4 task) |
| Runtime reconciliation | `lib/agents/agent-runtime-inventory.ts` |
| Twin runtime actor | `spine-twin` → **hermes-agent** (user-facing Twin) |
| Hermes Cognition | `hermes` → **hermes-cognition** (orchestration, not Twin UI) |
| Governed execution | `governed-executor` (post-approval; distinct from legacy `services/hermes`) |
| Supplementary core | `configuration-agent`, `collaboration-log-agent` (runtime inventory, not UI fleet count) |

## Model routing

Seven OmniRoute profiles (`ROUTE_PROFILES` from `@spineworkspace/types`) — picker in `agent-activation-drawer.tsx` lists profiles, not literal model ids.

## Work UI

- Every `DomainWorkSidebarView` embeds `AgentActivationDrawer` with real continuity counts and `executeAgentTask` (no mock).
- Action buttons do **not** fake persistence; approval requires handoff package; memory store directs to governance promotion.

## Acceptance proof

Domain Work → authorized agent → evidence/context → proposal → human approval → capability/Hermes path → verified outcome → context refresh → session resume → governed learning.

Reference loop: CS Today `WorkTwinLoopPanel` + `runObservedWorkTwinProof`.

## Durable Work + Durable Objects

| Layer | Behavior |
|-------|----------|
| **Canonical Work** | `createCanonicalWorkRecord()` — Pipeline upsert before agent propose (`POST /api/agents/execute`) |
| **TenantBrainDO** | `POST /api/v1/cognitive/brain/participation` — stores `agent_participation_runs` with linked Work/agent/correlation |
| **TwinAgent DO** | Named `{tenantId}_{userId}` — continuity for user-facing Twin (legacy CF path; Hermes Agent is canonical per ADR) |
| **BFF** | `GET /api/agents/brain/state` — TenantBrain snapshot (executions, pending approvals, signals) |

Participation records include `durableObjects` anchors when gateway auth resolves tenant + user.

Staging authority (`agent-staging-authority.ts`): foreign Work/participation/evidence rejected server-side; failed/partial runs still stage learning candidates with `outcome_status` + `audience`. Live proof checklist: `AGENT_LIVE_TRACE_PROOF.md`.

## Runtime wiring (code)

| Surface | Behavior |
|---------|----------|
| `AgentRuntimeWiringPanel` | Every Work row — `GET /api/agents/brain/state` (Hermes/execution readback counts) |
| `POST /api/agents/execute` | Fail-closed without `work_id`; DO registration; memory candidate staging |
| `GET /api/agents/participation/:id` | Resume TenantBrain participation run |
| `POST /api/memory-promotion/stage` | Manual “Store in Spine” + automatic result ingestion path |
| Drawer | Surfaces `work_id`, DO participation id, memory candidate id |

## Explicit gaps (live env)

- Gateway must expose cognitive/brain routes in target environment (service binding to `iw-agent-runtime`)
- Live 11-step acceptance trace with real Hermes execution readback (not fixture loop)
