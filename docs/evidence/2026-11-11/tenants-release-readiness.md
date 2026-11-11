# Tenants release readiness — local evidence only

Prepared 11 November 2026. No CI dispatch, publication, database mutation, secret provisioning, or provider request was performed by this audit.

## Implemented release boundary

- Tenants is now a standalone explicit release target. `test` maps to `env.test`; `prod` maps to the existing `env.production`. It precedes Gateway in any selected batch. Target ordering never silently expands an explicit batch.
- Source and active-version checks require the reviewed account, production D1, Gateway-aligned Neon issuer, exact Tenants service binding, and required secret binding metadata. The active Tenants version must identify the complete source SHA in its message.
- The guarded executor runs Tenants types/tests/build and a Wrangler dry-run, then applies its reviewed additive schema only inside the protected publication section. The previous Worker version is retained and restored through the correct production environment on rollback.
- Eleven reviewed migration files are pinned by SHA-256. Fresh missing owner tables include the final reviewed shape. Existing consent and tenant tables receive only the exact reviewed missing columns. Existing columns, table constraints, indexes, and triggers are inspected before changes. Extra or changed owner objects require separate drift repair.
- No prerequisite/bootstrap tables, tenant rows, operator grants, keys, consent decisions, provider credentials, or customer content are inserted. Existing records survive repeated application. Code rollback retains additive schema and audit evidence.
- Independent schema and version receipts are attached to the batch receipt. Secret metadata presence does not prove matching secret values; `assertionValueMatchVerified:false` is explicit.

## Validation

- 143 release, source/prerequisite, GitHub, schema and version tests passed.
- SQLite proofs include read-only preflight, repeated application, existing data preservation, no automatic grants, lost apply acknowledgement, schema/trigger/prerequisite drift, failed independent readback, and protected execution denial.
- Extracted actual shell loops prove Tenants publication before Gateway and reverse rollback using `--env production`.
- Actual installed Wrangler 4.76.0 accepted the final `deploy --dry-run --env production --keep-vars --tag ... --message ...` command and built the Worker without configuration warnings. This was local build validation only.
- Registry bounded-reader repair: contracts 4 tests; Gateway 10 tests; Platform 17 tests; scoped lint clean.

Logs: `work/tenants-release-final.log`, `work/tenants-release-dryrun.log`, `work/registry-bounded-contracts.log`, `work/registry-bounded-gateway.log`, `work/registry-bounded-platform.log`.

## Required before publication

Read-only live metadata inspection found missing Tenants `NEON_AUTH_URL` and `CONTEXT_GATEWAY_ASSERTION_SECRET`, and missing Gateway `TENANTS_GATEWAY_ASSERTION_SECRET` and native `TENANT_RATE_LIMITER`. The metadata and actual schema plan are recorded in [production-owner-prerequisites.json](production-owner-prerequisites.json) and [production-owner-schema-preflight.json](production-owner-schema-preflight.json).

1. Provision the matching assertion secret pair through the approved secret workflow, keeping values out of logs/chat and preserving the separate secret names. The new preflight intentionally blocks until both names exist as secret bindings.
2. Complete candidate validation and the approved protected release gate. The source supplies the Tenants issuer and native Gateway limiter; neither is claimed live by local dry-run.
3. Run protected schema preflight against the actual D1 and retain the complete plan, including column changes. The saved read-only receipt is an object inventory and prerequisite-column assessment; it omits `missingColumns` and is not the executable migration plan. Any incompatible prerequisite/table/trigger is a separate reviewed migration; this helper refuses to rebuild it.
4. After publication, independently read exact Worker versions/bindings/schema, then perform an authenticated owner request to prove the secret pair and the current membership path. Anonymous health and secret-name presence do not prove that journey.
5. Explicitly enroll an authorized platform operator through the retained owner. Production lacks `platform_operators`; its migration creates no grants. Tenant owner/admin membership alone remains insufficient for Control/Registry access. Do not invent or automatically seed an operator grant.
6. Provider mutation/live HubSpot acceptance remains separate; all business proofs remain fixtures.

## Other source audit results

- API keys: exact machine read lanes, hash-only durable storage, issuer membership/original role checks, and audit-backed revocation reviewed. UI uncertain-status, stalled-read and lost-revoke acknowledgement findings were repaired by the key owner and regression-tested. No further owner authorization blocker identified.
- Estate pages: current layout gates using `requirePlatformOwner` and prominently labels the data as a planning reference. Static traffic/readiness counts remain illustrative, not live proof. Five retained components’ stale `/workspace/home` links now open `/overview` with the label Platform Console; the reference banner and operator gate are unchanged. Scoped lint passed.
- G27: unreferenced projection mock, retained in-process provider credentials/legacy Twin runtime, and Auth activity fixtures were identified. The companion cleanup retires their active routes and Auth fixture pages; unused historical helpers remain. This release proof alone does not establish closure of those independent product paths.

## Missing connector baseline follow-up

Read-only production schema inspection found no `connectors` table. Exact migration `0006_connectors.sql` is now hash-pinned in the allowed sources. It contains only an empty CREATE TABLE plus indexes; no data, consent, credential, status or provider writes occur. Missing connectors is now an additive plan; an existing table must match the full reviewed table and index definitions. A SQLite fixture beginning without the table proves read-only preflight, empty creation, lost-ack recovery without repeated writes, unchanged tenant data, and no operator enrollment. Base tenant/membership/workspace prerequisites and all secret/identity gates remain fail-closed. No hosted mutation was performed.
