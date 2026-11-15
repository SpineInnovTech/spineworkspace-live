# iw-current branch landing — P0-C entry-to-continuity flow

Status: In progress
Trace: SPINE-AUTH → SPINE-UI → SPINE-PROJ → SPINE-VERIFY

## What this branch holds

Branch `iw-current`, 36 commits ahead of `main` (0 behind):

- `a9f3cb45c` → `c82450839`: 35 conventional commits delivering the P0-C
  entry-to-continuity flow — demo login with triple guard, Descope-based
  host authentication, deny-by-default AuthorityResolver, membership
  auto-provisioning, entry/onboarding funnel (entry → login → onboarding →
  workspace shell), canonical domain taxonomy with route-authority
  corrections, workbench component port, projection canvas/contextual
  blocks with contract tests, governed states + signals + OODA wiring,
  Sales Pipeline view on live Spine data, connections token-persistence
  layer, capability Host Capability Contract.
- `fa9ac445` ("Commit", reworded in this change): the working tip holding
  581 files (7457 insertions, 4871 deletions) accumulated across the
  session — dominated by `apps/web` (345 files: funnel redesign, spine
  self-organizing landing, workspace shell/twin panel, onboarding
  connectors step), `services/gateway` (29 files: spine-postgres store,
  vitest config, projection/twin-handoff updates, wrangler.toml with
  Hyperdrive binding), canonical docs, evidence, and a long tail of
  package/service updates. No `env/`, `dist/`, `node_modules/`, `.next/`,
  or `coverage/` paths in the diff.

## Security review of the tip's added lines

Secret-pattern scan on all 7457 added lines (keys `*_SECRET`, `*_KEY`,
`*_TOKEN`, `_PASSWORD`, `connectionString`, `api_key`):

- Three flagged assignments, all verified benign:
  1. `scripts/verify/gateway-substrate-live.sh` — reads
     `DEMO_AUTH_SECRET` from local `apps/web/.env.local` to sign a dev-only
     verification JWT (HS256, `demo-dev-only` issuer, 300s expiry). The
     value is never echoed, printed, or embedded; the script only uses it
     as an HMAC input.
  2. `connectionString: string;` — a TypeScript type declaration
     (Hyperdrive binding shape), no value.
  3. `new Client({ connectionString: hyperdrive.connectionString })` —
     reads the runtime-injected Hyperdrive binding, no literal value.
- No literal secrets, customer identifiers, or raw infra config in added
  lines. `.env.local` is untracked and was not committed.

`gateway.spineworkspace.com` appears in the verification script as a
verification target (checking the deployed gateway responds), not as an
agent-facing MCP surface — consistent with the frozen MCP estate rule.

## Commit hygiene

- Tip message reworded from the placeholder "Commit" to a conventional
  commit with full proof footer (this change). The 35 parent commits
  already carry conventional messages.
- Reword performed as an amend + force-with-lease push: the branch only
  matches its own `origin/iw-current` remote (verified
  `git branch -vv`), and the root `main` worktree is untouched, so the
  rewrite is contained to this branch's tip.
- `git diff --check` clean on the staged proof files.

## Required validation

- Proof: `pnpm run typecheck` (full monorepo, 61 tasks) — `@spineworkspace/twin-local` failed with 7 AI SDK v7 API-drift errors; fixed in `9558c748` (`maxOutputTokens`, `stopWhen: isStepCount(10)`, unused-`@ts-expect-error` removal) and now clean. `@spineworkspace/spine-schema` fails with 23 errors — all in test files, all pre-existing on `main` (verified: `git diff origin/main..HEAD -- packages/spine-schema` is a type-neutral 1-line email swap), so 0 new errors; disclosed as the honest baseline, not fixed here. Remaining 42 of 45 reachable tasks pass; ~16 packages skipped as dependents of the failing spine-schema.
- Proof: `pnpm exec vitest run src/catalog.test.ts` (twin-local) — 2/2 pass.
- Proof: `node scripts/check-commit-proof.mjs HEAD` — clean (2 verification entries) after the sibling fix commit.
- Proof: `node scripts/check-commit-proof.mjs fa9ac445` — invalid: subject lacks conventional prefix ("Commit"), no Proof entries, missing Boundary — repaired by rewording `fa9ac445` to the conventional commit below (amend + force-with-lease; branch matches only its own `origin/iw-current`; root `main` untouched).
- Proof: secret-pattern scan of `git diff c8245083..fa9ac445` added lines (7457 insertions) — 3 benign assignments (dev-only JWT-signing script read, Hyperdrive binding type + runtime-injected shape), 0 literal secrets; `.env.local` not committed.
- Boundary: no deployment performed (Customer Zero / Controlled Beta;
  deployment is a separate authorized step). Root `main` untouched. The
  Hyperdrive binding in `services/gateway/wrangler.toml` references
  binding id `61b606441e3946b59c8861154a315573` but runtime behavior of
  that binding is not proven by this change. R2 (documents) and
  Containers (sandboxes) substrate layers are design-scoped as
  layer requirements, not Cloudflare-specific products — no R2/Container
  changes are in this branch.
- Trace: SPINE-AUTH → SPINE-UI → SPINE-PROJ → SPINE-VERIFY.
