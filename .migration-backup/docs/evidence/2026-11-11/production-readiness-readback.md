# Production readiness readback (read-only)

Date: 2026-11-11 · Trace: SPINE-OPS, SPINE-SEC, SPINE-VERIFY · Candidate: `dev` @ `e72f043c`
Redaction: names, counts, IDs and statuses only. No secret values, connection strings, hostnames or row data.

This records what production actually contains, compared against the candidate.
It is the input for the release migration and provisioning plan. Apart from the
one Neon setting recorded under "Changes made", nothing was written or deployed.

## Method

- D1: the repo's reviewed preflight checkers (`scripts/release/production-*-schema.mjs preflight`,
  `tenants-version.mjs preflight`). For owners without a checker, each migration's declared
  objects were compared with production `sqlite_master`.
- PostgreSQL: the branch was resolved from the production Hyperdrive config, then `to_regclass`
  and `information_schema` checks ran there. Neither database keeps a migration ledger, so this
  document says "required schema observed" or "not observed". It never claims a migration was historically applied.
- Workers: active deployment, active version annotations and binding names for all 22
  release targets, compared with each target's production config lane.
- Vault: presence-only probes through the Infisical MCP (masked).

## 1. Production topology

| Item | Finding |
| --- | --- |
| Canonical PostgreSQL | Production Hyperdrive `41b0649f…` resolves to Neon branch `br-empty-dream-aw2o2h90`, named `migration-089-092-canonical-fields-kpi-work-promotion`. `spine.*` and `platform.tenants` exist only there. |
| `main` branch (`br-shiny-cake-aw351ziq`) | Holds Neon Auth and the Vercel production database only. No canonical schema. |
| Config drift | `config/environments/prod.yaml` declares `relational.branch: prod`. No Neon branch has that name. |
| D1 | Release-target D1s are `spineworkspace-spine-cache` (`782ba037…`) and `spineworkspace-canonical-spine` (`49434cc3…`). |

## 2. Schema

D1, spine-cache (`782ba037…`):

| Owner / migrations | Production |
| --- | --- |
| Tenants 0006–0022 (reviewed set) | **52 objects missing** (16 tables plus their indexes and triggers) and the `tenants.operator_revision` column. Includes `platform_operators`, `connectors`, `host_consent_records`, `membership_audit`, `workspace_configuration_*`, `platform_api_keys` and `platform_registry_reviews`. |
| Gateway 037–040 | 0/16 objects |
| Intelligence 0005 | 0/4 |
| Pipeline 0016–0019 | 0/17. 0018 and 0019 are confirmed by their reviewed checkers. |
| Memory 026 / Pipeline 0004 / 030 | `org_memory`, `memory_promotion_audit` and `personal_memory` absent |
| Managed connections 031/033/0012/0013 and repair 036 | **Applied**; no authorization repair required |

D1, canonical-spine (`49434cc3…`): Govern 001–003 are 0/14 objects, including `execution_refusals`, confirmed by the reviewed checker.

The root `sql-migrations/100–113` files mix engines. Each one's target, as resolved from its owning code:

| File | Engine / resource | Required schema |
| --- | --- | --- |
| 100 `pipeline_outbox_and_tenant_promotion_policy` | D1 spine-cache (Pipeline `CACHE_DB`) | Partial: `tenant_spine_config` columns observed, `pipeline_outbox_events` not observed |
| 100 `spine_entities_lower_entity_type_index` | PostgreSQL `br-empty-dream` | Not observed |
| 101, 102 `org_memory_*` | D1 (owner: `production-memory-schema.mjs`) | Superseded: D1 026 creates these columns and index. Never applied |
| 103 → 109 work retry outbox and revisions | D1 spine-cache (Pipeline `CACHE_DB`) | Not observed. 109 requires 103 |
| 104, 105, 106, 107, 108 | PostgreSQL `br-empty-dream` | Observed (entity-type constraint includes Account/Opportunity; timestamp trigger; goals tables and tenant-reference indexes) |
| 110 work revision fence | PostgreSQL `br-empty-dream` | Not observed |
| 111 fortress episodes, 111 intelligence runs, 112 | PostgreSQL `br-empty-dream` | Not observed. 112 requires 111 intelligence runs |
| 113 canonical intake receipts | PostgreSQL `br-empty-dream` | Not observed. The source needed repair for the UUID owner key (done; see owner-schema tooling) |

The engine, resource ID, prerequisites, source hash and verification queries for every selected file
are now held in one manifest: `scripts/release/production-owner-schema.mjs`.

### Effect on running code (ahead-of-code classification)

New objects only: Tenants 0006/0012/0013/0016/0022, memory, Gateway 037–040, Intelligence 0005,
Pipeline 0016–0019, Govern 001–002, D1 100/103, and PostgreSQL 100, 111 intelligence runs, 112 and 113.

Touch existing tables. Each was reviewed against the deployed code
([owner-schema tooling](owner-schema-tooling.md), table "Classification against running code"):
- Govern 003: the trigger on `execution_reconciliations` fires only when a refusal exists. That table is new and empty, so it is compatible.
- D1 109: its `UPDATE` touches only the table that 103 creates in the same plan, so it is compatible. The tool refuses it if that table holds rows.
- PostgreSQL 110: new columns default to 0, and the fence fires only once a row's revision is above 0. Compatible ahead of code. See the rollback constraint in section 4.
- PostgreSQL 111 fortress: 0 rows, and no deployed or candidate writer. Compatible.
- Tenants 0014/0015/0017/0018/0021 stay with the reviewed `production-tenants-schema.mjs`. Its plan holds object
  definitions only (verified: 20 tables, 1 column, 22 indexes, 21 triggers, 0 top-level data statements), so
  0017's `UPDATE workspaces` rewrite is not applied. 0017's trigger on existing `workspaces` fires only after a
  `name` or `settings` change, upserts a counter in a new table created by the same plan, and never raises an
  error. It is compatible with the current signup code.

The reviewed apply paths (`assertManagedConnectionsApplyAuthority`) run only inside the
protected production publication job: CI, `main`, release/hotfix mode, `RELEASE_SCHEMA_PUBLISH=true`.
No reviewed apply tooling existed for Gateway 037–040, Govern 001–003, Pipeline 0016–0017,
Intelligence 0005, or PostgreSQL 100–113. It is now added as a separately approved `schema-prerequisites`
workflow, apart from the publication job; code releases only verify it. See [owner-schema tooling](owner-schema-tooling.md).

## 3. Deployed bindings and secrets

| Worker | Missing in production (config or release preflight) |
| --- | --- |
| `spineworkspace-tenants` | `NEON_AUTH_URL`, `CONTEXT_GATEWAY_ASSERTION_SECRET` (`tenants-version.mjs preflight` fails) |
| `spineworkspace-gateway` | `TENANTS_GATEWAY_ASSERTION_SECRET`, `TENANT_RATE_LIMITER` (managed-integration secrets and `NEON_AUTH_URL` are present) |
| `spineworkspace-govern` | `PIPELINE` and `SPINE` service bindings |
| `spineworkspace-pipeline` | `TENANTS` service binding |
| Other 18 targets | Match their production config lanes |

Vault (`iw-providers` prod): neither assertion secret exists. The pair must be generated before
release and provisioned on both Workers with the same value (see `services/tenants/wrangler.toml`).
Neither running Worker reads the pair today. The active Gateway version went live at 2026-11-10 08:04 UTC,
before `8b789aac` introduced the pair (committed 14:38 UTC that day). Tenants (23 Oct) predates `6e96ba0f` (5 Nov).
Provisioning ahead of release is therefore inert.

## 4. Deployed code and rollback references

- Web, Marketing, Platform and Connector run `16f2b609` (2026-11-10, GitHub release run `42775674565`).
  That is 59 commits behind `main` and 60 behind `dev`. Gateway went live at the same minute, but its version has no tag.
- The other 17 targets (23 Oct – 1 Nov) carry no source-commit annotation. Rollback must use version IDs.

**Rollback constraint from the Work revision fence (PostgreSQL 110 and D1 109).** Once the new Pipeline writes a
Work row with `write_revision > 0`, an older Pipeline version that updates that row fails
(`work_write_revision_must_advance`). This is by design: the migration says older writers "must fail rather than
mutate it with an unchanged revision". So restoring an older Pipeline version after new writes is not a functional
rollback. Both migrations also forbid resetting the D1 revision ledger independently of its Neon records. The release
therefore needs a containment procedure rather than a reversal: pause the Work writers (retry-outbox drain and the
affected queue consumers), roll forward a fix, then resume. Keep the fence. Removing it to let old code run would
re-open the ordering hazard it closes.

Active versions at readback (all at 100%):

| Target | Active version | Since |
| --- | --- | --- |
| spine | `ce5986c5-9f74-4060-a3b5-e908adca99fc` | 2026-11-01 |
| govern | `47d68707-0d3b-47e4-a489-cdd58d448ab1` | 2026-10-23 |
| signals | `513a1852-7634-49a1-9710-71d9eedf9b63` | 2026-10-23 |
| pipeline | `15bc0962-aded-4ea4-be36-8b2efcc8b4b3` | 2026-11-01 |
| connector | `dc5fdb3c-6bcd-416a-9425-01528e71560a` | 2026-11-10 |
| mcp-connector | `3ed8e605-72f4-44a2-a5b4-6e3d9e7167f8` | 2026-11-01 |
| loader | `69b5101f-3ef2-40ae-9086-07edd3a05f51` | 2026-11-10 |
| connector-sync | `96211a60-35f3-4b38-b797-c6259603f3e6` | 2026-11-01 |
| knowledge | `cd088b29-e8d4-4d59-80db-03fd7812ac33` | 2026-11-01 |
| continuity | `25f2f20c-cc50-4712-b037-5c4bd334c5ba` | 2026-11-01 |
| intelligence | `7c14dce6-06bf-4f95-9231-b4ee2b28db70` | 2026-11-01 |
| iw-agent-runtime | `85bdcf25-914e-4937-8dd3-303e22d420c9` | 2026-11-01 |
| hermes | `6db0cfc6-5365-43cd-9b8b-bf96cf7dbba9` | 2026-11-01 |
| workflow | `4e109ec2-ef06-468f-962b-60e15c5f78e2` | 2026-11-01 |
| mcp-pool | `2917eb5e-54b9-4670-8dfb-4aa7995e1f28` | 2026-11-01 |
| context-fetch | `923fc6de-321e-4bbf-9d17-535925f8f6c9` | 2026-10-25 |
| mcp-gateway | `f3c21605-b177-4066-aedf-45d3ca516347` | 2026-11-01 |
| tenants | `75e052a4-4d14-4e2d-be1f-247ddd7cc957` | 2026-10-23 |
| gateway | `4985c026-d455-4ac6-8515-0032ab707444` | 2026-11-10 |
| marketing | `beec7932-41e0-4356-9b58-ca4ab0a13205` | 2026-11-10 |
| web | `4df95a69-fed5-4509-9d63-57504cbfd20b` | 2026-11-10 |
| platform | `bf20ebd6-b2d6-44dd-aeb0-96ec49dc0c07` | 2026-11-10 |

## 5. Authority, routing and governance

- No platform operator can be enrolled: `platform_operators` does not exist.
- Workspace model routing cannot be enabled until Intelligence 0005 lands.
- All 48 GitHub branches are unprotected, `main` included.
- Integration Management is not a registered release target (22 targets).
- Leftovers of the retired TEST lane: four `-test` D1 databases, a TEST Hyperdrive (`833d7d40…`) pointing
  at the archived `cz-test` branch, and about ten Neon preview branches. Cleanup only; not blocking.

## Addendum: corrections from an independent audit (same day, about 14:10 UTC)

An independent read-only audit ran before the branch protection below was applied, so it reports
`br-empty-dream` as unprotected. That is no longer the case. Its other findings were re-verified here.

| Finding | Verified result |
| --- | --- |
| Migration 113 foreign-key type mismatch | **Confirmed.** `entity_id TEXT … REFERENCES public.spine_entities(id)`, but production `public.spine_entities.id` is `uuid`, so PostgreSQL will reject the constraint. The function variable `v_entity_id TEXT` must be reconciled too. Source fix required; do not alter the production key. |
| 103 and 109 target database | **Correction.** These are D1 migrations for Pipeline `CACHE_DB` (`drainWorkRetryOutbox(env.CACHE_DB, …)`), not PostgreSQL. Both `pipeline_work_retry_events` and `pipeline_work_write_revisions` are absent from spine-cache. 109 depends on 103. |
| 109 is not DDL-only | **Confirmed.** It contains an `UPDATE pipeline_work_retry_events …` moving legacy pending rows to `requires_review`. Classify it with the existing-table/data migrations. |
| Mixed dialects | `sql-migrations/` mixes PostgreSQL and D1 files (100–113 include both). **Resolved:** each file's target is in the section 2 table and pinned in the owner-schema manifest. 101/102 are superseded by D1 026. |
| Shared service secrets on Workers | **Confirmed, and wider than section 3.** Tenants, Govern, Pipeline, Hermes and Spine have no secret bindings at all. `SERVICE_SECRET`, `APPROVAL_SIGNING_SECRET` and `CONTEXT_FETCH_ASSERTION_SECRET` are absent on every Worker checked. All three exist in `iw-providers` prod, so they need binding, not generating. Only the Tenants↔Gateway pair is absent from the vault. |
| Pipeline 0016 | Already listed above (0/2 objects). |

Publication controls (CircleCI API, read-only):
- `spine-production` context restrictions: project `Spineworkspace`, expression `pipeline.git.branch == "main"`, security group **All members**.
- Approval holds exist in the protected workflows: `prod-hold`, `approve-production`, `approve-emergency` and `approve-rollback`.
- Risk: any org member's personal API token can approve those holds through the API, including tokens held by agents. With `main` unprotected, a pipeline on `main` can be started and approved by the same automated identity. Restrict the context to a security group holding only the human release approver, and give agents a CircleCI identity outside that group.
- Credential-bearing jobs: the three publishing jobs (`publish-production`, `publish-emergency`,
  `rollback-explicit-version`) require an approval. But `validate-production` (on-demand-production) and
  `production-orchestrator` (on-demand-validation) receive the same write-capable `spine-production` context
  with no approval, and run whatever is on `main`. Split the context: `spine-production-read`
  (read-only Cloudflare token and read-only PostgreSQL role) for validation jobs, and `spine-production` (write)
  only on approval-gated jobs. `validate-schema-prerequisites` has the same exposure and only reads, so it
  moves to the read context; `apply-schema-prerequisites` keeps the write context behind its approval.
- Infisical `iw-providers` has 0 secret syncs and 0 integrations, so a vault write cannot propagate to Workers by itself.
- GitHub branch rulesets returned a plan restriction for this private repository. Protecting `main` requires a paid GitHub plan, and built-in environment reviewers on private repositories need a higher tier still. Do not make the repository public to work around this. CircleCI's own approval holds and context group are the effective production gate.

## Changes made

- Neon branch `br-empty-dream-aw2o2h90` (production canonical PostgreSQL) set to **protected**
  (previously unprotected while `main` was protected). Name unchanged, to avoid breaking scripts that resolve it by name.
- Nothing else. The assertion-pair provisioning was not performed: the session's permission policy
  refused the secret-store write, and no vault or Worker secret was created.

## Release sequence this implies

Order follows dependencies and running-code compatibility, not database engine. Each step is a separately approved action.

1. **Release authority.**
   - Human-only approval: remove `All members` from `spine-production` and use a group holding only the human release approver.
   - Agents use a non-admin identity with no production-context access; audit connections are read-scoped.
   - Split the read and write contexts, as described above.
   - Upgrade to GitHub Team so `main` can be protected. GitHub environment reviewers apply only to Actions; CircleCI is the gate.
   - Verify with a non-deploying workflow and dummy credentials.
2. **Vault-only creation of the assertion pair.** Generate one random value and store it under
   `CONTEXT_GATEWAY_ASSERTION_SECRET` and `TENANTS_GATEWAY_ASSERTION_SECRET`. Never overwrite an existing value,
   bind it to a Worker or touch other secrets. Report names and versions only.
3. **Rollback capture and containment.** Take a Neon backup branch of `br-empty-dream`, a D1 point-in-time
   bookmark per database and the version IDs above. Prepare the Work-writer containment procedure (section 4).
4. **Schema prerequisites, separately approved.** Run the `schema-prerequisites` workflow on `main`:
   - It goes read-only preflight → human approval → apply in dependency order (103 before 109, 111 before 112),
     then an independent readback, under the production release lock.
   - It is safe ahead of the code because every change is additive against running code.
   - Each code release then runs `verify` and refuses to publish while anything is missing. So the D1
     retry/revision structures and the PostgreSQL fences exist before a new writer activates.
   - The Tenants, memory and managed-connection tools are unchanged.
5. **Secret bindings.** Bind the existing vault values and the new pair per Worker, reviewed against the
   candidate's caller/receiver contract. Presence alone is not proof of matching values or working authentication.
6. **Publish** through the protected path with commit annotations: Tenants → Spine/Govern/Pipeline/Hermes/Intelligence →
   Gateway → Platform/Web/Marketing.
7. **Operator enrollment, model routing, then E2E-01** with live evidence.

## Boundary

Presence checks do not establish secret-value equality, provider application configuration, model
provider credentials, Neon Auth trusted domains or Vercel deployment state. PostgreSQL state is inferred,
because there is no ledger. Raw readback JSON was kept in the session scratchpad, not committed.
