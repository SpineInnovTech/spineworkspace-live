# Platform publish-readiness: corrected scope for the 2026-11-04 pass

Date: 2026-11-04. Status: accepted, in progress.

A draft "Publish the SpineWorkspace Platform" prompt (7 steps plus a "Done means" bar)
was written against this repository without the 2026-11-02 hosting decision in view.
Its step 3 asked to deploy the ~44 Cloudflare backend services to Vercel — the literal
alternative that [`docs/plans/2026-11-02-vercel-full-stack-migration-plan.md`](2026-11-02-vercel-full-stack-migration-plan.md)
records as "not selected or approved for implementation." Asked directly, the answer
confirmed keeping the hybrid described in
[`docs/operations/vercel-services.md`](../operations/vercel-services.md) and declined
to re-open the migration.

## What stays fixed

- Cloudflare Workers remain the backend runtime for all ~42 services, with D1, KV, R2,
  Queues, Durable Objects and Hyperdrive untouched.
- Neon Auth remains the product login authority — see
  [`ADR-2026-11-03-01-neon-auth-is-product-login.md`](../canonical/adr/ADR-2026-11-03-01-neon-auth-is-product-login.md)
  (Accepted 2026-11-04).
- Vercel hosts the private `apps/vercel-gateway` transport and `apps/marketing` exactly
  as described in `docs/operations/vercel-services.md`. No service's runtime or storage
  moves. `apps/web` is no longer a Vercel-hosted surface — see the architecture decision
  immediately below.

## Architecture decision (2026-11-04): the monorepo becomes the headless platform

Confirmed directly in this pass. It supersedes the app-consolidation premise in
[`2026-11-02-app-consolidation-feature-ledger.md`](2026-11-02-app-consolidation-feature-ledger.md),
which had `apps/web` as the consolidation *destination*.

- `apps/web` (the ~70-screen workbench monolith) is **dismantled and removed**. Domain
  workbenches become independent Lovable apps that consume `@spineworkspace/sdk`.
- The monorepo keeps `services/` (Cloudflare Workers), `packages/` (SDKs, schemas,
  contracts), `infra/` + `migrations/`, and only these apps: `apps/one-access-console`,
  `apps/platform-console`, `apps/mcp-servers`, `apps/vercel-gateway`.
- Competing login code (Clerk, Descope) unifies into `services/one-access` (OneAuth).

Two consequences for the steps below:

1. **Step 2's `apps/web` work is transitional.** The Clerk→Neon Auth migration is correct
   and keeps the workbench running until extraction, but it is not the durable auth
   consolidation — that lands in `services/one-access`.
2. **Step 5's freeze target is the Gateway, not `apps/web`.** Freezing
   `apps/web/app/api`'s 110 handlers would freeze a surface being deleted. The frozen
   contract is Gateway `/api/v1/*` plus the exact `@spineworkspace/sdk` methods that wrap
   it.

## What this pass actually delivers, mapped to the original 7 steps

| # | Original ask | Corrected scope delivered here |
| --- | --- | --- |
| 1 | Import and build cleanly | Repo already imported; the CI package-exclusion issue from older notes was already fixed in PR #780 → #785. Verified, not redone. |
| 2 | One authoritative sign-in system | Adopted the already-drafted `ADR-2026-11-03-01` (Accepted here) instead of re-deciding it. A full blast-radius audit found 6 live `@clerk/nextjs` call sites in `apps/web` (not the 3 an earlier estimate recorded) plus one dead file; all migrated to Neon Auth / the gateway-validated session, the dead file removed, the dependency dropped. `clerk-auth.ts` already carried its Deprecated header from before this pass (PR #626); `descope-auth.ts` / `descope-callback.ts` did not and now do — not deletion, the ADR sequences that to after the YC proof. Two reconciliation questions this surfaced (whether `descope-callback.ts`'s actual outbound-OAuth purpose fits the ADR's host-credential scope, and whether every `mapDescopePrincipal` caller already satisfies it) are recorded open in G-28, not resolved here. |
| 3 | Deploy backend services to Vercel | **Corrected.** Kept the accepted hybrid; verified the existing `apps/vercel-gateway` forwarding transport instead of migrating any service's runtime or storage. |
| 4 | Publish the SDK | `@spineworkspace/sdk` (1.1.0) confirmed publish-ready via `pack:check`. `@spineworkspace/gateway-sdk` brought to the same standard (real build, filled metadata). Actual `npm publish` is blocked on a team-shared, publish-capable npm credential, not on code. |
| 5 | Freeze the API contract | **Retargeted.** The frozen surface is Gateway `/api/v1/*` plus the exact `@spineworkspace/sdk` method wrapping each endpoint — the contract an independent Lovable workbench consumes. `apps/web/app/api`'s 110 handlers are treated as departing legacy, not frozen; they are inventoried only as a migration checklist for whoever takes the workbench. |
| 6 | Fix critical/high Dependabot alerts | **Blocked on credentials.** `gh api .../dependabot/alerts` returns `403 Resource not accessible by integration` — the available `GH_TOKEN` lacks Dependabot-alert read scope. The root `package.json` `pnpm.overrides` block is already extensive (~90 entries: esbuild, undici, tar, vite, ws, next, zod, …), so the mechanical part is largely done; the remaining work needs a token with `security_events` (or repo Dependabot-alert read) to diff against live alerts. |
| 7 | Test org and user | Read-only reachability check against `https://gateway.spineworkspace.com`: `/health` → 200, `/api/v1/platform` → 200, `/api/v1/platform/packages` → 200, **`/health/ready` → 503 (degraded)**. No new tenant/user seeding; `request-context.ts:27` untouched. See the readiness blocker below. |

## Open blocker found in this pass: `hub-controller` fails its readiness probe

`GET /health/ready` returns **503 / `status: "degraded"`**. Seven of eight probed
services are healthy (connector 51 ms, pipeline 206 ms, intelligence 249 ms, knowledge
93 ms, bff 85 ms, webhook-ingress 45 ms, folder-watcher 27 ms). The failure is
`hub-controller` → **HTTP 404**.

Cause: `services/gateway/src/index.ts:2055` probes `HUB_CONTROLLER`, and
`probeService` (`services/gateway/src/lib/resilience.ts:176-197`) sends
`GET http://internal/health` to every binding. The `HUB_CONTROLLER` binding maps to the
Worker `hub-controller-api` (`index.ts:647`), which returns 404 on `/health`. There is
no `services/hub-controller` in this repo, so the Worker is deployed from elsewhere and
either lacks a `/health` route or is not the Worker the binding expects.

Effect: `/health/ready` can never return 200 while this holds, so any readiness gate
(load balancer, deploy check, uptime monitor) that depends on it stays red. Not fixed
here — the service is outside this repo. Needs either a `/health` route on
`hub-controller-api`, a corrected binding target, or removal of the probe if the service
is retired.

## Explicit non-goals

- No Cloudflare→Vercel service migration, no storage substrate change.
- No production deploy (`wrangler deploy --confirm-production` or equivalent).
- No actual `npm publish` execution.
- No new tenant/user seeding; no edit to `request-context.ts:27`.
- No app dismantling executed in this pass. The 2026-11-04 architecture decision above
  settles *what* leaves (`apps/web` plus the customer-facing workbenches) and *what*
  stays, but the actual removal is a separate, larger effort. The 2026-11-02 ledger is
  marked superseded rather than rewritten.
- No attempt at the full 25-gate go-live checklist — a separate, larger effort already
  tracked elsewhere.

## References

- [`docs/operations/vercel-services.md`](../operations/vercel-services.md) — the accepted
  hybrid hosting architecture.
- [`docs/plans/2026-11-02-vercel-full-stack-migration-plan.md`](2026-11-02-vercel-full-stack-migration-plan.md) —
  the explicitly rejected alternative.
- [`docs/canonical/adr/ADR-2026-11-03-01-neon-auth-is-product-login.md`](../canonical/adr/ADR-2026-11-03-01-neon-auth-is-product-login.md) —
  the auth decision adopted here.
- [`docs/canonical/17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md`](../canonical/17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md)
  (G-28) — updated to reflect the ADR's acceptance.
