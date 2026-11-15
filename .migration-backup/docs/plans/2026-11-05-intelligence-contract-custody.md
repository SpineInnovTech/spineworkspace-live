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

8. Memory has three ownership categories and no others: `user`, `organizational`, `agentic`. There are no service-, role-, model- or host-specific memory authorities. `provenance.origin`, `provenance.accessPath` and `EvidenceAnchor.source` record who handled a record and are never an ownership, routing or access input.
9. A role can change authorization (an audience may be role-based) but never ownership: memory does not move or vanish when a role changes. Unified is not universally readable: an empty audience reaches only the owner, and every read goes through `evaluateMemoryAccess`.
10. Conversational and episodic records are `contentType` values under their owner, not a fourth authority. Personal or agentic memory becomes organizational only via `proposePromotion` then `acceptPromotion` (human, non-author, same-tenant reviewer). This projects onto the existing promotion owner (`services/pipeline/src/memory-promoter.ts`); it does not replace it.
11. Revocation, deletion, supersession and source-permission change emit `MemoryInvalidation`; every cache and index evicts on it and still re-checks `evaluateMemoryAccess` on every hit.
12. The contract names no physical store. Existing owners keep persistence: Hermes namespaces (`personal`/`org`/`ai`, ADR-2026-08-31-02) and the five-scope ladder via `toFiveScope`. The `spine.memory_*` family stays dark (ADR-2026-09-16-01) and must not be read or activated to match these labels.

## Shared contract (coordinator)

| File | Exports | Status |
|---|---|---|
| `packages/model-gateway/src/intelligence/contract.ts` | `IntelligenceActor`, `EvidenceAnchor`, `AssembledContext`, `RunState`, `RunOutcome`, `BlockedReason`, `TwinAnswerSchema`, `Proposal`, `ProposalDisposition`, `RunAttempt`, `IntelligenceRunRecord`, `RunLedger`, `IntelligenceRunRequestSchema`, `PROMPT_VERSION`, `POLICY_VERSION` | Stable |
| `packages/model-gateway/src/intelligence/effect-contract.ts` | `EffectStatus`, `EFFECT_TRANSITIONS`, `canTransition`, `EffectRecord`, `ApprovalDecisionSchema`, `ApprovalRecord`, `ExecutionReceipt`, `VerificationResult`, `ResumeToken` | Stable, new |
| `packages/model-gateway/src/intelligence/memory-contract.ts` | `MemoryRecord`, `MemoryOwner`, `MemoryAudience`, `MemoryClassification`, `MemoryRef`, `MemoryReader`, `evaluateMemoryAccess`, `validateMemoryRecord`, `proposePromotion`, `acceptPromotion`, `tombstoneMemory`, `hashMemoryBody`, `memoryDedupeKey`, `memoryRefOf`, `memoryClassesUsed`, `toFiveScope`, `MEMORY_CLASS_NAMESPACE_SCOPE` | Stable, replaces C5 v1 |
| `packages/model-gateway/src/intelligence/memory-port.ts` | `MemoryStore`, `MemoryInvalidation`, `MemoryPutResult`, `MemoryGetResult`, `MemoryQuery`, `MemoryWithdrawRequest` | Stable, new |
| `packages/model-gateway/src/intelligence/memory-reference-store.ts` | `ReferenceMemoryStore`, `memoryFixture` | Test support only; not exported from the package; not a persistence owner |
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
| C5 | Unified memory contract published (v2, supersedes the classification-only v1) | `memory-contract.ts`, `memory-port.ts`; 32 tests incl. two-consumer continuation, denial after revocation, cross-tenant isolation, promotion, cascade, tombstone; optional `agentId` on actor, `memory?: MemoryRef` on anchor, `memoryClasses` on run record; migration 111 gains `memory_classes`; `tsc` clean, 45/45 tests |

Slice obligations from C5 (v2):
- Context assembly: obtain memory only through a `MemoryStore` read (never by trusting an anchor), set `anchor.memory = memoryRefOf(record)`, revalidate cached anchors with `evaluateMemoryAccess` before reuse, record `memoryClassesUsed(anchors)`.
- Durable evidence: write and read `memory_classes`.
- Route/actor resolution: fill `agentId` from the server-resolved agent identity, never from the client.
- Any physical store or index behind `MemoryStore`: must pass the behavior in `memory-continuity.test.ts` (adapt it with the store under test in place of `ReferenceMemoryStore`).
- Twin surface: may show classes used.

Known deltas against existing owners (for the owners to decide, not this contract):
- Hermes `ai:agent:{agentId}` is keyed by agent only; the contract also requires Work and `onBehalfOf` on agentic memory.
- The five-scope ladder lists `conversational` as a scope; the contract treats it as `contentType` under the owner and projects back with `toFiveScope`.
- Promotion Queue candidates are D1 operational state; `spine.promotion_queue` (092) is a recorded divergence. `PromotionReceipt.queueRef` points into whichever the owner designates.

Pending: route/actor resolution, Models.dev catalog, context assembly integration, durable run evidence against a live Neon client, governed effect chain implementation, Twin Workbench surface. No files from the catalog or effect-chain slices exist yet.

## Name collisions (do not import the wrong one)

`Proposal` is declared independently in `packages/projection-engine`, `packages/sdk`, `packages/types`, `services/intelligence/src/action-loop.ts`, `services/twin-orchestrator`, `apps/platform/lib/data.ts`, `apps/platform/lib/services/governance.ts`, `apps/platform/hooks/use-projections.ts` and `apps/web`. `AssembledContext` is also declared in `packages/core/capability-context`. Those are unrelated legacy shapes. The runtime contract is the one exported from `@spineworkspace/model-gateway`; slices must import it from there by package name and never by relative path across packages. Do not rename the legacy types.

## Open items

- `packages/intelligence-runtime/` was removed by another slice; its tests were dropped with it. The execution slice should port the denial-path tests (guest, no connection, no credential, catalogue down, uncited claim, ungrounded number, malformed output, destructive proposal, host handoff, provider error, cross-tenant) onto `runIntelligence`.
- `apps/platform/lib/server/twin-runtime.ts` must call `PostgresRunLedger` with a real Neon client in deployed environments; today the in-memory ledger reports `ephemeral`.
