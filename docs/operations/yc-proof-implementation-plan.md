# YC minimal proof — implementation plan

- **Status:** ACTIVE (started 2026-11-03)
- **Inputs:** [`docs/evidence/2026-11-03/yc-minimal-proof.md`](../evidence/2026-11-03/yc-minimal-proof.md) (definition, preconditions P1–P8, journey J1–J6), [`gap-analysis.md`](../evidence/2026-11-03/gap-analysis.md), register entries G-26–G-29.
- **Receipts land in:** [`docs/evidence/2026-11-03/yc-proof-receipts.md`](../evidence/2026-11-03/yc-proof-receipts.md). A row is not done until it has a receipt.
- **Rule:** fix only what blocks a journey step. Everything else is Track D and waits.

## Tracks

| Track | Scope | Who can do it | Exit criterion |
| --- | --- | --- | --- |
| **A — Decide** | P1: name the demo SHA and the lane it comes from. G-26: say whether `main`-first is intentional for the V1 window. Choose the demo domain. | Founder | One line each in the receipts file, signed with a date. |
| **B — Close out PR #778 and align release identity** | P2 apply `0012` to prod D1 → P3 register OAuth client scopes → P4 deploy gateway + connector from the demo SHA through CI (record version IDs + rollback) → P5 point Vercel prod at the same SHA and re-read it. | Ops (needs Cloudflare, CircleCI, Vercel access) | Gate 1 PASS and gate 13 reachable in `go-live-checklist.md`; each step has SHA, UTC time and receipt. |
| **C — Rehearsal environment and journey** | P8 dev Neon branch as the non-prod `SPINE_DATABASE_URL`/Hyperdrive target; P6 one provider credential; P7 two tenants. Then J1–J6 in rehearsal, then in production. | Ops + whoever drives the demo | Two full J1–J6 passes on the same SHA with matching outcomes, receipts for all twelve rows. |
| **D — Repo hygiene (done from source, no live access)** | G-27 CI filter; G-29 rename; G-28 ADR (Proposed); stale write-lock; handoff refresh; receipts/runbook scaffolding; register corrections. | Any agent | PR #780 green on CircleCI gate + GH hard gates; unit-test job produces a real pass/fail count. |

Tracks A, B and C are sequential (A → B → C). Track D runs alongside and is this PR.

## Track D — what was done in PR #780

| Item | Change | Why it is safe |
| --- | --- | --- |
| G-27 | `.github/workflows/ci.yml`: removed the three `--filter` exclusions naming packages that no longer exist (`@spineworkspace/act`, `spineworkspace-normalizer-service`, `@spineworkspace/think`). | Turbo aborted on the first missing name; removing them lets the job run. The three remaining exclusions resolve to real packages. The job stays non-blocking. |
| G-29 (corrected) | `packages/contracts/src/platform/twin-workbench.ts` → `ai-workbench.ts`; barrel line updated; header comment updated. No identifier changed. | Investigation showed the file's exports (`TwinGoal`, `WorkbenchSurface`, `AuthorizedWorkbenchContext`, …) are imported by 15 files via the barrel. Deleting would have broken `apps/web`. The gap was the file name encoding the superseded model, not dead code. Both evidence docs and the register entry are corrected. |
| G-28 | `docs/canonical/adr/ADR-2026-11-03-01-neon-auth-is-product-login.md`, **Proposed**. | Records the 2026-11-01/02 release decision so the next agent does not re-litigate it; names the retirement path for `clerk-auth.ts` and the compatibility scope for Descope. Decision stays with the founder. |
| Write-lock | `.agent-lock/active-writer.json` → released (no active writer). | The 2026-09-18 devin-cli lock covered paths that 29 commits have since modified; it no longer describes reality. |
| Handoff | `docs/continuity/LATEST-HANDOFF.md` rewritten for `696a650a` + PR #780. | Previous handoff was 2026-10-26; ~20 PRs since. |
| Receipts + runbook | `docs/evidence/2026-11-03/yc-proof-receipts.md` with P1–P8 and J1–J6 rows empty; rehearsal-environment runbook section. | Gives Tracks A–C a single place to write; nothing is pre-filled as done. |

## Explicitly not done in Track D (and why)

| Item | Reason |
| --- | --- |
| Remove `tenantId === "iw-customer-zero"` in `apps/mcp-servers/src/gateway/request-context.ts:27` | It decides the `customerzero` access profile for the tenant most likely to be the demo tenant. Changing it the week of the proof risks demoting Customer Zero to `external` (read-only). The correct fix — derive the profile from membership/claims — is a design change; it stays in the register as a defect with this note. |
| P2–P7 | Require production Cloudflare/CircleCI/Vercel/Neon mutations; must be done by someone with those credentials and recorded in the receipts file. |
| Lane fast-forward (`dev`/`staging` → `main`) | Remote mutation on shared lanes; waits for Track A's decision. |
| Typecheck/lint graduation to hard gates | Needs the debt baseline the revived test job will produce first. |

## Correction logged 2026-11-03 (this session, after Track D merged)

P8's runbook assumed the v0-connected Neon integration (`Store_NEON_PROJECT_ID`) was the production Business Context Spine project and could be branched directly. Checked via `GetOrRequestIntegration`: its live schema is `neon_auth.*` + one `ai_context` table — a separate auth-only database. The real target is the raw `SPINE_DATABASE_URL` env var, whose host does not match the production host recorded in release.md on 2026-11-01. Neither host has been re-verified. This blocks P8 until the founder picks an access path (asked via AskUserQuestions this session, answer to be recorded here and in the receipts file). Full detail in the receipts file's P8 section.

## Order of operations from here

1. Founder completes Track A (three lines).
2. Ops runs Track B in order P2 → P3 → P4 → P5, writing receipts as each lands.
3. Ops creates the P8 Neon branch and the two tenants; records P6.
4. Driver rehearses J1–J6 against P8, fixes only blockers, then repeats on production.
5. Release marker and handoff manifest; retarget PR #780 per the lane decision.
