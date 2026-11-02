# Consolidated gap view and minimal YC proof — 2026-11-03

**Consolidates:**

1. [`gap-analysis.md`](./gap-analysis.md) — register/release survey of `main@696a650a` (this session).
2. `docs/local-verification/v1-gap-ledger.md` on `v0/local-green@0b3f2ff` (branched from `696a650a`; 4 commits, 46 files, +5749) — runtime-gate ledger of the local mesh, decision **NO-GO**. Its IDs are re-labelled **LG-01…LG-13** below so they do not collide with the canonical register's G-01…G-29.

**Class:** evidence. Describes; does not define. Nothing here was executed against production.

---

## 1. One table, both surveys

| Layer                         | Verified today                                                                                                                                                                                             | Not verified / failing                                                                                                                                                                                                               |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Source conformance            | Architecture boundaries strict, deployment policy, entry-point alignment — exit 0. Contract parity 0 violations at `7437211` (LG row 2). `local:verify` 14/14 (LG row 1).                                 | GitHub Actions unit-test step dead (G-27). Typecheck/lint debt unquantified.                                                                                                                                                         |
| Local runtime                 | 24 D1 migrations applied incl. `0012`; Customer Zero tenant/user read back (LG row 9 partial). Gateway rejects no-token with 401 (LG row 4). Mesh secrets auto-provision committed (LG-01 FIXED, not re-run). | Sandbox restarts wipe mesh state (LG-13). Postgres/Hyperdrive paths cannot run — no Postgres/Docker (LG-02). Every runtime gate from login onward unexercised (LG-03…LG-12).                                                        |
| Release lanes & identity      | `dev`/`staging` are strict ancestors of `main`; re-sync is conflict-free.                                                                                                                                  | Lanes inverted (G-26). Vercel prod = `9517f76c`, `main` = `696a650a`, gateway deployed out of band; live scope set stale (gate 1, gate 13).                                                                                          |
| #778 deploy preconditions     | ADR-2026-11-02-01 exists; migration file exists.                                                                                                                                                           | OAuth client scopes not registered in prod; `0012` not applied to prod D1; CircleCI hold not approved; live token checks not run. Scope closure → `invalid_scope`/403 for unregistered hosts.                                       |
| Environment isolation         | —                                                                                                                                                                                                          | Preview/Dev/Prod share one `SPINE_DATABASE_URL` (recorded 11-02). Also the root cause of LG-02: there is no isolated Postgres to point the mesh at.                                                                                   |
| Security                      | —                                                                                                                                                                                                          | G-14 rotation partial; pasted Neon password unconfirmed rotated.                                                                                                                                                                     |
| Continuity                    | Both surveys exist and are committed.                                                                                                                                                                      | Handoff 10-26, BRAIN 10-27, write-lock 09-18, no changelog/evidence for #777/#778; two gap registers with colliding IDs (fixed by the LG- prefix here — the ledger file itself should adopt it).                                      |
| Canon (structural)            | Capability/Govern/Hermes untouched and gate-green.                                                                                                                                                         | G-02 Personal Contextual Spine zero code; G-05 agents not first-class; G-07 unnamed Activation Bridge; G-10 AI memory in-process; G-28 three IdP paths (ADR-2026-11-03-01 now Proposed); G-29 file renamed in PR #780 (its exports were live — not dead code). |

**Reading across both:** nothing a user does after logging in has been observed working on any SHA, anywhere, in the last week. Everything green is pre-runtime (build, parity, boundaries, migrations) or a single negative (401). That is the gap that decides a YC demo, and it is the same gap on `main`, on `v0/local-green`, and in production.

---

## 2. Minimal YC proof — definition

YC needs to see one real user get one real outcome from the product, repeatably, and believe it is not a mock. Translated into this repository's vocabulary (E2E-first doctrine; production-only verification sequence; "fixture tests and health checks do not replace authenticated live acceptance"):

> **One tenant, one founder-chosen domain, one named SHA, one complete loop — sign in → workspace ready → one governed action with a real model call and provider readback → return and the workspace remembers — plus one proof that a second tenant cannot see it. Every step has a receipt (URL, UTC time, response body or screenshot).**

Everything not on that line is deferred, including things that are important for V1.

### 2.1 The journey (what the demo does)

| Step | What the viewer sees                                                                                         | Ledger / register gate it closes           | Receipt                                                                         |
| ---- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------ | ------------------------------------------------------------------------------- |
| J1   | Sign up or sign in (Neon Auth) → lands in a tenant workspace with a role                                     | LG-03 (session → tenant → workspace → role) | Session cookie present; `/api/me`-equivalent body showing tenant_id, role       |
| J2   | Onboarding completes for the chosen domain → workspace activation saved and read back after a hard refresh  | LG-05 (0012 write → readback, readiness)   | POST response + GET response with the same `version`; readiness check `ready`   |
| J3   | Connect one AI host via MCP OAuth with explicit scopes → tools listed; a call outside the granted scope is refused | LG-10 + #778 precondition 1 + gate 13 | Consent screen screenshot; `tools/list` body; refused call body (`invalid_scope`/403) |
| J4   | One governed action: Twin proposes → human approves → execution runs a real model call through an approved provider → provider readback appears in the workspace | LG-07, LG-08 (Flow B/C) | Proposal id, approval record, execution receipt, readback payload, provider request id |
| J5   | Sign out, sign back in (or next day): the workspace shows what happened in J4 — continuity, not a fresh session | LG-09 (isolation subset only)              | Memory/continuity read body scoped to tenant                                    |
| J6   | A second tenant's user cannot read tenant 1's workspace or memory                                            | LG-04 (cross-tenant subset only)           | 403/404 body for the same resource path under tenant 2                          |

Six steps, two tenants, one SHA. If any step needs a seeded fixture to work, the demo is not a proof; say so in the receipt.

### 2.2 Preconditions (must be true before J1 can be attempted on production)

Ordered; each blocks the next.

| #  | Precondition                                                                                                                                                                      | Source gap                 | Owner         |
| -- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- | ------------- |
| P1 | ~~Name the demo SHA. Decide lane policy (G-26)~~ **Done 2026-11-03:** `main`-first blessed (ADR-2026-11-03-02); SHA = `main` HEAD, re-pin at run time; domain = Sales. See receipts header. | G-26, gate 1               | Founder — done |
| P2 | Apply `0012_workspace_activations` to production D1 and read it back. Without it J2 fails.                                                                                       | #778 precondition 2, LG-05 | Ops           |
| P3 | Register explicit scopes for every production OAuth client that will be used in J3 (at minimum the demo host). Without it J3 returns `invalid_scope`.                             | #778 precondition 1        | Ops           |
| P4 | Deploy gateway + connector from the demo SHA through CI (CircleCI hold), so live scope set = source and gate 13 is meaningful. Record version IDs and rollback versions.          | #778 precondition 3, gate 13 | Ops         |
| P5 | Point Vercel production at the same SHA. Re-read the deployment SHA, do not assume it.                                                                                            | Gate 1                     | Ops           |
| P6 | One approved model provider with a working credential in production (Flow C). Not a new key project — one provider, one key, verified by one call.                                | LG-08, E2E doctrine        | Ops           |
| P7 | Two tenants exist in production: the demo tenant and a control tenant with one user each. Customer Zero may be one of them.                                                      | LG-04, LG-03               | Ops           |
| P8 | A rehearsal environment that is not production for steps J1–J6, so the run can be repeated without polluting the demo tenant: a dev Neon branch as `SPINE_DATABASE_URL`/Hyperdrive target. This also unblocks LG-02 and LG-03…LG-10 locally. | Environment isolation, LG-02 | Ops   |

P8 is the only precondition that is "infrastructure"; everything else is a switch, a migration, or a registration that already exists in source.

### 2.3 Explicitly deferred (not part of the minimal proof)

| Item                                                                 | Why it is out                                                                                   |
| -------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Paywall, entitlements, checkout, billing-provider test (LG-11)        | YC does not need to see a card charged; needs to see value delivered.                           |
| Mobile browser journey, error/empty-state polish (LG-12 mobile half) | Desktop proof first; mobile is a follow-up.                                                     |
| Two-domain Workbench, Canvas persistence across refresh (LG-06)       | One domain is the proof; the second is breadth.                                                 |
| Memory retention 1/7/30-day and promotion approval (LG-09 full)      | Only tenant isolation and next-session continuity are needed; retention needs elapsed time.     |
| Full authorization negative suite (LG-04 full)                       | Cross-tenant read denial is the one negative the proof needs; the rest is V1 hardening.         |
| Dead CI unit-test step (G-27), typecheck/lint graduation             | Fix is one line and should happen, but it does not change what a viewer sees.                   |
| G-02 Personal Contextual Spine, G-05, G-07 naming, G-29 vocabulary  | Canon alignment, not demo-visible.                                                              |
| G-28 identity ADR                                                    | Write the ADR, but the proof only needs Neon Auth to work, which J1 shows.                      |
| Lane fast-forward, handoff/BRAIN refresh, write-lock                 | Hygiene. Do it, but after the receipts exist.                                                   |
| G-14 rotation completion                                             | Per E2E doctrine: only a confirmed-compromised credential on the demo path blocks the proof.    |

### 2.4 What counts as done

- A single evidence file `docs/evidence/<date>/yc-proof-<sha>.md` with one row per step J1–J6 and one per precondition P1–P8, each carrying command or URL, UTC time, exit code or status, and the response body or screenshot path.
- The same six steps performed twice on the same SHA (rehearsal in P8's environment, then production) with matching outcomes.
- Then, and only then, the release marker and handoff manifest the local-green ledger withholds (LG row 19).

---

## 3. Order of work

1. P1 (five minutes, a decision) → P2, P3, P4, P5 (the #778 close-out, in that order) → P6, P7.
2. P8 in parallel with the above; it is the long pole and it unblocks the local ledger's runtime gates (LG-02…LG-10) in the same stroke.
3. Rehearse J1–J6 against P8's environment from the demo SHA. Fix only what blocks a step. Record receipts as you go, not after.
4. Run J1–J6 on production. Record receipts.
5. Release marker + handoff manifest. Rename the local-green ledger's IDs to `LG-` and link both surveys from `docs/canonical/17-…` so there is one register.
6. Everything in 2.3, in register order.

## 4. Boundary

- The local-green ledger was read from `origin/v0/local-green@0b3f2ff`; its claims (14/14 verify, parity 0, 24 migrations, 401) were not re-run here.
- No production state was read. Preconditions P2–P7 are stated as unverified because nothing in-repo records them as done; if any has been done out of band, add the receipt and strike the row.
- "Founder-chosen domain" is deliberate: canon forbids defaulting to Account Success; the proof needs one domain, not a default.
