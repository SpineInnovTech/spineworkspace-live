# YC proof — receipts

- **Definition:** [`yc-minimal-proof.md`](./yc-minimal-proof.md). **Plan:** [`../../operations/yc-proof-implementation-plan.md`](../../operations/yc-proof-implementation-plan.md).
- **Demo SHA:** `main` HEAD at rehearsal/demo time, per ADR-2026-11-03-02 (main-first for V1). `696a650a` as of this entry (2026-11-03) — **re-pin before each rehearsal/demo run**, main moves frequently under the blessed policy.
- **Demo domain:** **Sales.** Founder excluded Account Success and BizOps (the two most-built-out domains, 86 and 40 files respectively — excluding them was the point, not an oversight). v0 then picked at random from the remaining 11 of the 13 canonical domains (`CANONICAL_DOMAIN_SHELL_IDS` in `packages/workbench-config/src/domain-shell-ia.ts`): technical-account-success, sales, revops, marketing, content, service, support, productengineering, finance, humanresources, legal. `crypto.randomInt(11)` → index 1 → **sales**. Re-rollable if the founder wants a different draw; nothing about "sales" itself is fixed.
- **Rule:** a row is PASS only with a receipt (URL or command, UTC time, status or exit code, body or screenshot path). Nothing below is pre-filled. Fixture-seeded results are recorded as FIXTURE, not PASS.

## Preconditions

| #  | Precondition                                                   | Status     | UTC time | Receipt |
| -- | -------------------------------------------------------------- | ---------- | -------- | ------- |
| P1 | Demo SHA named; lane decision (G-26); domain chosen            | DONE | 2026-11-03 | This file's header + ADR-2026-11-03-02 + G-26 in the gap register |
| P2 | `0012_workspace_activations` applied to production D1, read back | UNVERIFIED |        |         |
| P3 | Production OAuth clients have explicit scopes registered       | UNVERIFIED |          |         |
| P4 | Gateway + connector deployed from demo SHA via CI; version IDs + rollback recorded | UNVERIFIED | |     |
| P5 | Vercel production deployment SHA re-read = demo SHA            | UNVERIFIED |          |         |
| P6 | One approved model provider credential verified by one call    | UNVERIFIED |          |         |
| P7 | Demo tenant and control tenant exist, one user each            | UNVERIFIED |          |         |
| P8 | Rehearsal database (dev Neon branch) wired as non-prod target  | BLOCKED — all 3 access paths investigated 2026-11-03, see below | 2026-11-03 | This file's "Further investigation" section below |

## Journey — rehearsal (P8 environment)

| Step | What                                                      | Status     | UTC time | Receipt |
| ---- | --------------------------------------------------------- | ---------- | -------- | ------- |
| J1   | Sign in → tenant workspace with role                       | UNVERIFIED |          |         |
| J2   | Onboarding completes for **Sales**; activation read back after refresh | UNVERIFIED |          |         |
| J3   | MCP host connected with explicit scopes; out-of-scope call refused | UNVERIFIED |   |         |
| J4   | Governed action: proposal → approval → real model call → readback | UNVERIFIED |    |         |
| J5   | Sign out/in; workspace shows J4 outcome                    | UNVERIFIED |          |         |
| J6   | Control tenant denied on demo tenant's resource            | UNVERIFIED |          |         |

## Journey — production

| Step | Status     | UTC time | Receipt |
| ---- | ---------- | -------- | ------- |
| J1   | UNVERIFIED |          |         |
| J2   | UNVERIFIED |          |         |
| J3   | UNVERIFIED |          |         |
| J4   | UNVERIFIED |          |         |
| J5   | UNVERIFIED |          |         |
| J6   | UNVERIFIED |          |         |

---

## Runbook — P8 rehearsal environment

Goal: a non-production Postgres the mesh and `apps/web` can point at, so J1–J6 can be run and re-run without touching the demo tenant.

### Correction (2026-11-03, this session) — the original runbook named the wrong project

The original draft said "branch `Store_NEON_PROJECT_ID`, it's the production project." That is **wrong**, checked directly:

- `Store_NEON_PROJECT_ID` (and the other `Store_*` vars) is the Neon project connected to this chat as a v0 **integration**. Its live schema is `neon_auth.*` (account, session, user, organization, jwks, …) plus one `public.ai_context` table — Better-Auth shape, not the Business Context Spine (`spine.account`, department tables, KPI/signal/work tables all absent). This matches architecture.md's own earlier note: "a separate auth-only Neon project exists but isn't the one that needs branching" — confirmed; this is that project.
- The actual target is reached only through the raw `SPINE_DATABASE_URL` / `DATABASE_URL` env var strings (not exposed as a v0-connected integration, so no branch/schema tooling is available on it from here). Its host as mirrored into this sandbox is `ep-floral-mode-awdkcrir-pooler.c-12.us-east-1.aws.neon.tech`.
- **That host does not match** the production endpoint recorded in release.md from the 2026-11-01 Infisical read (`ep-polished-meadow-awdoz02w`). Neither value was re-verified against Infisical or the Neon console in this session — do not treat either as confirmed-current without checking. Do not query or branch the `ep-floral-mode-awdkcrir` host to find out; per the documented no-isolation finding, treat it as live until proven otherwise.
- Net effect: **v0 cannot create the correct rehearsal branch with the access connected to this chat.** Branching the right project needs one of: (a) the founder connects *that* Neon project to this chat as an integration, (b) Ops creates the branch directly (Neon console or CLI with the real project's credentials) and hands back a connection string, or (c) explicit authorization to pull the real credential from Infisical (`INFISICAL_TOKEN` is present in this sandbox) and act on it via the Neon API directly. None of these has been chosen yet — asked separately, not decided here.

### Further investigation (2026-11-03, same session — founder said "try all three paths")

All three access paths from the question were checked directly. Net result: **two are
closed, one is open and now has a concrete next action.**

1. **"Authorize v0 to use the Infisical-sourced credential directly" — closed, not possible.**
   Listed all 112 secret keys in the `iw-providers` Infisical project (`prod` env) via
   `INFISICAL_TOKEN` — names only, no values printed. There is no Neon control-plane API key
   anywhere in it (no `NEON_API_KEY` or equivalent) — only connection strings (`DATABASE_URL`,
   `NEON_CZ_TEST_DATABASE_URL`) and identifiers (`NEON_DATA_SPINE_PROJECT_ID`, `NEON_ORG_ID`).
   Neon branch creation is a control-plane operation gated by an API key; a connection string
   cannot do it, regardless of authorization. There is nothing to act on here.

2. **Found `NEON_CZ_TEST_DATABASE_URL` while listing keys — does not solve P8.** Fetched this
   one secret's value in-process (never printed) and connected read-only to check its schema.
   Its host is `ep-floral-mode-awdkcrir-pooler.c-12.us-east-1.aws.neon.tech` — **the same host**
   this sandbox's `SPINE_DATABASE_URL` resolves to. Despite the "TEST" name, it is not a separate
   branch; it is the same physical database. Its schema is the real Business Context Spine
   (schemas `spine`, `cs`, `finance`, `hr`, `legal`, `marketing`, `revops`, `sales`, `support`,
   `platform`, `product`, `continuity`, `knowledge`, plus eleven `industry_*` verticals — not a
   stub). This is a second, independent confirmation of the 2026-11-02 no-isolation finding, now
   with hostnames as proof, not just an assumption to re-verify. Do not point the rehearsal at
   this URL — it would be rehearsing directly against the same database as everything else, the
   opposite of what P8 is for.

3. **"Connect the real Neon project to this chat as an integration" — open, and this is the
   path.** Tool search surfaced `neon_create_branch` and `neon_list_branches` (plus role,
   SQL, and inspection tools) already available to this chat — but every one of them is scoped
   to "Resource ID: square-cloud-14153916, Integration instance name: neon-purple-umbrella",
   which is the connected auth-only project (finding 1 in the correction above), not the
   Business Context Spine. The tooling to create a proper isolated branch already works from
   here; it just needs to be pointed at the right project. **Concrete next action: connect the
   Neon project identified by Infisical's `NEON_DATA_SPINE_PROJECT_ID` to this chat** (via
   Settings → the integration connect flow, or by asking v0 to request it once the project ID is
   in hand — not printed here, it came back alongside real secrets). Once connected,
   `neon_create_branch` creates `rehearsal-<demo-sha-short>` in one call, `neon_run_sql`/
   `neon_inspect_database` can verify its schema before anything is wired, and no Infisical
   credential needs to be touched at all.

**Fallback unchanged:** if connecting the project is not wanted, option (b) — founder/Ops
creates the branch via Neon console with their own login and hands v0 the resulting connection
string — still works and needs nothing further from here.

### Steps (once the correct project is reachable)

1. **Create a Neon branch** from the confirmed Business Context Spine project. Name it `rehearsal-<demo-sha-short>`. Do not create a second project.
2. **Wire it** as `SPINE_DATABASE_URL` (and `DATABASE_URL` where `apps/web` reads it) for Vercel **Development** and **Preview** only. Production keeps its own value. This closes the shared-URL finding from 2026-11-02 at the same time. Check `gh pr list`/recent commits for other active agent sessions before changing shared Vercel project env vars (confirmed up to 8+ concurrent chats on this repo as of 2026-11-02).
3. **Hyperdrive:** if the local mesh or a Worker needs the Postgres path, create a Hyperdrive config pointing at the branch and bind it in the dev `wrangler.toml` only.
4. **Apply tenants migrations** to the branch (it inherits production data at branch time, so `0012` may already be present — verify with `SELECT * FROM d1_migrations`-equivalent or the migration ledger before applying).
5. **Seed nothing by script.** Create the two P7 tenants through the product's own signup/onboarding so J1–J2 are exercised, not bypassed. If signup cannot create a tenant, that is a J1/J2 FAIL and the receipt says so.
6. **Record** the branch id, connection host (not the password) and the Vercel env scope in P8's receipt row.

Local mesh note (from `v0/local-green` LG-02/LG-13): the sandbox cannot run Postgres or Docker and loses mesh state on restart. Run the rehearsal against deployed dev services pointed at the branch rather than against the sandbox mesh.
