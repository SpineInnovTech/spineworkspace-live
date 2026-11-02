# YC proof — receipts

- **Definition:** [`yc-minimal-proof.md`](./yc-minimal-proof.md). **Plan:** [`../../operations/yc-proof-implementation-plan.md`](../../operations/yc-proof-implementation-plan.md).
- **Demo SHA:** _not yet named (P1)_
- **Demo domain:** _not yet chosen (P1)_
- **Rule:** a row is PASS only with a receipt (URL or command, UTC time, status or exit code, body or screenshot path). Nothing below is pre-filled. Fixture-seeded results are recorded as FIXTURE, not PASS.

## Preconditions

| #  | Precondition                                                   | Status     | UTC time | Receipt |
| -- | -------------------------------------------------------------- | ---------- | -------- | ------- |
| P1 | Demo SHA named; lane decision (G-26); domain chosen            | UNVERIFIED |          |         |
| P2 | `0012_workspace_activations` applied to production D1, read back | UNVERIFIED |        |         |
| P3 | Production OAuth clients have explicit scopes registered       | UNVERIFIED |          |         |
| P4 | Gateway + connector deployed from demo SHA via CI; version IDs + rollback recorded | UNVERIFIED | |     |
| P5 | Vercel production deployment SHA re-read = demo SHA            | UNVERIFIED |          |         |
| P6 | One approved model provider credential verified by one call    | UNVERIFIED |          |         |
| P7 | Demo tenant and control tenant exist, one user each            | UNVERIFIED |          |         |
| P8 | Rehearsal database (dev Neon branch) wired as non-prod target  | BLOCKED — see correction below |  |  |

## Journey — rehearsal (P8 environment)

| Step | What                                                      | Status     | UTC time | Receipt |
| ---- | --------------------------------------------------------- | ---------- | -------- | ------- |
| J1   | Sign in → tenant workspace with role                       | UNVERIFIED |          |         |
| J2   | Onboarding completes; activation read back after refresh  | UNVERIFIED |          |         |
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

### Steps (once the correct project is reachable)

1. **Create a Neon branch** from the confirmed Business Context Spine project. Name it `rehearsal-<demo-sha-short>`. Do not create a second project.
2. **Wire it** as `SPINE_DATABASE_URL` (and `DATABASE_URL` where `apps/web` reads it) for Vercel **Development** and **Preview** only. Production keeps its own value. This closes the shared-URL finding from 2026-11-02 at the same time. Check `gh pr list`/recent commits for other active agent sessions before changing shared Vercel project env vars (confirmed up to 8+ concurrent chats on this repo as of 2026-11-02).
3. **Hyperdrive:** if the local mesh or a Worker needs the Postgres path, create a Hyperdrive config pointing at the branch and bind it in the dev `wrangler.toml` only.
4. **Apply tenants migrations** to the branch (it inherits production data at branch time, so `0012` may already be present — verify with `SELECT * FROM d1_migrations`-equivalent or the migration ledger before applying).
5. **Seed nothing by script.** Create the two P7 tenants through the product's own signup/onboarding so J1–J2 are exercised, not bypassed. If signup cannot create a tenant, that is a J1/J2 FAIL and the receipt says so.
6. **Record** the branch id, connection host (not the password) and the Vercel env scope in P8's receipt row.

Local mesh note (from `v0/local-green` LG-02/LG-13): the sandbox cannot run Postgres or Docker and loses mesh state on restart. Run the rehearsal against deployed dev services pointed at the branch rather than against the sandbox mesh.
