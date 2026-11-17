# Host-first result persistence: production memory schema, first persisted host result, solution-site Access removal (2026-11-17)

Class: evidence (L3 production schema and access-policy changes, founder-approved). Redaction: object names, counts, hashes, trace IDs and response codes only. No tenant, principal, token or business content.

## 1. Defect

A host result submitted through Spine Network MCP (`store_in_spine`, Hermes reading GitHub PR #838) returned `observation_queued`, then failed in `spineworkspace-pipeline` at 09:26:50 UTC with `D1_ERROR: no such table: org_memory`. It was retried and dead-lettered. No host could persist a result; memory review, personal memory and approved organizational-memory reads depended on the same missing tables.

## 2. Production memory schema (manual additive apply, founder-approved; protected CI path unavailable)

| Item | Value |
|---|---|
| Writer | `stageHostObservation(env.D1 \|\| env.CACHE_DB)`; deployed Pipeline has no `D1` binding, so `CACHE_DB` |
| Target | D1 `spineworkspace-spine-cache` `782ba037-7c68-4ac8-ad0a-9e7f2ceab63a` (the ID `scripts/release/production-memory-schema.mjs` pins and asserts against Pipeline and Continuity prod configs) |
| Preflight | 37 tables / 26 indexes; the 3 tables and 7 indexes absent; no name collisions |
| Source | `sql-migrations/d1/026_org_memory_current.sql`, `services/pipeline/migrations/0004_memory_promotion_audit.sql`, `sql-migrations/d1/030_personal_memory_current.sql`; contract SHA-256 `bce74fc1cebb98fd97d248e0932d23b85738cbe1844ca98e656b582c48084995` |
| Executed SQL | 10 statements, all `CREATE TABLE/INDEX IF NOT EXISTS` (no `REFERENCES`, DML, `DROP`, `ALTER`, trigger or pragma); statement file SHA-256 `da361055637723916a5172e0a343f3b085694df35d55b6f95cddd6305b3901b3` |
| Dry run | SQLite replica with `foreign_keys=ON`: applied twice (second a no-op); Pipeline's exact `org_memory` and `memory_promotion_audit` INSERTs staged one row and ignored a replay |
| Tool tests | `node --test scripts/release/production-memory-schema.test.mjs`: 10/10 pass |
| Recovery point | D1 Time Travel bookmark taken immediately before apply: `0000018e-00000000-00005126-cdbbc71e9bbe016b35a73f33f56e6d27` |
| Apply | 10/10 statements `success: true`, `errors: []`, through the Cloudflare D1 query API |
| Readback | `PRAGMA table_info` + index list, checked with the tool's `reviewMemoryInventory`: missing tables `[]`, missing indexes `[]`, no column drift (org_memory 32/32, memory_promotion_audit 11/11, personal_memory 16/16) |

Why manual: the protected path (`scripts/release/circleci-production.sh` preflight/apply in the approval-gated production job on `main`) could not run. CircleCI left every status today at `pending`, and GitHub Actions failures come from a deleted workflow (`BuildFailed`), not from tests. `assertMemoryApplyAuthority` was not bypassed; its tool was used for review only.

Rollback: the change only added empty tables. A targeted rollback is `DROP TABLE` of the three new tables (`DROP TABLE` also removes their indexes). The bookmark restore reverts every write to the database after the bookmark, so it is the last resort.

## 3. Host-first replay: one host, one connector, one result

| Step | Result |
|---|---|
| Host reads through its own connector | Hermes `gh pr view 838`: OPEN, MERGEABLE, head `71c96455` (09:41:42 UTC) |
| Host reports to Spine | `store_in_spine` → `observation_queued`, trace `f9778f12-3bbb-48de-b124-c06cc5df88ca`, `governance_state: pending_review` |
| Persisted | `org_memory` row at 09:42:59 UTC: `governance_state=staging`, `category=host_observation`, `access_scope=org`, metadata trace equals the receipt trace, `source_id` = the PR, `reported_host=hermes`; matching `memory_promotion_audit` row (`decided_by=pipeline:flow-c-staging`, `promoted=0`) |
| Governance boundary | `get_permitted_memory` (org) returns `[]`: pending review is excluded |
| Human review path deployed | Workbench Approvals → web `/api/memory-promotion/pending` (anonymous 401) → Gateway `/api/v1/workspace/memory-review/pending` (anonymous 401) → Gateway prod binding `PIPELINE_MEMORY_REVIEW` → `spineworkspace-pipeline` `MemoryReviewService` → `org_memory WHERE tenant_id = ? AND governance_state = 'staging'`; the row satisfies that predicate |

The first submission (trace `a45584f8-…`, before the schema) is not in `org_memory`: it was dead-lettered and is not replayed.

## 4. Findings that block the next steps

1. **Approval cannot complete in this tenant (G-41).** `MemoryReviewService` refuses a decision when the reviewer requested the candidate. Host submissions record the consenting human as `requested_by`. In this tenant the requester is the only active member (owner), so every possible reviewer is the requester and the decision returns 403 `separation_of_duties_violation`. No sole-reviewer policy exists in source, canon or tenant configuration.
2. **`host: null` is the current design, not lost data.** One Auth mints `host_adapter` into access tokens only for Grok (`oauth-auth-server.ts`, `hostId === "grok"`). Dynamic registrations get random `dyn_…` client IDs, so a self-declared client name such as "Hermes Agent" never becomes a verified host. `reported_host` is stored separately as unverified.
3. **Receipts have no status lookup.** A host cannot ask whether trace `f9778f12-…` was persisted, retried or dead-lettered.

## 5. Solution-site Access removal (founder-approved)

| Item | Value |
|---|---|
| Removed | Access application `29685398-ea83-4a43-adcf-8aecab9e6031` "spineworkspace-marketing - Cloudflare Workers": `self_hosted`, destination the `spineworkspace-marketing` Worker, IdP Cloudflare, reusable policy "Cloudflare account members" `16c20426-…`; created 2026-11-17 02:24 UTC from the dashboard |
| Effect before | `www` and the solution hosts redirected to "Log in to spineworkspace-marketing - Cloudflare Workers" |
| Method | Cloudflare API `DELETE /accounts/{account}/access/apps/{id}` with the vault Cloudflare token injected by `infisical run` (never printed). The Cloudflare MCP get/delete tools could not be used: their `app_id` schema is an ambiguous `oneOf`, so client validation rejects every value |
| Result | HTTP 202, `success: true` (09:48:45 UTC) |
| Verification | Apex, `www` and 16 solution hosts: 18/18 HTTP 200 with their own page titles; Access app list now holds only the MCP portal "Spine" and the Operations Dashboard |
| Kept | The reusable policy (now unattached) and both other Access applications |
| Rollback | Recreate from the recorded configuration (same destination, IdP and reusable policy) |

## 6. Not proven

- Approval and read-back of the persisted result (blocked by finding 1).
- Verified host identity on receipts (finding 2) and receipt status lookup (finding 3).
- Govern capability listing in production (PR #838 is not deployed).
- Any governed host write.
