# Go-live handoff — 2026-12-05

Branch `fix/app-acceptance-gates`. Last local commit `392e2c184`. Builds 99–105 SUCCESSFUL; 106–108 in flight at handoff.

## Verified, do not re-derive

| Thing | Where |
| --- | --- |
| 6/6 apps independently compile and package | `docs/evidence/2026-12-04/independent-app-builds.md`, `docs/operations/app-acceptance-harness.md` |
| Docs gate required in CI, 24/24 | `apps/docs/lib/documentation-integrity.test.ts`; verified by builds 92–94 |
| 212 Gateway routes classified with file:line | `docs/operations/gateway-route-security-matrix.md` |
| 28 auth invariants through the real `worker.fetch` | `services/gateway/src/route-auth-invariants.test.ts` |
| Cross-tenant isolation, mutation-checked | `services/gateway/src/cross-tenant-isolation.test.ts` |
| Clerk rejection paths | `services/gateway/src/clerk-identity-verification.test.ts` |
| `/metrics/signals` operator-only via `platform_operators` | `4f45d557e`; `isActivePlatformOperator` now exported from `mcp-pool-management.ts` |
| Quota key ignores `x-user-id` | `565231af4` + regression test `3588f4dd3` |
| AI throttle fails closed when limiter absent/throws | `392e2c184` (UNPROVEN at route level — see below) |
| 84 hostnames owned, gated in CI | `config/deployments/host-ownership.json`, `scripts/validate/check-host-ownership.mjs` |
| SDK: 5 packages install + strict tsc + require from outside the monorepo | tarball test in `/tmp/consumer3`; defects fixed in `363954b20`, `778a0dcb9` |
| Dead-letter table in the D1 lane | `services/pipeline/migrations/0020_ops_dead_letters.sql` |
| ops-dlq cutover sequence | `docs/operations/ops-dlq-cutover-runbook.md` |

## Open work, in priority order

1. **`RATE_LIMITS` policy remainder.** Fail closed for credential issuance, connector/MCP execution, governed mutations and privileged operations; bounded fallback + telemetry for low-risk reads; 429 vs 503 elsewhere. Needs the route matrix as the map. Do **not** rush: a wrong edit here takes production down harder than today's fail-open.
2. **`392e2c184` is unproven at route level.** `/api/v1/brainstorm` hits a model-availability gate first (`{"error":"All AI models unavailable"}` 503), so the throttle's fail-closed branch is unreachable there in the local harness. Test `/api/v1/intelligence` or `/api/v1/cognitive/context-to-truth` instead. Three tests were written and **removed rather than weakened**.
3. **Session lifecycle** (P1) — journey test. Helpers that work: `buildEnv()`, `call()`, `api()`, `appToken({sub: USER_A, tenantId: TENANT_A, role})`, sqlite `d1()` with membership tables. Note: HS256 app tokens are **not** product sessions — routes needing a product session answer `401 product_session_required`.
4. **`/metrics/signals` response sanitization** — authorized now, but `recent_signals` / `hitl_pending` may carry tenant payloads an operator grant should not expose.
5. **Platform services verification**, **Lovable reconciliation** (see `docs/operations/console-reconciliation-shape.md` — 4 shared sections; not a migration), **Figma compatibility**, **legacy host transfer** (2 pending: `app.`, `business-intelligence.`).

## Blocked on humans — escalate, do not work around

- **Infisical**: machine identity → Viewer on `prod` in `iw-providers`. Blocks every Test deployment. Six apps packaged, zero deployed.
- **npm**: publication approval for 5 public + distribution decision for `session`, `workbench-config`, `workbench-platform-adapter`. Registry returns 404 for all five.
- **Delegation credits**: HTTP 402 killed P1/P4/P5/P7 as parallel work; do them in-session instead.

## Traps already paid for

- `apps/*/wrangler.jsonc` inside a block comment closes it early (`*/`). Write `apps/<app>/wrangler.jsonc`.
- Vitest collects Playwright specs unless `tests/**` is excluded (see `apps/marketing/vitest.config.mts`).
- OpenNext needs the dependency closure built first; `pnpm --filter <app> build:cf:test` alone fails.
- Pin `pnpm@10.4.1`; ambient 9.15 fails the frozen lockfile.
- Commit-proof gate requires literal `Boundary:` and a single `Evidence:` path.
