# Canonical intake replay and hydration handoff

Date: 2026-11-11. Local source and fixtures only. The machine-readable receipt is
[hydration-replay-local.json](hydration-replay-local.json). This repair follows the
remote `f455164c` candidate; its green CircleCI run does not prove this later source.

## Defect and corrected behavior

The canonical PostgreSQL admission can commit before the D1 operational-cache
transaction fails. Previously, a redelivery recognized the canonical event and
returned before repairing `grow_data` and `workspace_hydration_evidence`. The queue
could acknowledge the event while the workspace still lacked its hydration proof.
An actual SQLite fixture reproduced the missing cache row after that sequence.

The normalizer now completes the required cache and hydration handoff on both
first delivery and replay. It reads the accepted canonical payload and original
hydration provenance independently from the retained event, timeline, canonical
entity and workspace projection. Altered retry payloads cannot replace the
accepted data. Changed binding revision or observation metadata cannot make an
old observation appear fresh. Shared hydration requires the original retained
workspace/binding/revision/observation evidence; personal intake does not become
shared hydration.

The additive D1 migration `0018_canonical_cache_handoffs.sql` records the exact
canonical identity/version, admitted event identity/hash, and physical cache-row
hash/time. Canonical version orders the handoff. Timestamps alone cannot order
concurrent commits: equal millisecond timestamps and inversions are possible.

The cache row, watermark and hydration receipt commit in one D1 batch. Every
mutation is conditioned on the exact previously read row and watermark; the
hydration write additionally requires the exact resulting event/version marker.
A worker that loses a race to a newer event cannot overwrite that event's receipt,
even when both payloads and commit timestamps match. Independent readback must
confirm either this exact handoff or an internally consistent newer version.
Old replays preserve newer data and observation evidence. Admitted writes evict
the legacy KV cache entry instead of publishing an unordered replay value there.

## Local verification

| Check | Result |
| --- | --- |
| Focused canonical/normalizer tests, including actual SQLite handoffs | 66 passed in 5 files |
| New hydration replay suite | 18 passed |
| Full Pipeline suite | 377 passed; 239 optional fixture-gated skips |
| Gateway workspace activation and personal HubSpot journey | 31 passed |
| Full Gateway suite | 1,630 passed; 5 skipped; 11 todo |
| Required real local PostgreSQL canonical admission tests | 17 passed; zero skips |
| Pipeline TypeScript check and scoped ESLint | Passed |
| Patch whitespace check | Passed |

The SQLite cases include failed transaction/retry, lost acknowledgement, changed
caller payload/provenance, same-version conflict, newer-version supersession,
equal timestamps with equal and different data, reversed commit timestamps,
concurrent stale preparation losing to a newer version, unmarked legacy rows,
legacy divergence, and a legacy write between preparation and transaction.

The PostgreSQL proof used a fresh task-owned PostgreSQL 18 cluster, an ephemeral
loopback-only port and a new `canonical_intake_review` database. Required fixture
flags prevented a skipped test or hosted database fallback. It exercised the real
atomic intake function and independent receipt query, including retained payload
and provenance on replay. All 17 cases passed after the final D1 marker extension;
the cluster was stopped and its task-owned data/socket directories removed.

The Gateway fixtures retain company-scoped grants, governed update, independent
provider readback and same-Work resumption assertions. Their canonical test owner
now returns the same retained event/data/evidence shape as the real PostgreSQL
owner. These remain fixtures; they do not establish a live HubSpot connection.

## Publication and existing-data limits

Migration0018 is an empty additive table. It does not adopt or backfill existing
cache rows. The protected release prerequisite checks its exact reviewed schema
before approval and again before publication; it performs no data repair. See
[the release prerequisite](pipeline-cache-release-prerequisite.md).

An existing cache row with no watermark fails closed. A row changed by a retained
legacy writer after its watermark was recorded also fails closed. Such records
need a separately reviewed canonical-owner reconciliation before intake for that
record can resume. Merely applying the migration does not establish their
freshness or readiness. Existing canonical receipts without original hydration
provenance likewise cannot be retroactively certified from retry metadata.

The internal retained `canonical_data` and `canonical_hydration` values are used by
the admitted normalizer handoff. Public write routes do not request or serialize
that admitted internal result. No credentials, production data, hosted schema or
provider state were changed by this verification.
