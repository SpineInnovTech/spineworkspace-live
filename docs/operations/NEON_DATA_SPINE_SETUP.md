# Neon "Data-Spine" — Connection & Customer Zero Write Setup

> **Canonical target.** Neon project **`Data-Spine`**, Project ID
> **`jolly-hall-21143893`**, is the **Canonical Spine (Fortress)** — the single
> structured source of truth (per `ALIGNMENT_DECISIONS_2026-07-29.md` D1 and
> `CANONICAL_SPINE_SCHEMA_FOUNDATION.md`). Operational D1/KV/Vectorize are
> rebuildable projections and can never become a second truth store.
>
> The Project ID is a non-secret identifier and is safe to record here. The
> **connection string and auth token are secrets** and must never appear in the
> repo — they live only in the Cloudflare Secrets Store.

## 1. Store topology (how the pieces map)

| Store                 | Role                                                                                    | Binding(s)                                                               | Where                                            |
| --------------------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ------------------------------------------------ |
| **Neon `Data-Spine`** | Canonical truth (entities, versions, relationships, evidence, audit, promotion records) | `FORTRESS_DATABASE_URL`, `FORTRESS_DATABASE_AUTH_TOKEN`                  | `pipeline`, `intelligence`, `spine`, others      |
| **D1 spine-cache**    | Operational Spine cache / projections, idempotency, receipts                            | `CACHE_DB` / `DB` → `integratewise-spine-cache` (+ `-staging` / `-prod`) | `pipeline`, `spine`, `mcp-connector`             |
| **Vectorize**         | AI / semantic search over memory + knowledge                                            | `VECTORIZE_INDEX`                                                        | `twin-orchestrator`, `folder-watcher`            |
| **KV**                | Hot cache (short-lived context)                                                         | `kv_namespaces`                                                          | `knowledge`, `mcp-connector` (idempotency), etc. |

Most of these are already declared in the service `wrangler.toml` files, so
adopting Data-Spine is mostly a matter of the **secret values** behind
`FORTRESS_DATABASE_URL` / `FORTRESS_DATABASE_AUTH_TOKEN`.

> **Exception — `services/spine` has no secret binding at all.** Its
> `wrangler.toml` declares only the D1 `DB` binding; the comment at the top of
> that file names `FORTRESS_DATABASE_URL` as the source of canonical truth, but
> no `[[secrets_store_secrets]]` block declares it in any environment. The
> service code reads `FORTRESS_DATABASE_URL`, falling back to `DATABASE_URL`, so
> until one of those is bound every canonical Workbench route returns
> `spine_database_unavailable` (HTTP 503).
>
> Adding the block needs the **per-environment Secrets Store id**, which only
> the account owner has. Do not copy the id used by `services/pipeline` — it
> currently uses one store for both `env.test` and `env.prod`, which is exactly
> the sharing `CLAUDE.md` forbids; propagating it would spread the violation
> rather than fix it.

## 2. What only you can do (credentialed / dashboard — I cannot from the repo)

1. **Get the Data-Spine connection string** from the Neon dashboard for project
   `jolly-hall-21143893` (pooled connection string + role password).
2. **Set the Cloudflare Secrets Store entries** (test and prod stores are
   isolated — never share values):
   ```bash
   # per environment; use the environment's own Secrets Store id
   wrangler secret put FORTRESS_DATABASE_URL --env test
   wrangler secret put FORTRESS_DATABASE_AUTH_TOKEN --env test
   wrangler secret put FORTRESS_DATABASE_URL --env prod
   wrangler secret put FORTRESS_DATABASE_AUTH_TOKEN --env prod
   ```
   (Or add them in the Secrets Store UI under the store id referenced by the
   service `wrangler.toml`.)
3. **(Optional) Neon ↔ GitHub integration** — connect the Neon GitHub app to this
   repo in the Neon dashboard if you want per-branch Neon databases for previews.
   This is dashboard-only; the repo needs no change for it.

## 3. Apply the schema to Data-Spine (Postgres migrations)

The canonical Postgres schema is **`sql-migrations/*.sql`** (84 files);
operational D1 schema is **`sql-migrations/d1/*.sql`** (11 files). Existing
tooling:

- `scripts/export-neon-schema.sh` — export current Neon DDL.
- `scripts/neon-apply-workbench-spine.mjs` — apply the workbench/spine schema.
- `scripts/data-check-neon.mjs` — verify data/connectivity.

Run against Data-Spine with the connection string in your shell (never commit it):

```bash
export NEON_DATABASE_URL="postgres://…@…neon.tech/neondb?sslmode=require"   # local shell only
node scripts/data-check-neon.mjs          # verify connectivity
# apply the ordered sql-migrations/*.sql via your migration runner (psql / node)
```

> These are **live external mutations** against your database. Run them yourself
> after reviewing; they are not something to automate from an untrusted context.

## 4. Customer Zero write path (how data lands in Data-Spine)

```
Connector / MCP action
  → pipeline: LOAD → NORMALIZE → canonical-writer  (services/pipeline/src/canonical/canonical-writer.ts)
  → Neon Data-Spine (canonical write via FORTRESS_DATABASE_URL)   ← source of truth
  → D1 spine-cache refresh (operational projection)               ← rebuildable
  → Vectorize upsert (AI search) + KV (hot cache)
```

- Customer Zero tenant is **`iw-customer-zero`** (see `services/spine/src/index.ts`
  and `CUSTOMER_ZERO_TENANT_ID` in `packages/config/src/env.ts`). Every write is
  tenant- and actor-scoped.
- Reads for the Workbench come from the **operational** projection, not directly
  from Neon (D1 per `ALIGNMENT_DECISIONS` D1).
- Governance is a hard gate: external mutations require `prepare_action` →
  `approve_action`.

## 5. Verify

```bash
node scripts/data-check-neon.mjs                        # Neon reachable + schema present
pnpm release:deploy -- --environment test --service core --dry-run   # bindings resolve, zero warnings
pnpm release:verify                                     # post-deploy checks against the Gateway
```

## Boundary note

I have wired the **repo-side references and this runbook**. I have **not** (and
will not) place the connection string in the repo, set Cloudflare secrets, or run
live migrations against Data-Spine — those require your credentials and are live
external mutations. Complete §2–§3 and the Customer Zero write path is active
end to end.
