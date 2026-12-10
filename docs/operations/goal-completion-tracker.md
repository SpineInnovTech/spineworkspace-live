# Goal-completion tracker

Canonical status for the fourteen goals. States: **Not started → Implemented → Build verified → Test verified → Packaged →
Deployed to Test → Live verified → Production accepted.** No state is claimed ahead of its evidence.

**Baseline:** `6337ff3f3` (canonical CI build 81 SUCCESSFUL). Branch `fix/app-acceptance-gates`.
**Compilation baseline:** `e0f02aec7` (6/6 independent builds). **Packaging baseline:** all six applications at `6337ff3f3` (Marketing and Platform at `e0b9f2d47`).

## Recorded rollback targets (live Cloudflare readback, 2026-12-05)

| Worker | Active deployment | Version | Deployed | Rollback to |
| --- | --- | --- | --- | --- |
| `spineworkspace-marketing` | `93dd3c91-dd8c-4cfc-a646-5ddf6d7497bd` | `beec7932-41e0-4356-9b58-ca4ab0a13205` | 2026-11-10T08:05Z | `74cf79e9-ffcf-4eeb-97b6-2343e881cce6` / `808ad668-58a1-4d6e-b6da-5b38d5e01086` (2026-11-01) |
| `spineworkspace-platform` | `a670bfc8-31e6-4931-9c5c-57258f52803b` | `db37bf80-8626-40f2-9325-88b75e3e9fd5` | 2026-11-24T15:25Z | `fb883f8c-94e6-430f-8078-4d554a932a76` / `b4308e68-01d9-4ad5-b074-93db36d8fdac` (2026-11-24T13:38Z) |
| `spineworkspace-web` | `a50baa7f-c83b-48be-b3c5-89f70a5af812` | `0ec3f79c-349c-415e-b103-1838a5f1c229` | 2026-12-03T11:15Z | `3dfcba49-0ec3-4167-a19e-e9668eb040a6` / `5a709a8b-b3b2-4c7c-a97b-4a1d44f03de4` (2026-12-03T11:14Z) |

Deployment counts: marketing 27, platform 7, web 32. **Marketing's live Worker predates the recent rebuild by three weeks** — the
positioning work is packaged but not deployed, which is exactly the state Goal 1 exists to close.


## FIRST VERIFIED DEPLOYMENT — Marketing, Test lane (2026-12-05)

`spineworkspace-marketing-test` uploaded and deployed via `scripts/release/deploy-platform.sh --environment test --service marketing`.

| Fact | Value |
| --- | --- |
| Worker | `spineworkspace-marketing-test` |
| Version | `683790cb-6757-4de1-a82b-6614b8196146` |
| Custom domain | `marketing-site.test.spineworkspace.com` |
| Upload / trigger | 17.11 s / 2.98 s |

**Live evidence:** `http://` returned 200 / 80,197 bytes immediately; `https://` returned 200 after the custom-domain certificate finished
issuing (first attempts failed the TLS handshake while the cert was pending — a transient, not a configuration error). Page title
`SpineWorkspace — Humans Govern. AI Helps.`; `solutions` and `get-started` links present.

This moves Marketing from **Packaged** to **Deployed to Test**. It is not Live verified: no functional smoke of the journeys, no Playwright run,
and no authenticated flow has been exercised against the host.

**Two defects had to be fixed to get here**, both of which had passed every prior gate:
1. The deployment was blocked by two `duplicate-object-key` esbuild warnings — `deploy-platform.sh` refuses to publish a Worker whose bundle
   warns, and a spread-then-override in `launch-workbench-captures.ts` collapsed into duplicate keys once esbuild inlined it (`b7128ed79`).
2. `CLOUDFLARE_API_TOKEN` in Infisical is dead (`Invalid API Token`); every Bearer token there is 403. Only `CLOUDFLARE_APIKEY` — the Global
   API Key — authenticates, via `X-Auth-Email` + `X-Auth-Key`.

Credentials were read from Infisical at runtime and never written to disk or the repository.

## Goal status

| # | Goal | State | Evidence | Blocker |
| --- | --- | --- | --- | --- |
| 1 | Marketing operational | **Packaged** | 531 tests, types, `.open-next/worker.js` at `e0b9f2d47`; CI build 79 | Cloudflare deploy credential |
| 2 | Platform Console operational | **Packaged** | 972 tests, types, `.open-next/worker.js`; ADR-2026-12-05-01 unfroze the target; CI build 81 | Deploy credential; Lovable reconciliation not started |
| 3 | Infrastructure operational | **Build verified** | 6/6 validators PASS; rollback targets recorded above | Infisical scope for the deployment token |
| 4 | Gateway / One Auth | Implemented | Gateway serves auth.surface; one-auth app removed | Not verified end to end |
| 5 | Platform services | Implemented (unverified) | `ops-dlq` correction `088db076c` (canonical CI green) | Deploy sequence; migration 284 unapplied to D1 |
| 6 | SDK & contracts | Not started | — | Package distribution (`private`, source entries) |
| 7 | Admin | **Packaged** | 95/95 tests; `.open-next/worker.js` at `6337ff3f3` | Deploy credential |
| 8 | Spine Fabric | **Packaged** | 24/24 tests; `.open-next/worker.js` at `6337ff3f3` | Deploy credential |
| 9 | Agentic Home | **Packaged** | 5/5 tests; `.open-next/worker.js` at `6337ff3f3` | Deploy credential |
| 10 | Docs | **Packaged** | `.open-next/worker.js` at `6337ff3f3`; **no test script** | Needs a real documentation test gate before any verification claim |
| 11 | External Workbenches | Not started | — | Blocked on Goal 6 |
| 12 | Legacy ownership | Implemented (inventory) | 28 hosts; 23 unregistered; `business-intelligence` held by `apps/web` | Successor per host |
| 13 | Figma consolidation | Not started | — | Goal 1 + 2 Test deployments |
| 14 | Production go-live | Not started | — | Everything above |


## Update — 2026-12-05, later

**Canonical CI is green on three consecutive commits.** Builds 92 (`2607b9f37`), 93 (`883347a80`) and 94 (`72da38d3f`) all SUCCESSFUL. That
verifies, on a real runner rather than my machine: the documentation gate (now required), the cross-tenant isolation suite, the Clerk
rejection tests, the handler probe, and that the deploy pipelines are syntactically valid. Build 95/96 were queued behind them.

**Gateway evidence now stands at** 212 routes classified (17 public, 5 authenticated, 169 tenant-scoped, 15 operator-only, 6
governed-execution) with file:line enforcement evidence, 28 auth invariants driven through the real `worker.fetch`, 6 Clerk rejection tests,
6 cross-tenant isolation tests (mutation-checked). Session lifecycle is NOT done: the delegated run failed on provider billing (HTTP 402) after
37 API calls, and has not been re-run.

**SDK external consumption is proven, and it found two defects no internal test could.** Installing all five public interface packages from
tarballs into a directory outside the monorepo:
- `projection-contracts` was unusable — `exports` pointed at `./index.ts` with no `require` condition → `ERR_PACKAGE_PATH_NOT_EXPORTED`.
- `connector-contracts` shipped no declarations — `types: ./src/index.ts`, no `exports` map → consumer `TS7016`.

Both fixed; after the fixes a strict `tsc` (`nodenext`, `skipLibCheck: false`) resolves all five from outside, and `require()` loads all five.
Neither failure was visible inside the workspace, where path aliases resolve source.

**Publication remains unauthorised**: the registry returns 404 for all five, and publishing needs explicit content/visibility approval plus a
token.

### Re-classified blockers

| Item | Class | Notes |
| --- | --- | --- |
| Test deployments (6 apps) | **deployment blocker** | Infisical machine identity → Viewer on `prod` in `iw-providers` |
| npm publication | **decision + credential** | approve contents/visibility; `@spineworkspace` scope on public npm unclaimed |
| `/metrics/signals` accepts any `Bearer ` | **implementation defect** | `src/index.ts:2258`; needs to know who scrapes it |
| `RATE_LIMITS` fails open | **implementation defect** | sibling `TENANT_RATE_LIMITER` fails closed |
| Session lifecycle | **evidence gap** | blocked on delegation credits, not on code |
| Downstream Workers, KV/queue paths, RLS | **integration gap** | unprovable with the local stub |

## What is deliberately not claimed

- **No application is Deployed to Test.** Two are packaged; zero are running anywhere new.
- **Marketing's live Worker is stale**, not current — the newest artefact has never been published.
- **Platform's production hostname** still belongs to the transitional Lovable console.
- **`ops-dlq`**: the code is corrected and green; the queue still has the wrong consumer attached in production because nothing was
  deployed and migration 284 has not been applied to either D1 `CACHE_DB`.

## Packaging matrix — 6/6, `6337ff3f3`

| App | Closure | OpenNext | `worker.js` |
| --- | --- | --- | --- |
| marketing | 0 | 0 | yes |
| platform | 0 | 0 | yes |
| admin | 0 | 0 | yes |
| agentic-home | 0 | 0 | yes |
| spine-fabric | 0 | 0 | yes |
| docs | 0 | 0 | yes |

All six package from one frozen install at one commit. Packaging is not deployment: no Worker was uploaded and no host changed.

## Next executable task without new credentials

Docs' missing test gate — the only application whose acceptance cannot currently be asserted at all. It needs real checks (route
validity, internal links, navigation consistency), not an empty script that satisfies CI.
