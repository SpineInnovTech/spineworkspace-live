# Gateway and One Auth — measured baseline (Goal 4)

Measured on `fix/app-acceptance-gates` before changing anything, because the goal is to close gaps in an existing implementation, not to
build a second one.

## Size

| Metric | Value |
| --- | --- |
| `/api/v1/*` route literals in `src/index.ts` | **208** |
| test files under `services/gateway/src` | **168** |
| source files referencing `tenant` | 115 |
| source files referencing `CLERK` | 5 |
| source files referencing `handoff` | 10 |

This is a large, well-tested service. Any claim that authentication "needs building" would be false.

## Coverage by capability — from test files mentioning each concern

| Capability | Test files | Reading |
| --- | --- | --- |
| Tenant binding / resolution | **143** | heavily exercised |
| Role mapping | 100 | heavily exercised |
| Connector authorization | 59 | well covered |
| Session lifecycle | 46 | well covered |
| MCP | 26 | present |
| Handoff (cross-app entry) | 11 | present |
| Onboarding | 10 | present |
| Isolation (general) | 8 | thin |
| **Clerk identity verification** | **2** | **the weakest link** |
| Cross-tenant / outsider rejection | 4–6 named files | thin but real |

## What that means

The Gateway is strong precisely where most systems are weak — tenant, role, connector and session — and thin exactly where the accepted
architecture puts the new weight: **Clerk identity verification has two test files against 143 for tenants.** Since ADR-2026-12-02-04 makes
Clerk the canonical provider and `apps/one-auth` no longer exists, that asymmetry is the gap to close first, not the tenancy model.

Two named files do exercise the security negative that matters most — `external-workspace.test.ts` and
`workbench-governed-path.proof.integration.test.ts` (cross-tenant, wrong-tenant). They are the seed for the isolation suite, not a
substitute for it.

## Order of work

1. **Clerk verification tests** — valid identity accepted, invalid/expired/foreign-issuer token rejected, and the mapping from verified
   identity to tenant explicit. This is the acceptance row with the least evidence.
2. **Cross-tenant rejection suite** — extend the two existing files into per-capability negatives: a valid identity from tenant A must fail
   on tenant B's resources for reads, projections, connector calls and MCP discovery.
3. **MCP Pool isolation** — 26 files mention MCP, but discovery scoped per organization is the claim; it needs a negative test.
4. **Session lifecycle** — 46 files exist; verify creation, expiry, refresh and revocation as one journey rather than as unit fragments.

## Honest boundary

Everything above is **source and test inventory**. No Gateway was started, no identity was minted, and no live Clerk instance was contacted.
Simulated-identity tests will prove the contract locally; they cannot prove live Clerk acceptance, which needs provisioned identities and
deployment access.

## Not to be rebuilt

`apps/one-auth` does not exist and must not return. Clerk server and webhook secrets stay in the Gateway. Consuming applications must not
receive them.
