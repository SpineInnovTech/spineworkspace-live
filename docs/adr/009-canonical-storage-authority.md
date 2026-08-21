# ADR 009: Canonical Storage Authority

**Status:** Accepted — 2026-08-21  
**Supersedes:** the Proposed revision that blocked architecture restoration  
**Date:** 2026-08-21  
**Decision owners:** Founder/architecture, platform, data, security, and operations

## Decision

**Option B, qualified by §3 of the architecture authority.**

The _Spine Workspace — Canonical Product & Runtime Manual_ v1.1 (20 August 2026),
now restored at `docs/architecture/INTEGRATEWISE_ARCHITECTURE.md`, settles this in
§29 by quoting the Book of Record verbatim:

> "Neon controls the tenant. A dispatched tenant runtime Worker operates the tenant.
> Its bound D1 database holds the V0 operational Spine. The Spine contract governs
> both."
>
> "Neon does not serve normal Workbench operational projections."
>
> "D1 is not treated as a disposable cache in V0."

The manual is newer than every archive candidate in the recovery record (20 August
versus 6 August) and is the first source to address the contradiction rather than
contain it, which is why it resolves an ADR that three earlier sources could not.

The qualification matters as much as the choice. §5 states that **no single database
is the Spine**: the Spine is the logical operational backbone, and D1 is one
substrate beneath it. So this is not "D1 is canonical" in the way Part II was "Neon
is canonical". Logical ownership is fixed by the five plane invariants in §3 —
Spine, Knowledge, Memory, Agent Home, Fortress — and §29 closes the obvious
follow-on question explicitly: _physical residency never confers logical ownership_.
A memory, continuity or audit row living in D1 is still owned by its plane.

### What this retires

1. Per-tenant D1 is the **operational Spine substrate**, not a cache.
2. Neon is **control-plane authority** — tenancy, provisioning, entitlement, routing.
   It is not the operational read path for Workbench projections.
3. Fortress is an **adjacent audit and evidence plane**. It is not the system of
   record for business state and must never be described as the SSOT.
4. Spine Cache (KV/edge) is a fast projection. Cache is speed, not truth.
5. The 2026-08-20 production-readiness audit classified
   `services/pipeline/src/canonical/canonical-writer.ts` writing `spine_entities` /
   `spine_relationships` / `spine_timeline` to D1 as a defect requiring a Neon
   writer. **That diagnosis is superseded.** The writer targeting per-tenant D1 is
   correct; what remains open is whether it is complete, bound and proven (G-13).
6. Any migration, ADR, service or document asserting "Neon is the canonical Spine"
   or "D1 is a cache" must be corrected or retired before it is used as an
   implementation reference.

### Decision matrix

Filled where the architecture authority decides, and left `DECIDE` where it does
not. An unfilled row is an open question, not an omission — §29 decides substrate
authority, not every data class's retention and recovery rule.

| Data class                                               | Owner                       | Writer                     | Replicas/projections              | Retention/recovery            |
| -------------------------------------------------------- | --------------------------- | -------------------------- | --------------------------------- | ----------------------------- |
| Tenant, organization, subscription, environment registry | Neon (control plane)        | Tenant service             | KV routing lookup                 | DECIDE                        |
| User, membership, role, permission                       | Per-tenant D1 (Spine plane) | Identity service           | Workbench projection              | DECIDE                        |
| ConnectionBinding, consent, credential metadata          | Per-tenant D1 (Spine plane) | Integration service        | Workbench projection              | DECIDE                        |
| Business entity structured fields and relationships      | Per-tenant D1 (Spine plane) | Pipeline/Spine boundary    | Spine Cache, Workbench projection | DECIDE                        |
| Work items, commitments, decisions, approvals            | Per-tenant D1 (Spine plane) | Governed command path      | Workbench projection              | DECIDE                        |
| Provider receipts and reconciliation outcomes            | Per-tenant D1 (Spine plane) | Hermes/reconciliation path | Workbench projection              | DECIDE                        |
| Provenance, evidence, immutable audit                    | Fortress (evidence plane)   | Governed event/outbox path | Read models only                  | DECIDE                        |
| Memory candidate, promoted memory, knowledge             | Memory / Knowledge planes   | Triage/promotion gate      | Semantic retrieval index          | DECIDE                        |
| Active context and projection cursors                    | D1 (Context Store)          | Context/projection runtime | Rebuild from Spine                | TTL/rebuild rule required     |
| Idempotency and command journal                          | D1                          | Gateway/governance runtime | —                                 | Replay window required        |
| Files/blobs                                              | R2                          | Store/connector boundary   | Metadata in owning plane          | Retention/legal hold required |
| Embeddings/search indexes                                | Vectorize                   | Knowledge/enrichment       | Rebuild from canonical content    | Reindex procedure required    |

Residency in the D1 column above is substrate, not ownership. The Owner column names
the plane, per §3.

### Acceptance criteria status

- [x] The selected model resolves the v2.2 Part II versus Part VII conflict.
- [x] "Operational" and "canonical" are defined independently (§5: the Spine is
      logical; D1 is a substrate).
- [x] The reconciled architecture document records the decision without using
      "Postgres/D1" as one tier.
- [ ] Every durable data class has one canonical owner and writer — the plane is
      assigned above; the per-class retention and recovery rules are not.
- [ ] D1/Neon failure behavior and recovery are documented and tested.
- [ ] Schema/migration registry identifies active, archival, superseded, and
      test-only SQL.
- [ ] Gateway, Pipeline, Spine, Governance, Hermes, and Projection contracts agree
      with the decision. Verifying this is the next piece of work, and §29
      consequence 6 makes it mandatory before any of them is used as a reference.
- [ ] Functional tests prove tenant isolation, idempotency, receipt, reconciliation,
      and rehydration.

Three of the eight criteria the Proposed revision set are met. The remaining five
are implementation work that the decision unblocks rather than conditions on: they
could not be done while the storage owner was undecided, and they can be done now.

---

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

| Data class                                               | Candidate owner            | Writer                     | Replicas/projections           | Retention/recovery decision   |
| -------------------------------------------------------- | -------------------------- | -------------------------- | ------------------------------ | ----------------------------- |
| Tenant, organization, subscription, environment registry | DECIDE                     | DECIDE                     | DECIDE                         | DECIDE                        |
| User, membership, role, permission                       | DECIDE                     | DECIDE                     | DECIDE                         | DECIDE                        |
| ConnectionBinding, consent, credential metadata          | DECIDE                     | DECIDE                     | DECIDE                         | DECIDE                        |
| Business entity structured fields and relationships      | DECIDE                     | Pipeline/Spine boundary    | DECIDE                         | DECIDE                        |
| Work items, commitments, decisions, approvals            | DECIDE                     | Governed command path      | DECIDE                         | DECIDE                        |
| Provider receipts and reconciliation outcomes            | DECIDE                     | Hermes/reconciliation path | DECIDE                         | DECIDE                        |
| Provenance, evidence, immutable audit                    | DECIDE                     | Governed event/outbox path | DECIDE                         | DECIDE                        |
| Memory candidate, promoted memory, knowledge             | DECIDE                     | Triage/promotion gate      | DECIDE                         | DECIDE                        |
| Active context and projection cursors                    | D1 candidate               | Context/projection runtime | Rebuild from canonical source  | TTL/rebuild rule required     |
| Idempotency and command journal                          | D1 candidate               | Gateway/governance runtime | Durable retention decision     | Replay window required        |
| Files/blobs                                              | R2 candidate               | Store/connector boundary   | Metadata in canonical owner    | Retention/legal hold required |
| Embeddings/search indexes                                | Vectorize/search candidate | Knowledge/enrichment       | Rebuild from canonical content | Reindex procedure required    |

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

## Consequence

The prior revision of this ADR held that no documentation may claim either Neon or
D1 as the sole canonical business store. That hold is lifted for substrate authority
and kept for everything else: `docs/architecture/INTEGRATEWISE_ARCHITECTURE.md` §29
is now settled authority on which substrate holds the operational Spine, and §3
remains settled authority on which plane owns what. Neither says that one store is
"the canonical business store across all data classes" — §5 is explicit that no
single database is the Spine — so a document making that claim in either direction
is still wrong.
