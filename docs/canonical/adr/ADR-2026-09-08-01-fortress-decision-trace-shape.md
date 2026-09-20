# ADR-2026-09-08-01 — Fortress decision-trace shape and tamper-evident audit plane

**Status:** ACCEPTED — 2026-09-08
**Closes (partial):** G-15 (Fortress audit plane does not exist as a named plane) in
`docs/canonical/17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md`.
**Extends:** ADR-2026-09-06-03 (Spine is the context authority) rule 10 — Fortress never persists
raw model chain-of-thought. Additive; supersedes nothing.

## Context

The canonical product spec names **Fortress**: an append-oriented, tamper-evident,
retention-governed audit plane over decisions, approvals, policy checks, actions, outcomes and
verification. Audit logs already exist in fragments (gateway `audit_logs`, `action_audit`), but there
was no unified Fortress plane and no defined **decision-trace** type. Without a named plane and a
canonical trace shape, the governed lifecycle (propose → govern → execute → verify → reconcile) had
nowhere durable and verifiable to record _why_ a decision was made, _what_ evidence grounded it, and
_whether_ the outcome was verified — and nothing prevented an implementation from quietly persisting
a model's raw chain-of-thought as an enterprise record.

There is no live store in the current environment, so this ADR settles the **contract and
tamper-evidence semantics**; binding to a concrete Neon/D1-backed store is follow-on wiring.

## Decision

### 1. The Fortress decision-trace shape

A `FortressDecisionTrace` (`packages/spine-schema/src/fortress.ts`) captures one governed
decision/action:

- `contextSnapshotRefs: string[]` — the context snapshot(s) that grounded the decision
- `evidenceRefs: string[]` — the evidence considered
- `rationaleSummary: string` — a **SUMMARY** of the rationale, explicitly NOT raw chain-of-thought
- `model?: { name; version? }` — model attribution when a model participated
- `proposalRef?` / `approvalRef?` — the propose → govern link
- `toolCalls?: Array<{ tool; argsSummary?; resultRef? }>` — tool invocations as summaries + refs
- `outcomeRefs?: string[]` — the results produced
- `verificationState?` — reused from the Work contract (`work.ts`)

A `FortressRecord` wraps the trace with `id`, `tenantId`, `workspaceId?`, `recordType`, subject refs
(`workId?` / `runId?` / `entityRefs?`), an `actor` (vocabulary `human | twin | agent | service`,
aligned with capability `ActorContext.actorType`), `createdAt`, `retentionClass`, and the
tamper-evidence fields `recordHash` + `prevHash`. `FortressRecordType` covers
`decisions | approvals | policy_checks | actions | outcomes | verification`. Every field is
optional/additive; the module re-declares no name already exported by the spine-schema barrel.

### 2. Tamper-evidence: a per-subject hash chain

Records are append-oriented and never mutated in place. For each subject stream the writer
(`packages/spine-schema/src/fortress-writer.ts`) computes:

```
recordHash = sha256( canonical(record-without-hashes) + "|" + (prevHash ?? "") )
```

`prevHash` is the previous record's `recordHash` (or `null` for the first). Because each hash is
derived from the full canonical content chained onto the prior hash, mutating any earlier record's
content invalidates that record's hash and every hash after it. `verifyFortressChain` recomputes and
re-links the chain to detect tampering or a severed link. Canonical serialization (sorted keys,
order-preserving arrays, dropped `undefined`) mirrors `packages/capability/src/canonical-json.ts`;
hashing uses the Web Crypto API (`globalThis.crypto.subtle`), available in Node 22 and Cloudflare
Workers.

The writer is **dependency-injected**: it depends only on a `FortressStore` interface
(`append` / `head` / `list`), never on a live database. Tests use an in-memory fake.

### 3. Retention governance

Each record declares a `retentionClass` (`standard | extended | legal_hold | ephemeral`) that drives
downstream retention/expiry policy. The plane is retention-governed by contract from day one.

### 4. Invariant — raw chain-of-thought is never persisted

Fortress stores rationale **summaries only**. No Fortress type has a field for verbatim model
reasoning, and the writer has no code path that would store it. For record types that are governance
acts (`decisions`, `approvals`, `policy_checks`) the writer **refuses** to append a record whose
`rationaleSummary` is missing or blank (`FortressRationaleRequiredError`), guaranteeing every
governance act carries a justification without ever inviting raw chain-of-thought.

## Consequences

- G-15 moves from OPEN to PARTIAL: the named plane, decision-trace contract, tamper-evident writer,
  additive migration `sql-migrations/093_fortress_audit_plane.sql`, and tests exist.
- Foundational for the wave: G-10 / G-02 / G-05 / G-14 can audit into Fortress by injecting a store
  and appending decision-traces.
- Deferred: binding the writer to a concrete Neon/D1-backed `FortressStore` and routing the other
  planes' audits into it. No behavior of the existing gateway/action audit logs is changed.
- The no-raw-chain-of-thought invariant is now enforced structurally (no field to hold it) and
  operationally (writer refusal), not merely documented.
