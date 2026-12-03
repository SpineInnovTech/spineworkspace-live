# SpineWorkspace Cross-Agent Continuity Handoff

> **Canonical Contract:** [`docs/canon/DEVELOPMENT-AGENT-CONTINUITY.md`](../canon/DEVELOPMENT-AGENT-CONTINUITY.md)
> **Read Command:** `pnpm continuity:read` · **Write Command:** `pnpm continuity:handoff`

## 1. Session Provenance

- **Last Active Host:** `hermes`
- **Timestamp (UTC):** `2026-12-03T11:08:08.438Z`
- **Branch:** `feat/verification-attestations`
- **HEAD Commit SHA:** `28e3579bb9113f4dda83ee30bb5a63a0c08fe005`
- **Supermemory Container Tag:** `spineworkspace`

## 2. Goal Completed

Fixed three defects on the live surface and attached the Business Intelligence host. Onboarding host no longer drops a visitor into My Work after sign-in (it now returns them to /onboarding/welcome); connector disconnect authenticates against the canonical workspace session instead of Supabase; the onboarding step suite is green after its mock was given useRouter and its expectations aligned to the seven-segment contract. business-intelligence.spineworkspace.com was a parked blackhole (proxied AAAA 100::, HTTP 522); the placeholder record was deleted and the host attached to spineworkspace-web with its own certificate, so it now answers 307 instead of timing out.

## 3. Architectural & Implementation Decisions

- Hosts follow the tool, not sentiment: Netlify carries the seven shared apps and the domain Workbenches; Cloudflare keeps Gateway, services, MCP and storage. - Identity has exactly one authority in code: Clerk via One Auth (ADR-2026-12-02-04), Neon transitional. Supabase may hold data, never principals. - A subdomain-only rule is now test-enforced for every domain app (services must be subdomains of spineworkspace.com, unique, never the frozen platform console host). - apps/platform remains frozen as a release target (ADR-2026-11-26-02 section 4). - Only not-measured may render an em dash; never a zero where no contract exists.

## 4. Verification Gates Executed

release:check 0 FAIL. packages/workbench-config 285/285 tests, tsc clean. apps/web onboarding 14/14 tests. Connector disconnect 3/3 tests. Live reads: business-intelligence.spineworkspace.com 307 to /workspace/my-work then /login; cs.spineworkspace.com 200 serving the Account Success app with /login and /dashboard; fabric.spineworkspace.com 200 but out-of-band.

## 5. Open Items & Next Steps for the Next Host Agent

1) spineworkspace-web was last modified 2026-11-24, while host-based entry (apps/web/lib/root-entry.ts) landed 2026-12-02. Production therefore predates the feature: business-intelligence.spineworkspace.com resolves to /workspace/my-work rather than /workspace/work/business-intelligence/dashboard. Code is correct; the Worker needs a release through Bitbucket Pipelines. 2) Bitbucket still has no working lane: APIKEY 401 under both schemes and no authorised SSH key; the generated public key is awaiting approval in Bitbucket settings. 3) A duplicate fabric Worker deployed out-of-band still exists alongside the Netlify site that serves the same app; retire or reconcile it. 4) G1-G12 remains blocked on a Clerk test identity. 5) The 52 binding-unsupported console placeholders still need a product scope decision.
