# Durable workspace API keys

## Implemented source boundary

`services/tenants/src/api-keys.ts` owns the retained lifecycle through migration `0022_api_keys.sql`. The old process-local Console verifier stays retired. A key never becomes a product session, host credential, operator grant, or another key-management credential.

Current organization owners and administrators can issue, list, independently read and revoke keys in their verified workspace. Gateway authenticates the product session and signs a method/path/body-bound owner assertion using the existing Tenants assertion binding. Tenants rechecks active organization/workspace membership at each read and write boundary. Caller actor/role headers do not grant authority.

Each issued key has 256 random bits, a one-way SHA-256 hash at rest, a mandatory 1–90 day expiry, and an immutable selected permission set. Only the initial successful issue response carries plaintext. Idempotent/concurrent retries return retained metadata without recovering the secret; a lost initial response requires revocation and new issuance if the caller did not save it. Issuance and revocation commit with their audit records in one transaction. Each successful machine read also has an owner audit and current-authority recheck before response.

The current machine lane is deliberately bounded to:

| Permission        | Public endpoint                     | Retained owner read                                                              |
| ----------------- | ----------------------------------- | -------------------------------------------------------------------------------- |
| `workspace:read`  | `GET /api/v1/key-access/workspace`  | Workspace ID, name, type and creation time                                       |
| `activation:read` | `GET /api/v1/key-access/activation` | Latest retained activation version, content hash and timestamp, or explicit null |

These reads require the exact tenant/workspace selectors, key hash, unexpired/unrevoked record and issuer's current active membership with the original owner/admin role. They expose no raw settings, personal context, provider credentials or business content. Activation metadata does not prove provider execution or independently verified business effects. The machine lane denies every other private API, including sign-in, actor/session creation, key management and write operations. Native ingress rate limiting fails closed when unavailable.

The Console `/developers/keys` and legacy `/platform/api-keys` use that owner via the BFF. The panel reads the issued/revoked record separately before confirming success, retains no plaintext in browser storage, discards the display on scope change or dismissal, and hides actionable inventory if refreshed evidence is unavailable. Keys are for server-side applications; independent browser frontends continue using the existing user-session contract.

## Local evidence

- Existing key containment baseline: 10 tests passed before implementation.
- Real SQLite owner: 20 tests, including transaction/audit rollback, concurrent issuance, lost response, database close/reopen, role/membership/tenant/expiry changes, cross-scope denial and revocation during a read.
- Mounted Gateway: 3 tests with real fixture Ed25519 verification → current membership → owner issue → key read → owner revoke → denied key use; management and machine scope boundaries and unavailable/exhausted rate limiter covered.
- Console/BFF: 26 tests, including rejected key-bearer escalation, same-origin/selected-workspace checks, strict response parsing, false revocation acknowledgement, bounded requests, stale-review disposal, lost DELETE response recovery and one-time-display readback.
- Actual browser: five groups, zero page errors. See `durable-api-keys-browser.json`; runner `scripts/verification/api-keys/run.mjs`. Identity transport is synthetic; key adapters, owner SQL and Console are actual source.
- Changed source lint passed. Whole-workspace validation and final package build status are recorded by the consolidated release owner.

## Deployment boundary

No live migration, secret, account, provider, paid CI or deployment was changed by this tranche. Production requires the reviewed migration in the existing Tenants D1, the existing private Tenants binding/assertion key and native Gateway rate limiter, followed by protected publication and authenticated acceptance. Public API registry and shared route mounts are maintained by the consolidated release owner. The legacy `packages/auth` broad scope metadata and admin surface declarations are not an alternate executable key authority.
