# Dependency floors made effective — fast-uri >=3.1.6, http-cache-semantics >=4.3.0

Date: 2026-10-04
Branch: pr291-depvuln (PR #291 head `devin/1791104765-dep-vuln-fasturi-hcs`)
Trace: SPINE-SEC

## What changed

PR #291 added CVE floors to `package.json#pnpm.overrides` (fast-uri >=3.1.6,
http-cache-semantics >=4.3.0 — CVE-2026-75975, CVE-2026-76172, CVE-2026-93748)
plus matching `overrides:` lines in `pnpm-lock.yaml`. The floors were **inert**:
the lock entries were hand-added without re-resolution and pnpm trusts existing
lock resolution, so `fast-uri@3.1.0` and `http-cache-semantics@4.2.0` kept
installing (verified: `pnpm why fast-uri` → 3.1.0 under ajv@8.18.0; store dirs
`fast-uri@3.1.0`, `http-cache-semantics@4.2.0`).

This change re-resolves the two packages through pnpm itself so the floors
actually apply. `package.json`/`pnpm-workspace.yaml` unchanged — only
`pnpm-lock.yaml` moved.

## Proof

- `pnpm update --depth Infinity fast-uri http-cache-semantics` — lock
  resolution now `fast-uri@3.1.6` / `http-cache-semantics@4.3.0`; old
  3.1.0 / 4.2.0 package+snapshot entries removed.
- Installed versions read from store paths: `fast-uri@3.1.6` OK,
  `http-cache-semantics@4.3.0` OK.
- `pnpm why fast-uri` — ajv@8.18.0 now resolves `fast-uri 3.1.6`
  (baseline: 3.1.0).
- `pnpm install --frozen-lockfile` — pass (lock ↔ manifest consistent; CI parity).
- Build baseline comparison — **0 new failures**:
  - PR HEAD (floors inert, before this change): failing = desktop,
    descope-mcp, docs, one-access-auth, projection-engine, service-projection,
    session-logs.
  - After floor activation: failing = the identical set;
    `Tasks: 42 successful, 48 total` in the desktop-excluded run.
    `@spineworkspace/web` builds OK (3.7 min).
- Unit tests: see "Unit tests" below.

## Unit tests

Command: `pnpm exec turbo test --continue` excluding store-service,
loader-service, integration-tests (the ci.yml known-debt set).

- After floor activation: `Tasks: 65 successful, 75 total`; failing =
  capability, conformance, descope-mcp, gateway, knowledge,
  mcp-connector, projection-engine#build, session-logs, web,
  workflow-service.
- Baseline (PR HEAD, floors inert): `Tasks: 67 successful, 75 total`;
  failing = the same set MINUS knowledge and workflow-service.
- The 2 deltas are load-induced flakes: both were single 5000ms timeouts
  on "reject request without x-tenant-id" handler tests; both suites pass
  on immediate idle rerun (`Tasks: 6 successful, 6 total`, no timeouts).
  Nothing in a URI-library/http-cache-library floor can affect those paths.
- Verdict: **0 new test failures** from the activation; the 8 shared
  failures are pre-existing/environment-bound (D1 binding, fetch, etc.).

## Boundary

- Floors only; no deployed runtime behavior; no environment touched.
- Pre-existing build reds unchanged and NOT introduced by this change:
  desktop (electron-vite@2.3.0 resolves against vite@8.0.16 from the repo's
  own vite floors — fails identically before and after) plus the six
  packages listed above. Full `turbo build` was already red on PR HEAD.
- pnpm 10.4.1 quirks recorded: the launcher warning "The pnpm field in
  package.json is no longer read" is noise — `package.json#pnpm.overrides`
  IS applied (empirically verified); `pnpm-workspace.yaml#overrides` is NOT
  read by 10.4.1 (do not migrate there until pnpm >=10.28).

## Trace

SPINE-SEC
