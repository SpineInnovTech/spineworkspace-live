# ADR 009: Canonical Storage Authority

**Status:** Proposed — decision required before architecture restoration or schema promotion  
**Date:** 2026-08-21  
**Decision owners:** Founder/architecture, platform, data, security, and operations

## Context

The recoverable v2.2 architecture source contains two incompatible storage models:

1. Part II: Neon/Postgres is canonical business truth; D1 is bounded/rebuildable active context, idempotency, indexes, and projection snapshots.
2. Part VII Book-of-Record: per-tenant D1 owns live operational entities, relationships, work, communications, approvals, audit, and projection updates, while Neon is primarily registry/control-plane state.

The current repository also contains multiple schema families: architecture-level SQL, internal Postgres/Neon migrations, D1 migrations, Flow A/Supabase-era migrations, and domain canonical/memory schemas. Without a data-class decision, “Spine,” “canonical,” “operational,” and “projection” can point to different stores.

## Decision drivers

- One canonical writer per durable data class.
- Tenant isolation that can be tested and recovered.
- No browser, Twin, or provider writes a canonical store directly.
- Provider receipt and reconciliation precede final business-state promotion.
- Explicit consistency, latency, retention, backup, and disaster-recovery behavior.
- A migration path that does not treat 226 SQL files as one implicit sequence.
- Clear distinction among registry/control plane, canonical business truth, operational state, projection/cache, and blob/vector indexes.

## Options

### Option A — Neon canonical business truth; D1 bounded operational projection

Neon owns durable business entities, relationships, lineage, work, governance/audit, promoted outcomes, and promoted memory. D1 owns active context, idempotency, cursors, transient/runtime indexes, and rebuildable projection snapshots.

**Advantages:** Strong single canonical model, consistent with v2.2 Part II and current canonical schema header.  
**Costs:** Requires reliable Neon access through the Spine boundary, disciplined projection/outbox implementation, and careful edge-latency design.

### Option B — Per-tenant D1 operational Spine; Neon registry/control plane

Each tenant Worker/D1 owns live business state and operational history. Neon owns tenant/org/subscription/runtime registry and cross-tenant control-plane data.

**Advantages:** Strong tenant runtime isolation and edge-local operations; aligns with v2.2 Part VII.  
**Costs:** Fleet provisioning/migration complexity, cross-tenant analytics/search complexity, D1 capacity/backup design, and a redefinition of current Neon-canonical contracts.

### Option C — Split canonical authority by explicit data class

Neon and D1 both own durable canonical state, but each data class has exactly one assigned owner and cross-store synchronization is event/outbox driven.

**Advantages:** Can match control-plane/tenant-runtime realities.  
**Costs:** Highest documentation and operational complexity; “Spine” must always identify a data class/store, and reconciliation between two durable authorities becomes load-bearing.

## Required decision matrix

| Data class | Candidate owner | Writer | Replicas/projections | Retention/recovery decision |
| --- | --- | --- | --- | --- |
| Tenant, organization, subscription, environment registry | DECIDE | DECIDE | DECIDE | DECIDE |
| User, membership, role, permission | DECIDE | DECIDE | DECIDE | DECIDE |
| ConnectionBinding, consent, credential metadata | DECIDE | DECIDE | DECIDE | DECIDE |
| Business entity structured fields and relationships | DECIDE | Pipeline/Spine boundary | DECIDE | DECIDE |
| Work items, commitments, decisions, approvals | DECIDE | Governed command path | DECIDE | DECIDE |
| Provider receipts and reconciliation outcomes | DECIDE | Hermes/reconciliation path | DECIDE | DECIDE |
| Provenance, evidence, immutable audit | DECIDE | Governed event/outbox path | DECIDE | DECIDE |
| Memory candidate, promoted memory, knowledge | DECIDE | Triage/promotion gate | DECIDE | DECIDE |
| Active context and projection cursors | D1 candidate | Context/projection runtime | Rebuild from canonical source | TTL/rebuild rule required |
| Idempotency and command journal | D1 candidate | Gateway/governance runtime | Durable retention decision | Replay window required |
| Files/blobs | R2 candidate | Store/connector boundary | Metadata in canonical owner | Retention/legal hold required |
| Embeddings/search indexes | Vectorize/search candidate | Knowledge/enrichment | Rebuild from canonical content | Reindex procedure required |

## Recommendation for decision process

Do not choose by current deployment convenience. Run three proof exercises first:

1. Trace one structured provider update through write, receipt, reconciliation, and projection refresh.
2. Exercise tenant isolation, backup/restore, schema migration, and cross-environment separation for both Neon and D1 candidates.
3. Map each currently active writer and remove or hard-fail every path that writes outside the selected owner.

## Acceptance criteria

- [ ] Every durable data class has one canonical owner and writer.
- [ ] “Operational” and “canonical” are defined independently.
- [ ] D1/Neon failure behavior and recovery are documented and tested.
- [ ] The selected model resolves the v2.2 Part II versus Part VII conflict.
- [ ] Schema/migration registry identifies active, archival, superseded, and test-only SQL.
- [ ] Gateway, Pipeline, Spine, Governance, Hermes, and Projection contracts agree with the decision.
- [ ] Functional tests prove tenant isolation, idempotency, receipt, reconciliation, and rehydration.
- [ ] The reconciled architecture document records the decision without using “Postgres/D1” as one tier.

## Consequence until decided

No documentation may claim that either Neon or D1 is the sole canonical business store across all data classes. Existing claims remain evidence inputs, not settled authority.
