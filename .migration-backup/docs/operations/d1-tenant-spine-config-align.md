# Apply tenant_spine_config alignment (UAT Gate 5 B1/B3)

**Why:** Code and migration `0002_tenant_spine_config` expect `schema_version`,
`connected_connectors`, `subscription_tier`, and related columns. Live test D1
`a57dcbee-1fe6-4e10-bad7-f2a1283ca2a1` (`spineworkspace-spine-test`) was created
with an older `tenant_spine_config` shape. `CREATE TABLE IF NOT EXISTS` in 0002
was a no-op, so inserts/selects fail (orphan tenants on onboard; Work profile 500).

**Repo migration:** `services/tenants/migrations/0010_tenant_spine_config_align_v1.sql`

## Operators must run on live test D1 (not done by the fix PR alone)

Gateway deploy alone does **not** alter D1. Apply columns on the database the
`gateway-test` worker binds (`env.test` → `spineworkspace-spine-test`).

### 1. Inspect current columns

```bash
cd services/gateway
npx wrangler d1 execute spineworkspace-spine-test --remote \
  --config wrangler.toml \
  --env test \
  --command "PRAGMA table_info(tenant_spine_config);"
```

Confirm whether `schema_version`, `connected_connectors`, and `subscription_tier`
are missing.

### 2. Preferred: apply migration 0010 via tenants migrations dir

`services/tenants/wrangler.toml` `[env.test]` points at the same test D1 id.

```bash
cd services/tenants
npx wrangler d1 migrations apply spineworkspace-spine-test --remote --env test
```

If Wrangler reports migration `0010` already applied but columns are still
missing (partial older apply), use step 3.

### 3. Manual ALTER (skip any that already exist)

Run one statement at a time. Ignore `duplicate column name` for columns that
already exist; continue with the rest.

```bash
cd services/tenants
DB=spineworkspace-spine-test
CFG=wrangler.toml

for sql in \
  "ALTER TABLE tenant_spine_config ADD COLUMN schema_version TEXT DEFAULT 'v1';" \
  "ALTER TABLE tenant_spine_config ADD COLUMN allowed_entity_types TEXT DEFAULT '[]';" \
  "ALTER TABLE tenant_spine_config ADD COLUMN connector_configs TEXT DEFAULT '{}';" \
  "ALTER TABLE tenant_spine_config ADD COLUMN connected_connectors TEXT DEFAULT '[]';" \
  "ALTER TABLE tenant_spine_config ADD COLUMN subscription_tier TEXT DEFAULT 'free';" \
  "ALTER TABLE tenant_spine_config ADD COLUMN depth_matrix_snapshot TEXT;"
do
  npx wrangler d1 execute "$DB" --remote --config "$CFG" --env test --command "$sql" || true
done
```

### 4. Optional: department (0005)

`getWorkspaceProfile` also selects `department`. If still missing after 0010:

```bash
npx wrangler d1 execute spineworkspace-spine-test --remote --config wrangler.toml --env test \
  --command "ALTER TABLE tenant_spine_config ADD COLUMN department TEXT;"
```

Or apply remaining `0005_spine_schema_dimensions.sql` ALTERs the same way.

### 5. Verify

```bash
npx wrangler d1 execute spineworkspace-spine-test --remote --config wrangler.toml --env test \
  --command "EXPLAIN INSERT OR IGNORE INTO tenant_spine_config (tenant_id, domains, industry, schema_version, subscription_tier, created_at, updated_at) VALUES ('explain-only', '[]', 'unknown', '1', 'free', datetime('now'), datetime('now'));"

npx wrangler d1 execute spineworkspace-spine-test --remote --config wrangler.toml --env test \
  --command "EXPLAIN SELECT domains, industry, connected_connectors, subscription_tier, department, updated_at FROM tenant_spine_config WHERE tenant_id = 'explain-only';"
```

Both should compile (no `no such column`). Do not leave `explain-only` rows; EXPLAIN does not write.

### Prod cache D1 (`ed1f534a` / `spineworkspace-spine-cache`)

Only apply if the same columns are missing there (inspect with PRAGMA first).
Do not assume test and prod share the same drift.

## After schema apply

Redeploy or rely on already-deployed gateway code that inserts/selects these
columns (`provisionExternalWorkspace`, `getWorkspaceProfile`). B2 (`/api/v1/auth/me`
Descope) is code-only and does not need a D1 change.
