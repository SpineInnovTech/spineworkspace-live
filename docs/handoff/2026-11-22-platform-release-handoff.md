# Handoff: Platform release window, managed connectors, pentest

Date: 2026-11-22. From: Claude Code cloud session `claude/friendly-heisenberg-gnjg1p`
(<https://claude.ai/code/session_013p7pf4zbw1BkutkxVC1vir>). Continue from here; do not redo
settled work. No secrets are in this file.

## Live and verified (2026-11-21/22)

- **Platform Spine app** (Lovable, <https://platform.spineinnovtech.com>, repo
  `platform-spine-4b48d588`, last commit `0a27ede2`): console sign-in, Control Board, Integration
  Manager (all five sections), Connector Marketplace (live catalog), host connectors (6/6 Connected,
  including Perplexity and Google Maps via real calls), managed connector status checks, `/app`
  workbench sign-up (real inbox) -> onboarding -> tasks/notes -> sign-out.
- **Gateway** `6a8d6887` (redirect fix), **Tenants** `98c3439d`, **Intelligence** `81e89c90`,
  **Govern/Signals/Hermes** (redirect fix), all from `main`. Records: `docs/evidence/2026-11-21/`,
  `docs/evidence/2026-11-22/`.
- **SERVICE_SECRET** on 15 Workers (all but Connector; founder decision). Intelligence console 200.
- **Postgres** applied: pg-113, pg-111-intelligence-runs, pg-112. Restore branches in Neon project
  `long-lake-80169625`: `br-wandering-butterfly-aws6yg7c`, `br-twilight-tooth-awqbnmuv`.

## Decisions (founder)

- Customer tool connections use **Lovable managed connectors**, not the Nango-based Connector
  service. Connector stays unreleased and without SERVICE_SECRET (governed dispatch closed).
- **Promotion Law**: only Pipeline writes canonical Spine data. Built on `main` as Phases A and B of
  `docs/plans/2026-11-22-workbench-execution-promotion-law.md` (`a9019136`, `56f7f189`).

## Status 2026-11-22 13:45 UTC (nothing released or migrated since the entries above)

- Three release sessions in `spineworkspace-live` stopped before any change: that environment has
  no environment variables (`CLOUDFLARE_API_TOKEN`, `PRODUCTION_SCHEMA_DATABASE_URL` absent).
- In the Default environment the `api.cloudflare.com` network secret now makes Cloudflare answer
  `6003/6111 Invalid format for Authorization header` on every call (it worked on 2026-11-21/22
  morning). Re-saving it through the secure form did not change that. The value must be the bare
  token (no `Bearer`, no variable name, no quotes or whitespace).
- Checked read-only meanwhile: production Neon answers over HTTPS; Hyperdrive
  `41b0649f…` origin is `ep-polished-meadow-awdoz02w-pooler` / `neondb` (via the Cloudflare
  connector); pg-100, pg-110, pg-111-fortress match their pinned hashes. pg-110 only refuses
  UPDATEs of rows whose `write_revision > 0`, so applying it before the Workbench republish does
  not break the current Workbench.
- GitHub Actions: every run since at least 2026-11-22 morning ends in `startup_failure` (all
  workflows, including Dependabot), so `release-production.yml` is not a fallback route.
- Lovable: the request to connect the managed connectors was refused a third time ("workspace is
  out of credits"). Live check `testadmin/integrations.cjs`: all passed; host connectors 6/6
  Connected, managed connectors 6/6 Not connected.

## Open: release window (needs a session that can upload Worker assets)

Blocked in sessions whose proxy rewrites the `api.cloudflare.com` Authorization header (asset-upload
JWTs fail). Use the `spineworkspace-live` cloud environment with `CLOUDFLARE_API_TOKEN` set (account
`3b815e3c…`; Workers Scripts edit, Workers Routes/Custom Domains edit on spineworkspace.com, D1 edit,
Hyperdrive read). The founder adds it in Settings -> Environments.

Order (each step: Gateway `/health`, `STRICT=1 scripts/verify-deployment.sh`, web and platform smoke,
signed-in checks; roll back the step's Workers on failure):

1. Read-only owner-schema preflight for `pipeline` (`scripts/release/production-owner-schema.mjs`;
   cloud sessions cannot reach TCP 5432: run Postgres reads over Neon's HTTPS SQL endpoint, as in
   `docs/evidence/2026-11-21/gateway-release.md`). Expected missing: pg-100, pg-110,
   pg-111-fortress-episodes. Checked safe 2026-11-22 (small tables, `continuity_episodes` empty).
2. Neon restore branch from production branch `br-empty-dream-aw2o2h90`; apply the three with
   readback (one transaction each, `lock_timeout 5s`, planner-parsed statements, pinned hashes).
3. Release **pipeline**, then **context-fetch**, from `main` (`pnpm run release:check` / dry run /
   `release:deploy --confirm-production`). Pipeline's `/internal/console/context-graph`,
   `/continuity`, `/pipelines` then serve the Gateway consoles (they answer 503 today).
4. Republish the **Workbench** (`apps/web`) immediately after Pipeline: it no longer writes
   canonical tables and completes work through Pipeline (`/v1/spine/work/verify`).
5. Publish the **Platform** console (`apps/platform`, platform.spineworkspace.com) and **Marketing**.
   The platform smoke on `main` (since `ac831f32`) expects the new Console sign-in; it passes once
   this frontend is published.
6. Verify one governed execution in the test organization: plan -> approval -> Hermes ->
   promotion -> Pipeline completes the work. Connector dispatch is closed by decision, so this
   covers plan, approval and the refusal path unless the founder opens it for the test org.

The redirect fix (`redirect: "manual"`, on `main` since `a088b29c`) reaches Pipeline with step 3 and
apps/web, apps/platform and apps/marketing with steps 4-5. Connector stays unreleased by decision.

## Open: founder membership recovery (approved 2026-11-22, waits for the Workbench publish)

Founder decisions: the founder's One Auth sign-in joins **both** Spine InnovTech
(`43afe84d-f7c0-4aa6-bb21-83d3a801a70d`, owner) and Customer Zero Inc (`iw-customer-zero`,
owner); the free personal tenant (`tenant-614b0b60…`) stays and One Access shows a chooser.
**D1** (`spineworkspace-spine-cache`, `782ba037…`) is the tenancy authority; the production
database's `platform.tenant_users` gets a read-only comparison later and row-by-row decisions.

Why a recovery: both tenants' owners are Descope-era sign-ins (`U3KpRkex…`, `U3KiWW2a…`) that
cannot sign in through One Auth, and Tenants has no operator command for memberships (the control
console only renames tenants, reviews releases and records incidents). Members join only through
an owner/admin invitation and a verified-email accept.

**Superseded (founder review, 2026-11-22):** no direct D1 inserts. An audit row that describes
an approval is not authority. The recovery needs its own narrowly scoped operation:

- an independently authenticated recovery operator (today `platform_operators` is empty, so no
  operator exists; the authority model is a founder decision);
- explicit approval of the exact tenant ids, principal id, role and action;
- a one-time operation id with idempotency;
- recorded evidence that the legacy owner credentials are unreachable;
- invited membership and audit written atomically, with an independent readback;
- no change to, or deletion of, the Descope-era membership rows;
- activation only through the separate verified-email accept.

No founder identity or email becomes a permanent privileged exception.

Done on the session branch: ordinary invitations now write `invitation.created` atomically with
the invited membership and read both back (`services/tenants/src/index.ts`; tests in
`tenant-users-invitations.test.ts`). It needs a Tenants release to take effect.

Built on the session branch (founder decision: offline-signed approval): Tenants
`POST /v1/recovery/memberships`, Gateway `POST /api/v1/recovery/memberships`, Workbench
`/invitations/recovery`, and the offline tool `scripts/recovery/membership-recovery.mjs`. Off
unless `MEMBERSHIP_RECOVERY_PUBLIC_KEY` is set on Tenants. Runbook:
`docs/operations/membership-recovery.md`. Needs Tenants, Gateway and Workbench releases.

Release route (founder decision): **CircleCI**, from `main`, context `spine-production`
(`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `PRODUCTION_SCHEMA_DATABASE_URL`):

1. Schema: trigger a pipeline on `main` with `schema_prerequisites=true`,
   `schema_targets=pipeline`. It runs the read-only preflight, waits for approval
   (`approve-schema-prerequisites`), then applies with readback. Take a Neon restore branch from
   `br-empty-dream-aw2o2h90` before approving.
2. Services: trigger on `main` with `release_mode=release`, `dry_run=false`,
   `confirm_production=true`, `release_services=pipeline,context-fetch,tenants,gateway,web,marketing,platform`,
   `release_candidate_evidence=<commit and test evidence>`. It validates, waits for approval
   (`approve-production`), then publishes with smoke checks and automatic rollback.

Order (founder's sequence): Cloudflare credentials -> pinned schemas -> Workbench publish
(accept page; 404 on the 2026-11-10 build, added in `03f29aa1`) -> recovery invitations ->
verified accept and explicit tenant selection (`GET /v1/memberships`) -> Lovable MCP
consolidation and the Account Success filter -> Customer Zero proof (read, governed approval,
Hermes execution or explicit refusal, reconciliation, cross-tenant denial).

Note: Spine InnovTech's Descope-era owner row has the same email. The invitation route's own
email check would refuse a second row, but the schema allows it (unique is
`tenant_id, principal_id` only) and the accept flow matches by token. The old row stays; retiring
it is a separate decision.

Next after that: `docs/plans/2026-11-22-lovable-console-mcp-on-one-auth.md` (plan, not approved
for code yet).

## Open: Lovable (Platform Spine app)

- **Managed connectors** (Slack, Gmail, Google Calendar, Google Drive, Notion, Linear): the founder
  linked them in the workspace, but the app still reports `not_linked` (no `<CONNECTOR>_API_KEY` in
  the published app's environment). They must be connected to this project so Lovable injects the
  keys, then the app republished. Status code: `src/lib/host-connectors/gateway.server.ts`
  (`managedConnectorStatuses`); page `src/routes/platform.integrations.tsx`.
  Checked 2026-11-22 after the founder linked them: still `not_linked`, also after a republish.
  A request asking the Lovable agent to connect them to the project (no code changes) was refused:
  "Your workspace is out of credits". Send it again once credits are available: connect Slack,
  Gmail, Google Calendar, Google Drive, Notion and Linear to this project and report each key's
  environment variable name (expected `<CONNECTOR>_API_KEY`).
- **Aikido pentest**: connect Aikido (workspace owner, OAuth), run Quick and Deep scans, then
  Security view -> "Agentic penetration test by Aikido". Scope: platform.spineinnovtech.com and
  platform-spine.lovable.app only; keep gateway.spineworkspace.com and Neon Auth out. Test logins
  are held privately by the founder (never commit them).
- Locked boundary: legacy `/app` code stays untouched; Figma Make work lives under `/platform/*`.

## Test data to clean up later

One Auth user `console-e2e-admin@example.com` (D1 tenant `console-e2e-test`, workspace
`console-e2e-test-ws`, tenant_users `console-e2e-test-owner`); Lovable Cloud users
`app-e2e-tester@example.com` and one `spine-e2e-…@euploading.com`; the two Neon restore branches;
the Neon API key on the founder's Default cloud environment.
