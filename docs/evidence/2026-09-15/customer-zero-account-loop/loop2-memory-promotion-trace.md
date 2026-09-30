# Loop 2 Live Trace — Memory Promotion (2026-09-16)

Environment: `pipeline-test` version `019220fb` · tenant `iw-customer-zero` ·
D1 `spineworkspace-spine-test` · queue `memory-promote-test`.

The second closed loop — governed outcome → memory candidate → promotion
review → published Organizational Memory → Twin grounding — is now exercised
end-to-end on live test infrastructure.

## Defects found and fixed en route

1. **Queue discriminator ignored environment suffixes.** The pipeline
   consumer matched `batch.queue === "memory-promote"` exactly; in test the
   queue is `memory-promote-test`, so every `spine.written` event fell
   through to the normalizer path. The same misroute explains the
   pre-existing `accelerator-trigger-test` "Unknown stage: undefined"
   errors. Fixed by normalizing `-test`/`-prod` suffixes before dispatch.
2. **The canonical write path never emitted `spine.written`.** The
   `MEMORY_PROMOTE` emission lived inside the legacy `writeToSpine` D1
   domain-table writer, which the `isSpineWrite` handler (DECISION 22
   canonical path: `writeToEntityCache` + `CanonicalSpineWriter`) bypasses
   entirely. The emit now fires per record at the canonical write boundary —
   the only place a promotion candidate may originate.
3. **Test D1 schema drift.** `org_memory` lacked `source_session_id`,
   `embedding`, `tier`, `handoff_id`, `outcome_status` (the promoter's INSERT
   would have thrown → DLQ), and `memory_promotion_audit` did not exist.
   Reconciled additively via `sql-migrations/099_memory_promotion_schema_reconcile.sql`.

## Live trace

| Stage                             | What happened                                                                                                                                                                                               | Evidence                      |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- |
| Governed outcome (Loop 1 product) | `run-cz-renewal-001` verified, chain `verified`                                                                                                                                                             | prior cert                    |
| Canonical write emits candidate   | `POST /v1/spine/renewal` + `/v1/spine/outcome` → `spine.written` → `memory-promote-test` consumed                                                                                                           | `200 written:1` ×2            |
| Triage classifies                 | `scoreForPromotion` fired `strategic`+`important` (renewal) and `decision` (outcome interpretation, `decided_by` set)                                                                                       | `memory_promotion_audit` rows |
| Governance boundary               | salesforce-sourced renewal → `approved`; triage-sourced outcome → `staging` (AI-origin can never auto-approve)                                                                                              | `org_memory.governance_state` |
| Staging excluded from grounding   | `GET /v1/memory/org-search` returned only the approved renewal memory — the staging candidate was invisible                                                                                                 | org-search `count=1`          |
| Separate memory approval          | Human review committed via the governed `/v1/memory/write` boundary: `governance_state=approved`, `approved_by=user-cz-cert-operator`, `approved_at`, `metadata.review` carries reason + `run_id`/`work_id` | org_memory row `6211b57f`     |
| Published Organizational Memory   | org-search now returns both rows — the outcome interpretation is Twin-visible governed context                                                                                                              | org-search `count=2`          |
| Audit                             | Every promotion decision recorded: `signals`, `score`, `category`, `promoted`, `governance_state`, `rationale`, `decided_by='memory-promoter'`                                                              | `memory_promotion_audit`      |

## What this proves

- **"Triage classifies. Governance decides. Pipeline promotes."** — the
  promoter classified and staged; it could not publish the AI-origin
  candidate. Only the explicit human review flipped `staging → approved`.
- **Staging is not published.** The Twin's grounding surface
  (`org-search`, `governance_state='approved'`) never saw the candidate
  before approval.
- **Lineage is preserved.** `lineage_ref` ties the memory to the source
  Spine entity; `metadata.review` ties the approval to the governed run and
  work that produced the outcome.

## Remaining gaps (honest)

- No dedicated org-memory review endpoint exists; approval was committed
  through the governed `/v1/memory/write` boundary with reviewer identity
  recorded (`approved_by`, `metadata.review`). A first-class review route
  with its own audit event is a candidate hardening item.
- The knowledge-service triage path (`/v1/triage/session` → PATCH approve →
  MemoryConsolidator → `consolidated_memories`) is a separate, older loop
  that lands in a different table and does not feed `org_memory` /
  org-search. The two memory surfaces are not yet unified.
- `intelligence`'s `outcome-ingestion` emits an `execution_memory` event
  shape that does not match the promoter's `SpineWriteEvent` contract
  (`entity_id`/`entity_type` absent → score 0 → audit-only). Shapes need
  reconciliation.
- `tenant_spine_config` lacks `memory_categories`/`governance_defaults`
  columns in test D1; the promoter silently falls back to
  `DEFAULT_SCHEMA`. Real tenant governance config is not yet loaded.
