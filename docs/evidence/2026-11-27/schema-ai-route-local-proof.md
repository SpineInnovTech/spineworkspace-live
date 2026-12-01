# Onboarding schema route, end to end in the dev profile (2026-11-27)

This proves `Gateway /api/v1/onboarding/schema → SCHEMA_AI → Schema AI → D1 schema_versions` on the local dev mesh.
Nothing remote was called. No database, Worker, secret or deploy was changed.

## Setup

```bash
scripts/bootstrap/local-dev-mesh.sh migrate     # fresh state; includes Schema AI migrations 0003 and 0004
scripts/bootstrap/local-dev-mesh.sh up gateway tenants schema-ai
```

The Gateway log shows the binding attached:

```
env.SCHEMA_AI (spineworkspace-schema-ai)   Worker   local [connected]
```

**Identity, for this proof only.** Product sessions resolve through Neon Auth. The local Gateway points at the dev
Neon Auth project, which this session could not reach, so a real dev session was not available.

To exercise the schema route itself, the Gateway was restarted with the identity providers blanked:

```bash
wrangler dev … --var NEON_AUTH_URL: --var DESCOPE_PROJECT_ID:
```

It then verified the internal login token instead:

```
POST /api/v1/auth/login   test+c0@spineworkspace.com
```

That user is the seeded Customer Zero member. Neither the Gateway's checked-in configuration nor its identity code
was changed.

## Route

The schema applied was `{ entityTypes: [account, contact, deal], domains: [sales, customer-success], capabilities:
[crm-contacts-read] }`.

| Request | Status | Result |
| --- | --- | --- |
| `GET`, before any apply | 404 | `schema_not_applied` |
| `POST` the schema | 201 | version 1, workspace `ws-tenant-iw-customer-zero`, hash `32502807c0f0…` |
| `GET` | 200 | version 1, the same hash and entity types |
| `POST` the same schema again | 200 | `idempotent: true`, version 1 |
| `POST` with `ticket` added | 201 | version 2, hash `7f0521b99358…` |
| `POST` with invalid keys | 422 | `schema_invalid`, with each issue listed |
| `GET`, no token | 401 | the Gateway refuses before routing |

## Defects found and fixed in the dev mesh on the way

Each of these stopped the local dev profile from signing in on a fresh state.

- **Failures were reported as `ok`.** Under `pipefail`, the `apply` pipe into `grep -q "✘"` took Wrangler's exit
  status, so a failed migration still printed `ok`. Each file's result is now reported honestly.
  - On a fresh state that shows five files that never applied: pipeline 0014, mcp-connector 0008, and tenants 0004,
    0008 and 0010. Each fails against the local unified schema shape.
  - They are listed here and not fixed.
- **Tenants 0011 did not apply.** It copies `avatar_url`, which the local `tenant_users` does not have. A local-only
  shim adds the column first, as the mesh already does for 080, and 0011 now applies.
- **The Customer Zero seed was skipped.** After 0011, `principal_id` is `NOT NULL`, and the seed's `INSERT OR IGNORE`
  dropped the row silently. The seed now sets `principal_id`.
- **The mesh provisioned no signing secret.** The local `.dev.vars` had no `OAUTH_HS256_SECRET`, so login could not
  sign a session token.
  - The mesh now provisions a local-only value.
  - It also provisions `SCHEMA_AI_INTERNAL_TOKEN`.

## Tests

| Suite | Result |
| --- | --- |
| `services/gateway/src/onboarding-schema.test.ts` (new) | 9 passed |
| `services/schema-ai` vitest | 9 passed |
| `node scripts/smoke/verify-gateway-bindings.mjs` | Before: 4 bindings missing across 3 environments. After: 2 missing |

The two still missing:
- `DEV_MCP` in test, part of the open decision on the shared operator tools;
- `SCHEMA_AI` in prod, pending the go-live order in `services/schema-ai/README.md`.
