# Marketing → Workspace sign-in: source-level closure (2026-10-10)

Scope: marketing links already present in `SpineInnovLabs/spinemarketing/main`; this feature branch changes only `apps/web`.

## Verified marketing source

- `lib/workspace-entry.ts` builds `https://app.spineworkspace.com/signup|login?next=...` and an optional `entry_domain`. Marketing entry hints request but do not authorize a projection.
- Product + Solutions hub → `/workspace/my-work`.
- Account Success → `/workspace/work/account-success/dashboard`.
- Founder Operations → `/workspace/work/founderops/company-overview`.
- Industry pages without a registered app projection (SaaS, Retail, Manufacturing, etc.) → `/workspace/my-work`.
- Marketing `scripts/verify-auth-entry.mjs` checks 88 exported links across 20 solutions. Test results are reported in that repo; they were not re-run here.

## Auth changes in this feature branch

- `marketing-entry.ts` centralizes the requested destination and validated `entry_domain` as **non-authoritative** hints, preserving them when crossing between Signup and Login.
- Signup defaults to My Work rather than mandatory `/onboarding`, and its login cross-link preserves `next`.
- Login preserves the requested destination and a valid `entry_domain`, with Founder Operations fallback targeting `company-overview`.
- No Descope project: both pages show an unavailable-identity state; neither redirects into onboarding or creates a fake logged-in session.
- Production proxy requires a session-presence guard even if Descope config is missing; onboarding cookie completion is not an entry gate.
- Descope credential validation and Gateway/Projection Canvas authority remain authoritative. Session exchange now provisions a verified identity without membership through the existing Gateway onboarding endpoint, then confirms the returned membership before issuing the app cookie. No tenant is supplied by the browser or bound in configuration.

## Local verification (2026-10-10, Cloud Agent)

| Gate | Result | Evidence |
|------|--------|----------|
| `apps/web` marketing-entry + proxy + post-auth vitest | **PASS** | 55 tests (4 marketing-entry, 45 proxy, 4 gateway proxy, 2 post-auth) |
| `apps/marketing` middleware + lens + workspace-entry vitest | **PASS** | 47 tests; `pnpm verify:auth-entry` (33 app-domain links for 15 public solutions + hubs) |
| `services/gateway` projection canvas scope | **PASS** | 13/13 |
| `packages/contracts` return-to normalization | **PASS** | return-to.test.ts |
| `apps/web` eslint (changed auth/shell files) | **PASS** | marketing-entry, proxy, workspace-shell |
| `apps/web` full `tsc --noEmit` | **FAIL (baseline)** | pre-existing errors in tasks-workbench, activate-handler, etc. — not introduced by this branch |
| OpenNext TEST build (`build:cf:test`) | **PASS (local)** | `OpenNext build complete` in `/opt/cursor/artifacts/web-build-cf-test.log`; no deploy |
| Session exchange calls gateway workspace provision | **PASS (unit)** | `settleAuthenticatedEntry` posts `{}` to `/api/v1/onboarding/workspace` and keeps `/workspace/my-work` when the gateway returns 503 |
| My Work host estate without onboarding gate | **PASS (unit)** | `HostEstatePanel` renders reported hosts only; empty and 401 states invent nothing |
| Canvas D1 read of canonical Spine rows | **PASS (unit)** | entity-assembler 4/4: current `payload`/`source_connector` row maps into the view with provenance; legacy `source`+`data` still reads; query is tenant-scoped and `valid_until IS NULL` |
| Account Success compose of that row | **PASS (unit)** | gateway `spine-canvas-read` 1/1: current tenant account only; `spine_read_path` `d1`; other tenant and `valid_until` row absent |
| `op:canvas` of that row | **PASS (fixture)** | gateway `spine-canvas-rpc` 1/1: session, membership, audience, then canvas payload contains Acme only. IdP client is a test double |
| Pipeline account write → D1 cache name | **PASS (unit)** | canonical-writer 13/13: Salesforce `Name` is stored as the cache `name`, with tenant, source, and `valid_until` null |
| Sectorize canonical write → canvas assembler | **PASS (unit)** | `sectorize-canvas-read` 1/1: `writeSectorizedCanonical` caches Acme for `tenant-from-principal`; assembler returns that row with salesforce/`001xx` and omits `tenant-other`. Neon client is a stub |
| Sectorize queue stage → canvas assembler | **PASS (unit)** | same file 2/2: a `stage: "sectorize"` queue message acks, writes the account, and the assembler returns Acme only. `@neondatabase/serverless` is mocked; `ENABLE_SIGNALS` is false |
| Analyze → sectorize for a Salesforce account | **PASS (unit)** | same file 3/3: payload `{ attributes.type: Account, Name, Id }` advances all eight stages and the assembler returns Acme / `001xx` for `tenant-from-principal` |
| Live Descope session + dynamic tenant provision | **BLOCKED** | no live IdP session minted in agent env |
| Connected-data E2E (managed provider) | **BLOCKED** | requires host-written managed connection |
| Monorepo `apps/marketing/scripts/verify-auth-entry.mjs` | **PASS** | mirrors external contract for in-repo solutions |
| External `spinemarketing` `verify-auth-entry.mjs` (88 links) | **NOT VERIFIED** | separate deploy; not re-run here |

Monorepo marketing alignment (this session): `apps/marketing` lens and apex auth redirects now target `https://app.spineworkspace.com/login|signup` with `next` (and `entry_domain` on lens doors). Legacy `WorkspaceShell` no longer blocks on `OnboardingFlow` when projection is unset — redirects to `/workspace/my-work`.

## Separate runtime gates (not claimed here)

1. Re-run full `apps/web` typecheck after unrelated backlog is cleared; run `build:cf:test` on TEST.
2. Build TEST worker and record deployed SHA, screenshots, actual Descope/social/SSO provider availability, secure session cookie and real tenant membership.
3. Verify login→My Work and permitted Account Success, Founder Operations, Sales, Finance destinations, including denied projection, new tenant provisioning/selection, logout/login and second-tenant DENY.
4. Verify only authorized HCE discovery reports; no host private capability or IdP login is mistaken for connection delegation.
5. Real connected source → Flow D authorization → Loader → Normalizer → Pipeline → Spine → Canvas RPC `op:canvas` → Workbench with provenance and freshness, then governed execution/read-back/reconciliation separately.

## Cloudflare Pages delivery

This change does **not** create, cut over, or claim a Cloudflare Pages deployment. `apps/web` currently uses OpenNext/Cloudflare Workers with authenticated SSR and service bindings; a static-only Pages migration would break server-side semantics. To use Pages, validate a separate Pages Functions/Worker-binding preview while keeping the existing Worker as application/BFF owner, with cookie, CSRF, origin, streaming, auth-cache, and rollback tests. Preserve existing production Workers and DNS until successful preview and explicit release approval.

## Product doctrine

Marketing and marketplace both converge on One Auth and the **same** Spine Workspace. Entry host/marketing links do not grant tenancy, projection scope, host tools, external provider credentials or canonical write authority. Discovery is asynchronous after authentication. IW Spine Tools MCP and IW Continuity Bridge remain separate interfaces sharing authority.

## Validation update (2026-10-11)

- New identities call `POST /api/v1/onboarding/workspace` with an empty body. The server re-reads `/api/v1/auth/me` and requires the same principal and provisioned membership before setting `iw_session`. Existing memberships do not create another tenant; multiple memberships stop with `tenant_selection_required`.
- Sign-in performs one automatic session exchange per credential. Denial and tenant-selection errors stop; temporary failures offer an explicit Retry. No identity substitution or automatic provisioning loop.
- 81 focused auth tests passed; scoped ESLint and whitespace checks passed. Cloudflare TEST OpenNext build completed. Its existing configuration skips TypeScript build errors: this is not a typecheck pass.
- Full web suite: 1,541 passed, 37 failed of 1,578 tests; two additional integration suites failed to load. Failures include projection/router mocks, memory/workbench fixtures, binding coverage, canonical work creation and Twin. Whole-app typecheck also fails outside the changed auth files. Release readiness is not claimed.
- Local real provisioning implementation with generated principals proved two distinct dynamic tenants, idempotent provisioning, membership separation and revoked-membership exclusion. This was an in-memory database proof, not real Descope authentication or cloud tenant creation.
- Fresh marketing HTTP checks verified header and body auth destinations on all 22 entry pages and HTTP 200 on 30 app auth URLs. No authenticated browser/Fabric readback was proven.
- No app production deployment, Pages migration or DNS changes. Existing PR branch retained remote marketing changes through `427af9b5`.

### Targeted environment follow-up

The two integration load failures were missing declared dependencies of services imported directly by Gateway tests. After frozen service dependency installation, both governed-hop integration suites passed all three tests. This targeted rerun does not change the earlier full-suite assertion failures. Hydrated Chromium checks on the built local app also confirmed signup/login cross-links preserve Account Success `next` and `entry_domain`.
