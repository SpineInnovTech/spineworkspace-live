# Onboarding data and host inventory wiring — 2026-10-27

Code and local verification only. No Worker publication, migration 107, production change, live model invocation, or live-connected UAT occurred in this pass.

## User-visible behavior

Verified Workbench entry now starts eligible initial data loads automatically, including returning sessions. The workspace stays usable with one compact status line and a Connections link. Authorized projected records trigger a refresh; subsequent completion markers refresh again. Empty completion, failed admission, unavailable projections, and a slow load have distinct states and a retry control. Monitoring is bounded to 30 polls with request timeouts; it does not silently claim readiness when the budget expires.

The existing SaaS signup, solution-derived profile and organization setup remain the entry path. The hydrate BFF no longer treats an onboarding cookie as tenant authority or passes a tenant ID as an entity type. It forwards the verified session through Gateway, which resolves workspace authority and rejects browser-selected tenant/provider fields.

## Data wiring and limits

- Gateway reads authorized workspace connections. Host-owned references remain host-owned and report `awaiting_host_data`; they never launch the legacy OAuth Loader.
- The existing legacy Nango compatibility lane can run only an unambiguous, explicit `nango:provider:tenant` binding. No new broker login is introduced. Existing random-ID or ambiguous connections require a verified mapping repair; they are not guessed or deleted.
- Connector Sync's Durable Object serializes initial admission and durably records the run before queue delivery. Repeated entry reuses that run; failed delivery survives object restart. Initial admission arms the scheduler automatically. A reconnect changes the admission revision.
- The queue, continuation and scheduled full/delta run retain workspace and connection IDs. Execution rechecks current authorization. Bound Loader execution reads only that exact broker connection; it does not fall back to unrelated credentials. Service failures remain retryable; revocation is denied.
- Signed legacy webhooks register the stable connection in its single verified workspace. D1 receives null rather than an invalid undefined binding. Revocation updates execution authority. Removed competing unbound queue/inline triggers; workspace entry owns initial admission.
- Extraction completion is distinct from canonical materialization. The UI reads the authorized domain projection before displaying data readiness. No pipeline write was simulated as real business data.

## Model discovery wiring and limits

The host scanner now includes actual model observations, including model-only hosts, and retains exact opaque model IDs. Fresh captures get distinct report IDs; retrying a capture remains idempotent. No local host discovery or submission was run during this change.

Gateway attaches authenticated report provenance to per-host observations and exposes only observations joined to completed report receipts. Atomic JSON upsert preserves independent hosts, supports status-only withdrawal, and rejects older observations. GET does not reset freshness. Metadata cannot self-assign execution consent, verified attestation, or execution bindings. Existing credential-shaped metadata rejection is preserved.

Models remain discovered/pending consent. models.dev supplies metadata; AI SDK supplies execution transport once admitted. Explicit Cloudflare intelligence policy remains available from the preceding change. No fixed model or environment-key fallback was introduced.

## Verification

205 local tests passed:

- 86 backend tests across initial admission, scheduler/restart/revocation, bound Loader, signed webhook, host report/inventory and model derivation.
- 49 Gateway authority, current-user, domain-grant and CORS tests.
- 69 web tests across automatic onboarding, membership, hydrate, projection status, host discovery, Workbench gate and coordinator UI.
- 1 Node scanner test covering model-only hosts, exact IDs, aliases and host filtering.

The integration tests use real in-memory SQLite and actual route/worker/DO functions, with a simulated durable store, queue and provider response. They prove local routing and state transitions, not Cloudflare execution, broker access, canonical ingestion or formal UAT.

Loader, Connector Sync runtime, model gateway and web TypeScript checks pass. Spine schema package build passes. Gateway typecheck required building its existing spine-schema dependency and correcting two existing typing blockers (nullable profile and Node URL in the CORS test). All 31 architecture checks and diff whitespace checks pass. Touched-source lint has 87 existing errors versus 90 at the base, with no introduced violations; new files are clean. Repository-wide documentation debt is not declared resolved.

Reproduce from repository root with root Vitest for the affected backend files, `node --test scripts/lib/host-model-observations.test.mjs`, and the web package's Vitest for its affected files. Use package tsconfigs for Gateway, Loader, model gateway and web. Connector Sync has no package tsconfig: the runtime check extends Loader's tsconfig, includes only `services/connector-sync/src/index.ts`, and uses Loader's installed Workers types. An initial broader check including integration fixtures pulled unrelated Gateway/project files into a composite project; that configuration error is not a runtime check result.

## Remaining gaps in execution order

| Priority | Gap | Required proof |
| --- | --- | --- |
| 1 | Connect an authorized host consumer to the existing governed context-ingestion and action-handoff paths. Host connection reports alone cannot deliver data. | Real host-owned Account Success source → authorized ingestion → canonical Spine write → populated authorized Workbench projection. |
| 2 | Bind verified model membership, consent/delegation and revocation to actual S5 execution and AI SDK dispatch. Persisted discovery is now available; model execution admission/consumer is still missing. | An admitted host model executes and returns a real response; revoked/foreign routes are rejected. Explicit Cloudflare tasks remain policy-bound. |
| 3 | Complete and deploy the isolated test service bindings/consumers and canonical storage path. Prior test D1/KV/queue resources exist, but their existence is not a running journey. | Marketing/web/Gateway/Connector/Loader/Sync/Pipeline and canonical storage point to the same test environment; queue drains and data reaches the requested projection. |
| 4 | Run one new-user Account Success journey, then expand solution-domain checks. | Solution page → Descope Google signup → new organization or verified existing membership → automatic entry → host data → approved action → independent readback → logout/return with continuity. No fixtures for formal UAT. |
| 5 | Close remaining release and continuity prerequisites. | Migration 107 target and lane gates; Neon replay and tenant-reference protection; binding provenance; execution ownership; memory retention/deletion; existing documentation debt and Admin/Loader/Signals release evidence. |

Cross-department shared-view expansion remains later-stage scope. No need to wait for every department before proving the first complete Account Success journey.

## Release and rollback

Integrate through a feature PR into dev. CircleCI, test deployment and live journey evidence remain separate gates before promotion through staging to main. No CI bypass or production migration is part of this change.

Rollback through a normal revert in dev and the same release lanes. There is no schema migration here. Retain durable admission records and pending queue messages; deleting them can duplicate an initial load. Stop test admission/consumption before rolling back a deployed test lane. The additive model observation fields can remain stored. A rollback must not re-enable automatic OAuth execution for host-owned references.

Trace: SPINE-AUTH → SPINE-ECO → SPINE-PROJ → SPINE-TWIN → SPINE-EXEC → SPINE-OPS.
