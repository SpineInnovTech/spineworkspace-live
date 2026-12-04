# Gateway release: published marketplace and deploy markers (2026-11-26)

Founder-approved production release of `spineworkspace-gateway` from `main` at
`0fea2a5087c8faee1059347f5a2519613419e17d` (#869 and everything before it). Run from the consolidation session, because
CircleCI and GitHub Actions cannot run.

## 1. Schema prerequisite

Read-only inventory of every Gateway owner-schema entry in `scripts/release/production-owner-schema.mjs`:

| Entry | Target | Production state |
| --- | --- | --- |
| D1 037–043, 045, pipeline 0019 | `spineworkspace-spine-cache` | Present, including the columns 042 and 043 add |
| Govern 003 | `spineworkspace-canonical-spine` | Present |
| D1 044 `managed_connection_revocations` | `spineworkspace-spine-cache` | **Missing**, so applied (below) |
| PG 112 `spine.managed_connection_intents`, PG 113 `spine.managed_connection_revocations` | Neon `long-lake-80169625`, branch `br-empty-dream-aw2o2h90` | Missing; **not applied**. No service reads or writes them, and PG 113's design differs from the D1 table the code uses |
| PG 113 canonical intake receipts | same | `spine.canonical_intake_events` exists; not changed |

D1 044 was applied after its file matched the pinned SHA-256 `670f079d…fdb2fd`. It ran as three statements, each
`IF NOT EXISTS`: the table and two indexes; `changes = 0` each. Readback: table with columns
`id, intent_id, intent_version, tenant_id, workspace_id, owner_actor_id, state, report, started_at, expires_at,
completed_at, updated_at`; indexes `idx_managed_connection_revocations_owner` and `_state`; 0 rows.

## 2. Configuration parity

Before upload, the production version's 29 variables matched `services/gateway/wrangler.toml` `[env.prod]` exactly:
same names, same values. Every binding type matched as well. The 9 secrets carry over between versions.

## 3. Release

| Step | Result |
| --- | --- |
| Dry run | `wrangler deploy --dry-run --env prod`: 4,598 KiB (785 KiB gzip); bundle contains `spine-marketplace.v1` and the build marker |
| Upload with markers | `node scripts/release/deploy-marker.mjs -- pnpm --dir services/gateway exec wrangler versions upload -c wrangler.toml --env prod`, giving version `2ce44436-abef-42ea-b6bf-a80d8b71126b`; tag `0fea2a5087c8`; message `0fea2a50… local/local-1795670371490`; variables `BUILD_COMMIT`, `BUILD_BRANCH`, `BUILD_ID`, `BUILD_RUNNER` |
| Stage | Previous `d4ef46ca-bad3-43b0-bb67-db5ef288b188` at 100%, new at 0% |
| Override checks | Through `Cloudflare-Workers-Version-Overrides`, the new version matched the old status codes on `/health`, `/health/ready`, `/api/v1/platform`, `/api/v1/platform/endpoints`, the marketplace catalog view, `/api/v1/entry`, `/api/v1/auth/me`, `/api/v1/work`, `/api/v1/workbench/capability-plans`, `/api/v1/integrations`, `/api/v1/govern/approvals/x/outcome`, and the `auth.` metadata and root. OAuth metadata was identical; cross-origin headers for `platform.` and `app.` were identical |
| Promote | `2ce44436…` at 100%, 2026-11-26 05:21 UTC |

## 4. After release

- `/health` reports `build.commit = 0fea2a5087c8faee1059347f5a2519613419e17d`, `marked: true`.
- `/api/v1/connectors/catalog`: existing sections unchanged (51 shown, 129 in the catalog). `marketplace.counts`:
  191 apps (128 with a connection route), 9 AI hosts, 15 MCP servers, 5 accelerators, 6 MCP tools. None shows as
  connected.
- Protected routes still answer 401 without a session. The MCP door, `platform.` and `app.` respond as before.
- `/health/ready` was `degraded` before and after: `hub-controller-api` returns 404. This predates the release.

## Rollback

```bash
pnpm --dir services/gateway exec wrangler versions deploy d4ef46ca-bad3-43b0-bb67-db5ef288b188@100% -y -c wrangler.toml --env prod
```

The D1 044 table is additive and unused by the previous version, so it can stay after a rollback.
