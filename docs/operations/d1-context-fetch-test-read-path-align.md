# TEST lane D1: context-fetch read-path alignment (Seeded UAT, 2026-10-06)

**Scope:** TEST lane only — D1 `integratewise-spine-test` / `a57dcbee-1fe6-4e10-bad7-f2a1283ca2a1`
(bound by `gateway-test`, `context-fetch-test`, `spineworkspace-spine-test`). **Never run on prod.**

**Why:** context-fetch (`services/context-fetch`) reads the canonical tenant-linked-view
schema from its `migrations/0001_tenant_linked_views.sql`. The test D1 predates it and
has **no `d1_migrations` table**, so `wrangler d1 migrations apply` would try to replay
0001–0003 against conflicting legacy tables. Context Assembly for any non-CZ tenant
returned 500 (`no such column: tenant_slug`, then `formation_json`).

**Files (not in any `migrations_dir`, applied by hand, additive only):**

| File | What |
| --- | --- |
| `services/context-fetch/ops/test-d1/0001_read_path_align.sql` | `tenants.tenant_slug`; CREATE IF NOT EXISTS `external_identities`, `spine_relationships`, `memory_entries`, `source_links` (+ indexes). FKs to `tenants`/`workspaces`/`approvals` dropped (their keys differ on test D1); `entity_spine` FKs kept. |
| `services/context-fetch/ops/test-d1/0002_read_path_align_snapshots.sql` | ADD canonical columns to empty legacy `entity360_projection_snapshots` and `evidence_bound_ai_outputs`; CREATE `view_context_snapshots` (persist target). |

**Status:** both applied to live test D1 on 2026-10-06 (IST morning). Existing rows untouched
(`tenant_slug` is NULL for all pre-existing tenants incl. `iw-customer-zero`).

## Re-apply / verify

Statement-by-statement (ALTERs are not idempotent; "duplicate column name" = already applied):

```bash
cd /tmp   # outside the repo: root wrangler.jsonc interferes
env -u CLOUDFLARE_API_TOKEN npx wrangler d1 execute integratewise-spine-test --remote \
  --command "PRAGMA table_info(entity360_projection_snapshots);"
env -u CLOUDFLARE_API_TOKEN npx wrangler d1 execute integratewise-spine-test --remote \
  --command "SELECT name FROM sqlite_master WHERE name IN ('external_identities','spine_relationships','memory_entries','source_links','view_context_snapshots');"
```

## Known remaining drift (follow-ups, not fixed here)

- `entity360_projection_snapshots` still has legacy NOT NULL `entity_spine_id` / `created_at`;
  a formed entity360 snapshot INSERT would fail. Not on the Work page path.
- `tenant_users` has no `department`; `spine_entities` has no `payload` (body in `metadata`).
  Gateway now tolerates both (see `workspace-spine.ts`), but the real fix is a proper
  test-lane D1 rebuild / migration baseline with a `d1_migrations` table.
- Test D1 should eventually be rebuilt from the canonical migrations instead of hand ALTERs.
