# Evidence — codebase alignment against the consolidated architecture (2026-10-08)

Redaction-first. Verifies the consolidated ADR-2026-10-08-04 against the real code, not the diagram. **Alignment ≠ certification** — a component existing in code is not proof it is live-proven in the runtime.

## Layer-by-layer alignment

| Layer (ADR-04) | Code reality | Status |
| --- | --- | --- |
| **1. Unified entry** (IW Spine Tools + IW Continuity Bridge) | IW Spine Tools (MCP) live: 29 ratified tools in `services/mcp-connector/src/continuity-bridge.ts` `PUBLIC_CONTINUITY_BRIDGE_TOOL_DEFINITIONS`, served via the `iw-spine` gateway. IW Continuity Bridge: contracts exist (context boundary, exchange, handoff) + `twin-handoff` + Flow C; distribution + cross-host handoff not live-certified. | **Partial** — Spine Tools live; Bridge operationalization pending |
| **2. Identity & Activation** (One Access, tenant/workspace, host bindings) | One Access + Gateway auth live; membership-first tenants (PR #371); many-to-many membership (PR #374); AuthorityResolver deny-by-default (PR #379). Full end-to-end certification pending (T1). | **Code + partially wired** — not certified |
| **3. Experience** (Human Workbench + AI Workbench parallel) | `apps/web` (Human Workbench) + Twin/AI Workbench surfaces exist. Parallel operation over the same Fabric is the target; full integration requires validation. | **Code** — integration unvalidated |
| **4. Intelligence & Context** (Triage, Context Assembler, memory resolver, Twin) | Triage: `services/intelligence/src/agents/specialized/triage.ts` + `TriageWorkflow` + `services/iw-agent-runtime/src/agents/triage-agent.ts`. Context Assembler: `services/context-fetch/src/context-plan.ts` builds `ActiveContextBundle` from Spine Fabric. Twin: `services/intelligence` + `twin-orchestrator`. | **Code** — the parallel work loop is not live-proven |
| **5. Spine Fabric** (Loader, Normalizer, Promotion Queue, canonical context) | Loader: `services/loader`. Normalizer: `services/normalizer`. Promotion Queue: `services/hermes` (`buildPromotionQueueMessage`, `processPromotionQueueMessage`) + `services/pipeline/src/memory-promoter.ts` (governed promotion, `memory_promotion_audit`). Canonical context: Neon + D1. | **Code** — the complete runtime chain is not newly verified |
| **6. Capability & Execution** (Capability Fabric, Governance, Hermes, connectors, reconciliation) | Strongest plane. Capability → Govern → Hermes fail-closed; independent read-back/reconcile/promote not live-proven. | **Code** — strongest; runtime proof pending |

## Ten invariants — code alignment

| # | Invariant | Code alignment |
| --- | --- | --- |
| 1 | One authenticated entry (pair, One Access) | **Aligned** — One Access precedes host/tool/Workbench connections; the pair fronts the entry |
| 2 | Host-controlled connectivity | **Aligned** — Capability-First canon; connection ownership stays with the controlling environment |
| 3 | Parallel work, separate continuity | **Aligned in types** — three memory scopes (org/personal/ai, G-01 closed); the parallel loop is not live-proven |
| 4 | Separate truth and cognition | **Aligned** — deterministic normalization (Loader→Normalizer→Pipeline) vs. governed memory promotion (Triage→Promotion Queue→Governance) are separate paths in code |
| 5 | Canonical writes through Pipeline | **Aligned** — R8 gate: only Pipeline writes canonical Spine entities; Hermes rejects `spine.write`/`http.request` (R16) |
| 6 | Scoped communication | **Partial** — Bridge operations (`project_context`, `relay_state`, `handoff_agent`) exist as protected internal capabilities with `context:share` scope; the full purpose/actor/tenant/target/field-scope/permissions/expiry envelope is not uniformly enforced |
| 7 | Verified execution | **Aligned in code** — Hermes receipts are not reconciliation; the governed chain exists. Live proof pending |
| 8 | Reliable propagation (outbox) | **Aligned** — `pipeline_outbox_events` + `promotion-outbox` (G-39) exist; the outbox is a delivery mechanism, not a second truth source |
| 9 | No compulsory MCP hops internally | **Aligned** — service bindings/queues/direct APIs are the internal path; MCP is one transport |
| 10 | No duplicate authorities | **Aligned** — one governed Spine authority; the Bridge has no competing memory store |

## The three-flow split — code reality

| Path | Code | Verified |
| --- | --- | --- |
| A. Operational truth | `services/loader` → `services/normalizer` → `services/pipeline` (canonical writer) | Code present; chain not newly verified |
| B. Cognitive interpretation → memory | `services/intelligence` triage → `services/pipeline/src/memory-promoter.ts` (never auto-promotes AI-sourced writes; `memory_promotion_audit`) | Code present; governed promotion invariant working in code |
| C. Execution outcomes | `services/hermes` → source → receipt → re-ingestion → verification → reconciliation → governed commit | Code present; independent read-back not live-proven |

## Gaps requiring closure (ordered)

1. **npm parity** — `iw-spine-network@1.0.0` declares 19 of 29 ratified tools (verified). Republish with all 29 + current naming.
2. **IW Continuity Bridge distribution + cross-host handoff** — contracts exist; not live-certified. Enters certification after T1–T3.
3. **Context Assembly + Twin live proof** — `ActiveContextBundle` exists; the parallel human/AI work loop is not live-proven against actual Spine context.
4. **Execution closure live proof** — the governed chain is code-strong; independent verification + reconciliation + promotion is not live-proven.
5. **T1–T3 + MP-13** — the acceptance sequence is the gate between "code aligned" and "product certified".

## Not proven

- Runtime certification of any layer (T1–T3 NO-GO).
- The complete Loader→Normalizer→Promotion→Fabric chain live.
- Cross-host handoff live.
- The deployed runtime matches this source (TEST Workers pre-fix builds; prod not deployed).