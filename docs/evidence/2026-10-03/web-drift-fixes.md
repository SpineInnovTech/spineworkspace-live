# Web drift fixes + discovery-registry decision

**Date:** 2026-10-03
**Status:** Proven locally
**Trace:** SPINE-UI · SPINE-PROJ · SPINE-ECO
**Branch:** `cursor/spine-context-query-6413`

## apps/web: 8 failures → 0 (1185/1185)

**Hosts single-domain fix** (`lib/projection-registry/hosts.ts`,
`hosts.test.ts`). The `integratewise→spineworkspace` rename collapsed the
corporate/product domain pair: `spineworkspace.com` and
`spineworkspace.com` are the same string, so the dual-domain tests
asserted both true and false for identical inputs — unsatisfiable under
any implementation. Fix, grounded in three sources (the file's own
comment listing the bare domain under the Company entry,
`resolveProjectionFromHost(apex) = null`, and the subdomain resolver
mapping apex to kind `canonical`): the apex is corporate, never a
projection surface; non-corporate labels are product. Tests rewritten to
the single-domain model. Reversible founder decision if the corporate
site should live elsewhere.

**Proxy annotate-only fix** (`proxy.ts`). Canon IA §7 requires the edge
proxy to annotate only — "does not redirect, rewrite, or block". The
implementation rewrote projection-subdomain roots to `/entry/*`. Removed
the rewrite block (plus the now-unused `ENTRY_PREFIX`); `/entry/*`
landings stay directly addressable. No test relied on the rewrite.

**Transport mock alignment**
(`components/projections/projection-transport.integration.test.tsx`). The
assembler introspects via `PRAGMA table_info` with `.all()` directly on
`prepare()`; the web mock was bind-only, so every read threw into the
fallback and returned []. Aligned to the engine's own `queryDatabase`
mock shape (prepare-level `all`/`first` + PRAGMA columns). Test intent
unchanged.

**Loader-message surfacing**
(`components/projections/projection-route-runtime.tsx`). The runtime
discarded the loader's per-cause messages for hardcoded copy. It now
surfaces `result.message` under the existing status names (Access
denied / View not found / Workspace view unavailable), preserving the
distinction between unknown view, authority mismatch, and Gateway
outage. No visual test references the old copy. Tests updated to the
current names plus message assertions.

**Frozen Platform test**
(`components/providers/department-provider.test.tsx`). The fixed sidebar
renders Platform from frozen `PLATFORM_ITEMS`, never from profile
items — the test's "Server Governance from profile" expectation
contradicted the frozen-sidebar doctrine. The test now asserts Common +
Work come from the profile, profile platform items are ignored, and the
frozen Platform section renders.

## discovery-tools: no change (owner decision recorded)

`services/mcp-connector` `discover_capabilities` crashes (`capabilities`
is undefined) because `config/capabilities/capability-registry.json` was
regenerated under a new contract (`semantic_capabilities[91]` with
nested `default_policy`/`candidate_routes`, no `keywords`, no
`defaults`). The 3 tests pin the old curated world and cannot pass
honestly against the new registry:

- `email.search` / `calendar.events.read` carry boilerplate descriptions
  with no customer/renewal signal — keyword derivation cannot match them
  without match-all theater.
- `attio`/`hubspot` are `disabled`/`dormant`, so `crm.account.update`
  can never show eligible `mcp_pool` candidates as the test requires.
- `finance.refund.issue` routes `stripe` as a connector, not as a
  disabled `mcp_pool` candidate.

Reconciling the discovery contract with the regenerated registry (or
restoring curated registry fields) is a G46 owner decision for a
dedicated change — not silently papered over here. The 3 failures
remain, still pre-existing and unrelated to runtime work.

## G46 status

Narrowed but open: R18 terminology sweep (186 hits, mostly generated
docs), mandatory canon link repair, and generator reproducibility still
require the dedicated reconciliation this evidence does not attempt.

## Proof

```text
pnpm --filter ./apps/web test
Test Files  44 passed (44)
Tests  1185 passed (1185)

pnpm --filter ./apps/web build
exit 0 — all routes compiled (Proxy middleware live)

pnpm --filter ./apps/web exec tsc --noEmit
4 errors, all pre-existing in the legacy AI route
(app/api/ai/chat/route.ts, lib/ai-bounded-context.ts — untouched by
this branch); zero errors in any file this branch modified
```

## Boundary

Local test proof only. The apex-corporate decision and the
discovery-registry reconciliation await founder/owner confirmation.
C00–C14 are not PRODUCTION PROVEN.
