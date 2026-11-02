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
| P8 | Rehearsal database (dev Neon branch) wired as non-prod target  | UNVERIFIED |          |         |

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

1. **Create a Neon branch** from the production project (`Store_NEON_PROJECT_ID` is already in the project environment). Name it `rehearsal-<demo-sha-short>`. Use the Neon console or the Neon integration; do not create a second project.
2. **Wire it** as `SPINE_DATABASE_URL` (and `DATABASE_URL` where `apps/web` reads it) for Vercel **Development** and **Preview** only. Production keeps its own value. This closes the shared-URL finding from 2026-11-02 at the same time.
3. **Hyperdrive:** if the local mesh or a Worker needs the Postgres path, create a Hyperdrive config pointing at the branch and bind it in the dev `wrangler.toml` only.
4. **Apply tenants migrations** to the branch (it inherits production data at branch time, so `0012` may already be present — verify with `SELECT * FROM d1_migrations`-equivalent or the migration ledger before applying).
5. **Seed nothing by script.** Create the two P7 tenants through the product's own signup/onboarding so J1–J2 are exercised, not bypassed. If signup cannot create a tenant, that is a J1/J2 FAIL and the receipt says so.
6. **Record** the branch id, connection host (not the password) and the Vercel env scope in P8's receipt row.

Local mesh note (from `v0/local-green` LG-02/LG-13): the sandbox cannot run Postgres or Docker and loses mesh state on restart. Run the rehearsal against deployed dev services pointed at the branch rather than against the sandbox mesh.
