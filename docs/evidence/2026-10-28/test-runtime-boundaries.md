# TEST resources and runtime boundary repairs

Date: 2026-10-28. Status: **Proven locally** for the repairs; **Demonstrated** for the named TEST resource creation and Signals schema. **Production remains blocked.**

## Concrete changes

- Connector no longer depends on obsolete `integratewise-store-staging` in TEST. Without Store, file routes return `503 STORE_UNAVAILABLE`; health retains HTTP 200 liveness but reports degraded capability availability. Bound Loader/MCP routes remain usable. Knowledge's upload compatibility route likewise rejects unavailable storage instead of returning a fabricated file ID. No replacement storage implementation is claimed.
- Hermes admits a stream only after its private service assertion, scoped execution pointer and persisted Govern plan agree on tenant, workspace and actor. The existing `/execute` result supplies the pointer; the cache alone grants no access. Subscriber, broadcaster, DO and resume-cache keys include encoded tenant/workspace/execution scope. The actual DO tests also exposed and fixed SSE setup waiting on an unread response. Legacy unscoped state is never used as a fallback.
- Hermes workflow management and orchestration routes return unavailable while owned workflow definitions and activation authority are absent. Tenantless KV flags no longer represent successful deployment or activation. The existing governed `/execute` path remains available.
- Knowledge routes memory jobs separately from document ingestion. Its legacy processor lacks source authority, reliable persistence, immediate handling and idempotency; it remains unavailable. Jobs explicitly retry without acknowledgment or model/data effects. Both memory and ingestion queue families declare three retries and separate lane-specific dead-letter destinations. This includes known memory payloads misrouted onto ingestion. No replay consumer is enabled.
- Knowledge typechecking and the full Knowledge suite become hard runtime gates. Command-failure tests verify the new type and test failures stop the gate.

## Resource and schema evidence

[Creation ledger](test-resource-creation-ledger.json) records eight newly created TEST resources by exact account, ID, purpose, creation run and preflight inventory digest. Existing databases, namespaces, queues and production resources were preserved.

The original six-resource plan created Signals D1, dedicated Hermes execution metadata and Knowledge scheduler-state KV, and Continuity triage, memory consolidation and Signals dead-letter queues. Review then required two additional TEST terminal queues, one for memory consolidation and one for ingestion, so exhausted retries have dedicated destinations. Production terminal destinations are still predeployment prerequisites.

Source TEST bindings use the returned IDs. Workflow's unused `CONNECTION_META` binding is removed. Hermes does not share Pipeline's existing cache: Pipeline's legacy memory deletion path can delete arbitrary cache keys under service authority, so expanding that coupling was rejected.

The first D1 creation succeeded, but its immediate list count was inconsistent. Provisioning stopped, reconciled the exact returned UUID against a complete later list, then continued without recreating it. Every created resource had a unique name/ID readback. The five new queues were read again on 2026-10-28: zero producers and zero consumers, with the default retention of 345,600 seconds (four days). This is finite retention, not an indefinite archive or proof of live dead-letter delivery.

Signals database `1037028d-2b63-46c2-a13b-ce01c0eb1865` was inspected through `sqlite_master` before migration and contained only Cloudflare's internal table. The pinned Wrangler 4.76.0 applied exactly `0001_init_signals.sql` and `0002_signal_delivery_receipts.sql` through its migration ledger. Independent API reads confirmed both ledger entries, all five expected business tables empty, the nullable delivery payload column and the composite receipt primary key/index. All verification queries reported `changed_db=false` and `rows_written=0`. Only this newly created database was migrated; migration 107 and existing databases were untouched.

The first CLI list failed because its restricted child environment omitted the environment's trusted CA settings. Restoring those settings allowed the same pinned command and existing vault credential to work; TLS verification remained enabled. The Cloudflare token stayed in memory and the child environment, with output redaction. No credential was rotated or copied to CI.

Detailed sanitized receipts and logs remain under `/workspace/artifacts/production-readiness/`, including `test-resource-creation*-2026-10-28.json`, `test-terminal-queue-creation-2026-10-28.json`, `test-queues-inactive-verification-2026-10-28.json`, `signals-test-migrations-apply.log`, and `signals-test-schema-verification-2026-10-28.json`.

## Local verification and limits

The integrated candidate passes 71 Hermes tests, 47 Connector tests and 34 Knowledge tests plus affected types. The tests exercise actual handlers and stream DO behavior with local storage/service fixtures. Negative regressions failed against the original source. They establish isolation, explicit failures and acknowledgment ordering; they do not establish a provider outcome or functional memory synthesis.

The final runtime gate passes 226 tests and eight service typechecks, including the Gateway issuance review repair inherited from PR 686 and the 34 Knowledge tests. Its log is `test-boundary-runtime-final.log`; individual service results are in `test-boundary-hermes.log`, `test-boundary-connector.log` and `test-boundary-knowledge-final.log`.

Explicit Hermes production and Connector/Knowledge/Signals TEST Worker dry-runs passed. Configuration Fabric validation/compilation/equivalence and 20 fabric tests passed, as did architecture, deployment policy and governed binding checks. Only generated code-revision provenance changed during compilation; that generated edit was excluded. Nine runtime/Web gate failure-propagation tests passed. No browser was rerun for these backend-only changes.

The final read-only vault-backed preflight reports no missing configured resources among three D1 IDs, ten KV IDs and fourteen queue names, and no non-TEST service reference (`test-preflight-final-2026-10-28.json`). Its checked set still lacks 24 of 25 named Workers, including all 19 release targets. Named assertion keys are present, but deployed paired values and customer acceptance are not proven. This is preparation for a real TEST deployment, not a deployed fleet.

## Remaining release gates and next implementation

1. Bootstrap and deploy the real TEST dependency graph using the protected lane, reconcile external Worker dependencies, and verify paired assertions and remaining R2/Hyperdrive/Vectorize isolation. Do not use placeholder Workers as acceptance evidence.
2. Finish verified host/model admission, the registered ChatGPT action consumer and independent readback. ChatGPT is selected; the authorized live workspace remains unidentified. All 13 canonical domains stay eligible for the user's acceptance choice.
3. Implement real file persistence, ingestion status and byte/tenant-scoped readback. The Store compatibility routes and consumer paths remain mismatched; an unavailable response does not complete storage.
4. Repair Knowledge's producer path before consolidation: two triage approval routes diverge, one accepts raw identity headers, conditional ownership/revision checks and a durable outbox are absent, and the Gateway-reached route mishandles D1 `RETURNING`/Date values. Local probes reproduced stale approval overwrite, approval persisted despite enqueue failure, write-then-404 and rejected Date binding. These are unresolved defects, not passing desired-behavior tests.
5. Complete authorized, idempotent consolidation and governed retention/deletion; reconcile inferred output versus organizational approval, source privacy and the admitted model response contract. Add monitored operator replay before messages can reach retention expiry. Both production terminal queues still need reviewed provisioning before production deployment.
6. Complete Hermes prefix routing, durable execution ownership lookup, event producer wiring and long-lived revocation before exposing the stream. Owned workflow activation, schedules and pending-action resume remain separate work.
7. Close residual dependency findings and prove fresh-user signup → useful context → proposal/approval → real action/readback → canonical refresh → return/resume, with the required visual/accessibility evidence.

## Rollback

Use compatible immutable Worker versions through the protected release lane. Preserve existing resources, the new Signals schema/ledger and the earlier unbound context assertion. Source rollback must not rebind services to nonexistent old IDs or reopen unsafe global workflow/stream state. Any cleanup of newly created resources requires exact creation ownership, current binding checks and verified emptiness; never delete resources merely by matching a name. No Worker, route, consumer, schedule or production traffic was changed by this provisioning step.
