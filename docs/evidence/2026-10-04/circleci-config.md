# CircleCI gate + manual dev/test/prod release pipelines

Date: 2026-10-04
Branch: build/circleci-release-pipelines (also pushed to `circleci-project-setup` for the project's first pipeline)
Trace: SPINE-OPS

## What changed

`.circleci/config.yml` — the working CI/CD surface while GitHub Actions is
unusable for this org (Actions billing lock since 2026-07-22: every run dies
as `startup_failure` with zero jobs).

Three pipelines, one config:

1. **`ci` (automatic, every push/PR)** — the test gate:
   - Hard: deployment policy (`test:deployment-policy` + `check:deployment-policy`),
     frozen pnpm install (corepack, pnpm 10.4.1, cache keyed on pnpm-lock.yaml),
     build of all packages minus the known-red 6.
   - Soft (non-blocking, debt tracked inline): typecheck, lint, unit tests,
     architecture (R13 test-harness declaration debt), governed chain
     (capability + mcp-connector pre-existing test failures).
2. **`deploy-dev-test` (manual, parameterized)** — `deploy_component`
   (services|gateway|pages) × `deploy_environment` (dev|test) with
   `dry_run` default true; release guards reject invalid combos (services
   dev = intelligence|pipeline only — core profile dev is local-only per
   deploy-platform.sh; gateway is its own trust boundary).
3. **`deploy-prod` (manual)** — same validate → **manual approval hold**
   (`prod-hold` approval job) → publish; guards require CIRCLE_BRANCH=main +
   `confirm_production=true` + non-empty `test_release_evidence`.

Publish semantics mirror the GitHub workflows exactly:
- services: `release:check` then `release:deploy -- --environment … --service …`
- gateway: deployment-hash guard (`SKIP DEPLOY` respected), contract tests,
  smoke against gateway(.test).spineworkspace.com/health with
  `wrangler rollback` + deployment-record revert on failure
- pages: build web/marketing with NEXT_PUBLIC_* exported from VITE_*
  project env (matches deploy-cloudflare.yml:106-111), `wrangler pages
  deploy --project-name … --branch …` (prod=main, else env label)

Push-triggered publishing is impossible by construction — honors
`scripts/check-deployment-policy.mjs` (manual-only policy).

## Proof

- `circleci config validate .circleci/config.yml` — "is valid" (v2.1 CLI)
- All referenced scripts verified present in package.json:
  test:deployment-policy, check:deployment-policy, release:check,
  release:deploy, check:architecture, test:governed-chain,
  deploy:gateway:dev / deploy:intelligence:dev / deploy:pipeline:dev
- Hard-gate commands run locally on this SHA:
  - test:deployment-policy + check:deployment-policy — pass
  - the exact scoped build (6 known-red excluded) — **43/43 tasks green**
  - `pnpm install --frozen-lockfile` — pass (repeatedly, this branch)
- `packages/projection-engine/src/context/goal-context.test.ts:51` fixture
  passed `derived_from: ["entity:deal"]` against the local KPI provenance
  type `derived_from?: string` (all production writers write strings) —
  corrected to `"entity:deal"`; `projection-engine` build 5/5 and tests 5/5
  green after the fix. This removed projection-engine from the known-red set
  (it is a build dependency of gateway/web/context-fetch, so it must be green
  for the hard gate to pass).
- Rollback/smoke/exports byte-compared against .github/workflows/
  deploy-gateway.yml:135-136 and deploy-cloudflare.yml:106-111
- Baseline comparisons for every soft/dropped check (pre-existing on main):
  architecture = 1 violation (R13, gateway test harness);
  governed-chain = capability (4) + mcp-connector (2) failures;
  build known-red on main before this change = 7: desktop (electron-vite
  2.3.0 ↔ vite 8.0.16), descope-mcp, docs, one-access-auth, projection-engine
  (fixed here via the fixture type correction), service-projection, session-logs — identical before/after the dep-floor activation
  (docs/evidence/2026-10-04/dep-floors-fast-uri-hcs.md)

## Boundary

- Config only — no CircleCI project env vars set, no pipeline executed on
  CircleCI yet (first pipeline expected from `circleci-project-setup`).
- No deploy performed; release pipelines default `dry_run=true`.
- The CircleCI auto-generated config on `circleci-project-setup`
  (npm-based, `workspace:*` incompatible, no gates/releases) is replaced
  by this one.
- Known-red debt stays red in the repo; only its gate impact changes
  (soft until fixed, promotion path documented inline).

## Trace

SPINE-OPS
