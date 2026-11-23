# Integration chain readiness and the GitHub organization slice

Date: 2026-11-12 · Trace: SPINE-ECO, SPINE-SEC, SPINE-EXEC, SPINE-VERIFY · Candidate: `dev` @ `00074375` plus this change
Redaction: names, counts, IDs and statuses only. No credential values, tokens, connection strings or row data.
Decision: [ADR-2026-11-12-01](../../canonical/adr/ADR-2026-11-12-01-vercel-connect-organization-installations.md).

## 1. Production, read-only

| Fact | Observation |
| --- | --- |
| Connections (`spine-cache` `tenant_connections`) | 1 row: Gmail, `healthy` but `authorization_status = pending`, last updated 15 Oct |
| Managed connection intents | 1 Notion intent (production), its flow created 3 Nov and never consumed |
| Canonical data (`public.spine_entities`) | 26 versions, 1 tenant, newest 11 Oct (certification seed); nothing from a live provider since |
| Sync tables | `connectors` and `sync_checkpoints` absent from `spine-cache`. The Loader's Nango callback writes `connectors` after registering, so it would return 503 |
| Loader | Bound to Connector, KV, D1 and `pipeline-process`. It has **no** `NANGO_SECRET_KEY` or `NANGO_WEBHOOK_SECRET`, so every Nango callback and bound sync fails closed (recorded as intended on 9 Nov) |
| Legacy tenant-shared Nango OAuth | Refused in production (`personal_connection_required`) since 9 Nov |
| Queues | `pipeline-process` is consumed by Pipeline with eight producers. `knowledge-ingest` is consumed by Knowledge |
| Connect UI | The credential-forwarding repair (catalog 401 / "Tool catalog unavailable") is on `dev` but unpublished; the Gateway active version predates it |

## 2. Vercel Connect inventory (team `spineinnovtech`)

There are 16 connectors, all attached to project `spineworkspace-live`.
`notion/spineworkspace-users-prod` is attached to production only; the rest to all environments.

| Connector | Type | Subjects | Notes |
| --- | --- | --- | --- |
| `github/spineworkspace-live` | managed GitHub App | user, app | An installation exists. Supports installation, triggers and secure egress; no revocation through Vercel |
| `linear/spineworkspace-live`, `linear/spine-support-desk` | managed | user, app | Revocation supported |
| `notion/*` (3), `coda`, `apollo`, `cloudflare`, `supabase` | OAuth / MCP | user | |
| `openai`, `anthropic`, `gemini`, `perplexity`, `grok`, `openrouter` | API key | user | Model providers, not business sources |

Tokens are minted only inside a deployment of the attached project (Vercel OIDC).
`experimental_startInstallation`, which lets a customer organization install the app, is feature-gated by Vercel.

GitHub connector details (management API, read-only; secrets are reported only as encrypted):

- **Branding:** customers install a GitHub App named `spineworkspace-live` (app 5575858). It is owned by the
  **SpineInnovTech GitHub organization**, not by Vercel. The name is not customer-facing and can be changed in the
  organization's app settings (confirm with Vercel before renaming).
- **Ejection:** managed ejection is unsupported, but because our organization owns the app, installations would
  survive leaving Vercel; only a new private key would be needed. Per-user OAuth grants may still need re-consent.
- **Triggers:** `pull_request` triggers are enabled with destination `/triggers/github` on the project. Nothing serves
  that path, so deliveries fall through to the catch-all route. Repointing them to the `connect` service is follow-up work.

## 3. Vault change (approved 2026-11-12)

`iw-providers` / `prod` / `/` now has `CONTEXT_GATEWAY_ASSERTION_SECRET` v1 and
`TENANTS_GATEWAY_ASSERTION_SECRET` v1. Both are shared secrets with equal values
(compared by hash), 64-character hex. Both names were absent first (404).
The prod secret count went from 114 to 116, and there are 0 secret syncs.
They are not bound to any Worker, and no other secret was touched. Binding remains a separate approved step.

## 4. What this change builds

| Part | Responsibility |
| --- | --- |
| `sql-migrations/d1/041_organization_installations.sql` | Bindings (one installation to one workspace, versioned, leased) and resumable cursors per entity type. Pinned in the owner-schema manifest, so Gateway releases verify it |
| `services/gateway/src/organization-installations.ts` | Admin routes at `/api/v1/organization-installations`: list, bind, disable, enable, sync; owner/admin only. Service routes at `/internal/connect/jobs/*`: claim, intake, complete. Deterministic `connector_sync` envelopes to `pipeline-process` |
| `services/gateway/src/vercel-oidc.ts` | Vercel OIDC workload identity. Requires RS256 with a named key, and an exact issuer, audience, subject, project and team. JWKS is cached and refetched once on rotation. Fails closed |
| `services/gateway/wrangler.toml` | `PIPELINE_QUEUE` producer (prod and test). Vercel identity values and the GitHub connector and installation identifiers. `CONNECT_OPERATOR_TENANT_ID` is deliberately unset, so binding stays closed until confirmed |
| `packages/connectors` `github-installation` | Installation-scoped GitHub extraction (`/installation/repositories`, then issues and PRs per repository). One page per call, opaque resumable cursor. 401, rate-limit and unavailable responses are classified |
| `apps/vercel-connect` | Isolated Vercel service. A scheduled run (`/_connect/run`, `CRON_SECRET`, every 15 minutes) mints installation tokens, extracts and delivers. It yields on budget or rate limit, re-mints once on 401, refuses a token issued for another installation, and abandons on any authority change |
| `vercel.json` | `connect` service, its `/_connect/*` rewrite (first) and one schedule |

## 5. Proof (local)

- Gateway: OIDC verifier 8/8; bindings, leases and intake 8/8; end-to-end contract 2/2. The contract
  runs the real runner and extractor against the real Gateway surface and migration, with fake
  GitHub, Connect and queue. The full Gateway suite passes 1,655 tests (5 skipped, 11 todo);
  typecheck is clean.
- Pipeline: the Gateway-built envelope for a repository, an issue and a pull request passes all
  eight stages to canonical acceptance, with the exact scoped admission identity and one delivery
  receipt. An identical redelivery replays the same event; changed content creates a new one (4/4).
  The full Pipeline suite passes 399 tests (242 optional fixture-gated skips); typecheck is clean.
- Connectors: extractor 6/6; full suite 85/85. `connect` app: 11/11; typecheck is clean.
- Release, CircleCI, Vercel config and evidence contracts: 517/517 plus 117/117. Owner-schema
  manifest 17/17, with 041 classified as two tables and an index and no data statements.
  Architecture boundaries and deployment policy pass.
- The canonical writer is a mocked receipt in the Pipeline contract. The real migration 113
  function was proven separately on local PostgreSQL and on a Neon copy of production
  ([owner-schema tooling](../2026-11-11/owner-schema-tooling.md)).

## 6. Integrations readiness track

| Test | Maps to | Status |
| --- | --- | --- |
| IN-01 An owner/admin binds the organization's GitHub installation; members, customer tenants and other workspaces are refused | PL-06 | Proven locally |
| IN-02 Records reach canonical acceptance with workspace and installation provenance | PL-04 | Proven locally (mocked canonical receipt) |
| IN-03 Unchanged content replays; changed content versions; a lost acknowledgement re-reads safely | PL-11 | Proven locally |
| IN-04 Disable stops new work; old leases and versions are refused | PL-09 | Proven locally. Provider-side revocation = uninstall the GitHub App |
| IN-05 Wrong service identity (environment, audience, project, team, key) is refused | PL-03 | Proven locally |
| IN-06 GitHub records resolve to the right Account | PL-05 | Not applicable for an engineering source; CRM sources must prove this |
| IN-07 The same journey live, on the founder's organization | PL-04 / PL-08 | Not started; needs the release order below |

## 7. Release order to make GitHub work in production

| Step | Action | Actor |
| --- | --- | --- |
| 1 | Confirm the operator tenant (Customer Zero) and set `CONNECT_OPERATOR_TENANT_ID` | Founder |
| 2 | Release authority: human-only approver group, read/write context split | Founder (CircleCI) |
| 3 | Add `PRODUCTION_SCHEMA_DATABASE_URL`; run `schema-prerequisites`, which includes Gateway 041 and Pipeline 0016–0019 and PostgreSQL 110–113 | Founder approves; CircleCI applies |
| 4 | Bind the assertion pair to Gateway and Tenants | Founder approves |
| 5 | Publish Tenants, Pipeline, then Gateway (Connect repair, new routes, queue producer) and Platform | Protected release |
| 6 | Vercel project: set `CRON_SECRET` (32+ characters) and `CONNECT_SERVICE_AUDIENCE`, then deploy reviewed `main` to the Vercel production environment | Founder approves |
| 7 | An owner/admin calls bind; the next scheduled run sweeps; read back canonical receipts (IN-07) | Founder |

## Boundary

No production schema, Worker, Vercel setting or deployment was changed. The only production write
was the approved vault-only pair. Personal (per-user) data lanes other than HubSpot, the
customer-organization installation flow, a Console panel for organization installations, Connect
triggers and Nango retirement are not part of this change.
