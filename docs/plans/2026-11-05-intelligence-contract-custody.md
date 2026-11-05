# Intelligence runtime: shared contract and file custody

Coordinator-owned. Slices read this before editing. If a file you need is owned by another slice, ask in the checkpoint thread instead of editing it.

## Rules

1. One shape per concept. Import it from `@spineworkspace/model-gateway`; never redeclare it.
2. One owner per file. Edit only files you own. Shared files below are append-only through the coordinator.
3. The client sends a question and an intent. Actor, tenant, route, connection and credential are always resolved on the server.
4. A blocked run is a correct result. No heuristic or keyword fallback may produce an answer-shaped result.
5. Catalogue is not authority. Models.dev supplies capabilities and limits; only a tenant-owned, credentialed connection makes a route executable.
6. Usage the provider did not report stays `"unknown"`.
7. A record says `durable` only after the awaited write to the system of record succeeded.

8. Memory is classified by kind, never by service. The classes are `user` (one person), `organizational` (one tenant) and `agentic` (one agent identity in one tenant). Role never grants access to memory outside the reader's scope. `origin` and `EvidenceAnchor.source` are provenance only: nothing may route, filter or authorize on them. Anything read from a memory store must carry a `MemoryClassification`; an anchor without one is treated as system-of-record evidence.

## Shared contract (coordinator)

| File | Exports | Status |
|---|---|---|
| `packages/model-gateway/src/intelligence/contract.ts` | `IntelligenceActor`, `EvidenceAnchor`, `AssembledContext`, `RunState`, `RunOutcome`, `BlockedReason`, `TwinAnswerSchema`, `Proposal`, `ProposalDisposition`, `RunAttempt`, `IntelligenceRunRecord`, `RunLedger`, `IntelligenceRunRequestSchema`, `PROMPT_VERSION`, `POLICY_VERSION` | Stable |
| `packages/model-gateway/src/intelligence/effect-contract.ts` | `EffectStatus`, `EFFECT_TRANSITIONS`, `canTransition`, `EffectRecord`, `ApprovalDecisionSchema`, `ApprovalRecord`, `ExecutionReceipt`, `VerificationResult`, `ResumeToken` | Stable, new |
| `packages/model-gateway/src/intelligence/memory-contract.ts` | `MEMORY_CLASSES`, `MemoryClass`, `MemoryScope`, `MemoryClassification`, `MemoryReader`, `canReadMemory`, `filterReadableMemory`, `memoryClassesUsed` | Stable, new (C5) |
| `packages/model-gateway/src/intelligence/policy.ts` | `authorizeRun`, `dispositionFor`, `verifyGrounding` | Stable |
| `packages/model-gateway/src/intelligence/route-inventory.ts` | `buildRouteInventory`, `VerifiedModelConnection`, `fetchModelsDevCatalog` | Stable |
| `sql-migrations/111_intelligence_runs.sql` | `spine.intelligence_runs` | Aligned to `PostgresRunLedger` columns |
| `packages/model-gateway/src/index.ts` | export lines only | Append-only via coordinator |

Changing any stable shape requires a checkpoint note first.

## File custody

| Slice | Owns | Must import |
|---|---|---|
| Route and actor resolution | `tenant-model-gateway.ts`, `connected-model-routes.ts`, `services/intelligence/src/think/model-routes.ts`, caller wiring in `services/intelligence/src/think/index.ts` | `IntelligenceActor`, `buildRouteInventory`, `VerifiedModelConnection` |
| Models.dev catalog | `providers/models-dev-source.ts`, `providers/models-dev-catalog.ts` (+ tests). `catalog/` is optional and may only add new modules that these files import; it must not hold a second loader | `CatalogResult`; exposes `loadModelsDevCatalog` only |
| Context assembly | `intelligence/context.ts` | `EvidenceAnchor`, `AssembledContext` (extends, never forks) |
| Execution and validation | `intelligence/executor.ts`, new files under `services/intelligence/src/think/` | `contract.ts`, `policy.ts`, `RunLedger` |
| Durable run evidence | `intelligence/ledger.ts`, `111_intelligence_runs.sql` column changes | `IntelligenceRunRecord`, `RunLedger` |
| Governed effect chain | new `intelligence/effects/` | `effect-contract.ts`, `ProposalDisposition` |
| Twin Workbench surface | `apps/platform/app/(shell)/twin/`, `apps/platform/app/api/v1/twin/`, `apps/platform/components/twin/`, `apps/platform/lib/server/twin-runtime.ts`, `services/iw-agent-runtime` entry | `IntelligenceRunRecord`, `BlockedReason`, `RunState` |

## Route, actor and connection policy

- Actor: derived from the verified session or API key. `via: "preview-default"` is allowed in preview only and must never reach a production ledger row as a real principal.
- Tenant scope: every ledger query and every route carries `tenantId`; a route minted for tenant A is never admitted for tenant B.
- Connection: a route exists only for a `VerifiedModelConnection` with `hasCredential: true`. Host-reported models are discovery-only until an execution binding is verified.
- Intent: `chat | reasoning | summarization | extraction | triage`. The same set is used by the UI, the API and the gateway.

## Checkpoint log

| # | State | Evidence |
|---|---|---|
| C0 | Contract published | `contract.ts`, `policy.ts`, `route-inventory.ts` in place; slices already import them |
| C1 | Effect chain contract published | `effect-contract.ts` exported from `index.ts` |
| C2 | Migration aligned | `111_intelligence_runs.sql` columns match `PostgresRunLedger` insert |
| C3 | Execution slice conforms | `tsc --noEmit` clean; `executor.test.ts` 13/13 passing against shared `contract.ts` and `policy.ts` |

| C4 | Catalog location settled | All importers (`host-model-routes`, `route-inventory`, `index.ts`) use `providers/models-dev-*`; no loader under `catalog/` |
| C5 | Memory classification published | `memory-contract.ts` + 9 tests; optional `agentId` on actor, `memory` on anchor, `memoryClasses` on run record; migration 111 gains `memory_classes`; `tsc` clean, 22/22 tests |

Slice obligations from C5: context assembly tags every memory anchor and calls `filterReadableMemory` before assembly, then records `memoryClasses`; durable evidence writes `memory_classes`; route/actor resolution fills `agentId`; the Twin surface may show classes used.

Pending: route/actor resolution, Models.dev catalog, context assembly integration, durable run evidence against a live Neon client, governed effect chain implementation, Twin Workbench surface. No files from the catalog or effect-chain slices exist yet.

## Name collisions (do not import the wrong one)

`Proposal` is declared independently in `packages/projection-engine`, `packages/sdk`, `packages/types`, `services/intelligence/src/action-loop.ts`, `services/twin-orchestrator`, `apps/platform/lib/data.ts`, `apps/platform/lib/services/governance.ts`, `apps/platform/hooks/use-projections.ts` and `apps/web`. `AssembledContext` is also declared in `packages/core/capability-context`. Those are unrelated legacy shapes. The runtime contract is the one exported from `@spineworkspace/model-gateway`; slices must import it from there by package name and never by relative path across packages. Do not rename the legacy types.

## Open items

- `packages/intelligence-runtime/` was removed by another slice; its tests were dropped with it. The execution slice should port the denial-path tests (guest, no connection, no credential, catalogue down, uncited claim, ungrounded number, malformed output, destructive proposal, host handoff, provider error, cross-tenant) onto `runIntelligence`.
- `apps/platform/lib/server/twin-runtime.ts` must call `PostgresRunLedger` with a real Neon client in deployed environments; today the in-memory ledger reports `ephemeral`.
