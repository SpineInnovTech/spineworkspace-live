# Spine compounding — acceptance loop (evidence checklist)

**Trace:** SPINE-MEM · SPINE-VERIFY  
**Canon:** `docs/canon/SPINE_COMPOUNDING_ASSET.md`

## Definition of done (runtime proof)

**Done** means one **fully traced work-item cycle** across all 11 stages below in a real tenant (correlation id end-to-end in `docs/evidence/`). Product-definition work is complete; remaining effort is **wiring + proof**.

**Canonical rule:**

> Verified outcome → next truth record → memory evaluation → approved memory → next Orient → next proposals/actions → repeat.

## Non-negotiable boundaries

- AI-originated content stays **suggestion/proposal** until governed writers or promotion approve it.
- **Approved memory** is explicitly tagged and included in the next **Orient** context bundle.
- Truth, inference, action, memory, and audit use **separate contracts** (no collapsing layers).
- Twin and workflow calls require a valid **`SpineContextAnchor`**.
- **HITL** is the decision boundary before governed **Act** (capability / workflow execute).
- Evidence chain connects **original event → next truth record**.
- Truth records are **entities/relationships/work state** — not raw tool extracts; MCP bindings **fade in rank** when unused but stay registered until revoke.
- UI exposes the chain: **proposal → HITL → outcome → next truth** on Work/entity surfaces.

## OODA ↔ compounding

| OODA | Compounding loop |
| ---- | ---------------- |
| Observe | Connector event, user input, workflow result, external outcome |
| Orient | Spine anchor, evidence, approved memory, context compilation |
| Decide | Twin proposal, policy, HITL approve/reject/defer |
| Act | Capability or workflow execution |
| Verify | Provider response, reconciliation |
| Learn | Memory evaluation, governed promotion, next-truth context |

Use this checklist when claiming runtime proof for “Spine grows with the user.” Each step must be traceable in `docs/evidence/` with tenant scope and no client-asserted authority.

| # | Step | Typical owner (service / surface) | Proof artifact |
| - | ---- | --------------------------------- | -------------- |
| 1 | Connector or user event ingested | `webhook-ingress`, `connector-sync`, pipeline | Correlation id + normalized payload |
| 2 | Candidate → verified canonical truth | `pipeline`, `normalizer`, `spine` writers | SQL / handler test or live timeline row |
| 3 | Memory evaluation (not auto for AI-origin) | `memory-promoter`, triage | Staging row; no L7 without audit |
| 4 | Memory proposal visible to reviewer | Pipeline `GET /v1/memory/promotion/pending` | BFF + Approvals workbench test |
| 5 | HITL decision recorded | `memory_promotion_audit` | Decision API + audit row |
| 6 | Approved memory in Orient context | Context compiler / business-context BFF | `approved_memory` role in bundle |
| 7 | Twin / agent proposal anchored | `/api/twin`, intelligence govern | `spine_anchor` + proposal id |
| 8 | Govern → Hermes execution | `/api/capability/prepare|execute`, gateway | Plan + outcome status |
| 9 | Source write-back or webhook | Connector, webhook-ingress | Provider receipt |
| 10 | Reconciliation → Truth N+1 | Pipeline reconciliation, continuity | `reconciliation_result` / work update |
| 11 | Next cycle uses new memory | Repeat Orient with updated context | Regression or E2E trace |

**Fail closed:** Any step that skips governance, uses client tenant headers, or writes L7 from Twin directly invalidates the claim.
