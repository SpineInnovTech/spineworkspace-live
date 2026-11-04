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
- Vercel hosts `apps/web`, `apps/marketing`, and the private `apps/vercel-gateway`
  transport exactly as described in `docs/operations/vercel-services.md`. No service's
  runtime or storage moves.

## What this pass actually delivers, mapped to the original 7 steps

| # | Original ask | Corrected scope delivered here |
| --- | --- | --- |
| 1 | Import and build cleanly | Repo already imported; the CI package-exclusion issue from older notes was already fixed in PR #780 → #785. Verified, not redone. |
| 2 | One authoritative sign-in system | Adopted the already-drafted `ADR-2026-11-03-01` (Accepted here) instead of re-deciding it. A full blast-radius audit found 6 live `@clerk/nextjs` call sites in `apps/web` (not the 3 an earlier estimate recorded) plus one dead file; all migrated to Neon Auth / the gateway-validated session, the dead file removed, the dependency dropped. `clerk-auth.ts` already carried its Deprecated header from before this pass (PR #626); `descope-auth.ts` / `descope-callback.ts` did not and now do — not deletion, the ADR sequences that to after the YC proof. Two reconciliation questions this surfaced (whether `descope-callback.ts`'s actual outbound-OAuth purpose fits the ADR's host-credential scope, and whether every `mapDescopePrincipal` caller already satisfies it) are recorded open in G-28, not resolved here. |
| 3 | Deploy backend services to Vercel | **Corrected.** Kept the accepted hybrid; verified the existing `apps/vercel-gateway` forwarding transport instead of migrating any service's runtime or storage. |
| 4 | Publish the SDK | `@spineworkspace/sdk` (1.1.0) confirmed publish-ready via `pack:check`. `@spineworkspace/gateway-sdk` brought to the same standard (real build, filled metadata). Actual `npm publish` is blocked on a team-shared, publish-capable npm credential, not on code. |
| 5 | Freeze the API contract | `apps/web/app/api`'s 110 handlers inventoried against `packages/contracts` types and the exact `@spineworkspace/sdk` method that covers each, as a precise reference for future workbench wiring. |
| 6 | Fix critical/high Dependabot alerts | Pulled live alert data rather than trusting the draft's numbers, extended the existing `package.json` overrides block; major zod/vite bumps validated or explicitly deferred with a recorded reason. |
| 7 | Test org and user | Documented the existing `QA_TEST_EMAIL` / `QA_TEST_PASSWORD` and `iw-customer-zero` tenant; read-only reachability check only. No new tenant/user seeding — a prior handoff explicitly asked that this wait for the separate YC-proof track. |

## Explicit non-goals

- No Cloudflare→Vercel service migration, no storage substrate change.
- No production deploy (`wrangler deploy --confirm-production` or equivalent).
- No actual `npm publish` execution.
- No new tenant/user seeding; no edit to `request-context.ts:27`.
- No app consolidation (16→9-10 apps) and no attempt at the full 25-gate go-live
  checklist — both are separate, larger efforts already tracked elsewhere.

## References

- [`docs/operations/vercel-services.md`](../operations/vercel-services.md) — the accepted
  hybrid hosting architecture.
- [`docs/plans/2026-11-02-vercel-full-stack-migration-plan.md`](2026-11-02-vercel-full-stack-migration-plan.md) —
  the explicitly rejected alternative.
- [`docs/canonical/adr/ADR-2026-11-03-01-neon-auth-is-product-login.md`](../canonical/adr/ADR-2026-11-03-01-neon-auth-is-product-login.md) —
  the auth decision adopted here.
- [`docs/canonical/17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md`](../canonical/17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md)
  (G-28) — updated to reflect the ADR's acceptance.
