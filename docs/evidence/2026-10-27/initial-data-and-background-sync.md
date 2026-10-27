# Initial data and background sync: extraction truth and recovery

2026-10-27. Continuation of `6cc704954081c689ff48d2ab17747e2cf7e22b0f` (automatic workspace entry). This is the first data-loading foundation after simplifying onboarding. It adds no onboarding questions or setup panels.

## Product sequence

The intended experience remains standard SaaS sign-in/signup, verified workspace creation/reuse, one host connection only when needed, first useful authorized records, then background loading. Reuse a verified existing host connection and its authorized apps. The solution supplies the domain/default permitted role. An organization picker is needed only when membership offers multiple workspaces.

Automatic workspace entry is implemented and separately evidenced in `automatic-workbench-entry.md`. This continuation fixes the producers that a truthful first-data experience depends on; it does not claim that the complete host-to-workbench journey is now wired or live.

## Changes

Loader now persists `extracted` after provider success and queue acknowledgement. Provider and queue failures remain failed; successful empty responses remain distinct from failure. Queue delivery no longer stamps canonical Spine read-cache completion. The response explicitly reports materialization as unverified; canonical Pipeline writes and authorized projections remain the source of materialized-data truth. Job reads require the owning tenant. Missing job storage rejects the request instead of accepting untracked work.

A shared status observation includes the initial job, count, extraction time, pagination evidence and failure. Initial-load markers are written on completion/failure, and do not overwrite another phase's health. Added the existing shared Connector Status namespace to Loader configuration and explicit named-environment bindings; no namespace was created.

Background work processes one source page per queue delivery. Remaining entities, cursor, phase, limit and run identity survive continuation. The persisted envelope is written before sending, including manual and scheduled starts and stale recovery. Failed sends remain recoverable. Progress accumulates across pages and entity boundaries. Success timestamps advance only after the requested traversal completes; failed pages preserve prior successful watermarks. The next delta uses the start of the last successful run, so changes made during a long traversal are included. Historical initial-load failure does not prevent scheduling after a later successful full run.

Completed run observations are retained by job ID for 30 days. Late deliveries after another completed run are ignored, and a late failed duplicate does not overwrite success. This is recovery/deduplication within the observed KV state, not an atomic ownership guarantee.

The configured fixed 36-hour delay is removed: full extraction becomes eligible on the next existing hourly scheduler sweep after a successful initial extract. A configurable nonnegative delay remains available. This is bounded background work, not a measured-load adaptive controller or an immediate trigger.

Unsupported providers now fail explicitly. GitHub propagates provider errors instead of silently reporting empty success, discovers repositories for child-only selections, and uses canonical entity types. Removed broken Loader aliases. GitHub's current sampling adapter explicitly reports bounded coverage. Its samples remain usable, but full/delta runs cannot advance successful coverage timestamps; an unsupported traversal is retained as an incomplete error and suppressed from automatic replay until a deliberate new request/capability update. Other provider pagination contracts were not exhaustively audited.

## Verification

- 68 tests across six suites: actual Loader/Connector Sync handlers with in-memory KV and queue/source boundaries, real universal/GitHub adapter logic with mocked provider calls, provider construction and canonical GitHub mapping, existing host ingestion.
- Coverage includes provider/queue failures, successful empty extraction, cross-tenant job reads, extraction versus materialization, paginated full runs, entity-boundary retry, cumulative counts, cursor stalls, lost continuation delivery, stale recovery, producer/consumer interleaving, completed duplicates, concurrent late failures, delta watermark continuity and bounded-source suppression.
- Loader TypeScript, Connector Sync TypeScript using the Loader compiler settings in a temporary external config, and web TypeScript pass.
- All 31 architecture boundaries pass; TOML parsing and whitespace checks pass.
- New test files pass scoped ESLint. Existing implementation files retain 240 lint errors, reduced from 262 at the preceding commit; they are chiefly legacy explicit-any/empty-catch rules. No blanket suppression was added.
- Documentation checks retain the same 20 pre-existing violations as the preceding onboarding commit.

Logs, lint comparison and the temporary typecheck configuration are in `/workspace/initial-data-evidence`; they contain local fixtures, not live-provider proof. No deployment, publishing, live schema migration or real host action occurred.

## Next blockers and sequencing

1. **Host connection and schema integration:** obtain the real host app install/return entry point and verify a principal/tenant-correlated receipt; integrate the unavailable onboarding/backend commits and their D1 organization-schema owner. Existing host inventory is not proof of this user's connection. Details remain in `automatic-workbench-entry.md` and `next-blockers-and-onboarding-safeguards.md`.
2. **First useful projection:** wire authenticated first-load initiation and polling to the current entry path, using authorized domain projections for usable records. Keep workspace access independent of full extraction. The legacy `creamy` slice flag means response coverage, not sync completion; do not use it to certify readiness. The automatic entry component currently opens the authorized workspace without performing this new host/data orchestration.
3. **Materialization and ownership:** correlate queued jobs with Pipeline completion/readback before showing full data readiness. KV read/put is eventually consistent and cannot serialize concurrent runs or provide exactly-once effects; production ownership still needs the existing durable authority path. Scheduler activation, queue/service bindings and deployment lanes require validation. Loader's other inherited named-environment binding gaps and the test Loader service-name mismatch remain release prerequisites.
4. **After the above:** connect Activation Manager and Integration Manager to these real observations, then replace example network-graph data with authorized persisted relationships and use verified real product logos. Their audits are retained; these surfaces were not scattered into this patch.
5. **Existing release gates:** execution authority/model admission, real host action plus independent readback, storage replication and tenant protection, scheduling/memory lifecycle, unapplied migration 107, missing deployment/test resources and end-to-end domain verification remain open as previously recorded.

Revert this continuation to restore the previous producer behavior; it contains no database migration. The previous automatic onboarding commit remains separately reviewable.
