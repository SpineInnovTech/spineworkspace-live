# Domain estate — gap matrix toward 100%

**Date:** 2026-10-03  
**Branch direction:** multi-subdomain SpineWorkspace (external + common + internal)  
**SSOT:** `packages/workbench-config/src/domain-estate.ts`  
**Audit:** `docs/evidence/2026-10-03/domain-estate-audit.json`

## Locked (this change)

| Layer | Status |
| --- | --- |
| Founder estate inventory (work / alias / common / internal / corporate) | Bound in `domain-estate.ts` |
| Fixed sidebar grammar (7 primaries + children lists) | Bound; matches UI-DOCTRINE |
| `entry-hosts` + web `hosts.ts` derive from estate | Drift closed for reserved + projection labels |
| `onboarding` / `portfolio` reserved | Aligned (were missing from web hosts) |
| `brandstore` | Work projection (IW-owned); not reserved control |

## Inventory snapshot

| Class | Count |
| --- | --- |
| Work projections | 22 |
| Work aliases | 4 |
| Common control | 12 |
| Internal | 5 |
| L1 rich | 18 |
| L1 thin | 2 (`technical-account-success`, `content`) |
| L1 missing | 1 (`book-of-records`) |
| Donor adapters | 1 (`brandstore`) |

## Gaps to 100% (ranked)

| # | Gap | Blast | Next seam |
| --- | --- | --- | --- |
| 1 | Work region Canvas / Skills / Agents / Workflows / Twin-OODA not rendered | High | ProjectionRouteRuntime slots per IA §5 |
| 2 | Thin/missing L1 views for TAS, content, book-of-records | High | Expand L1 view manifests + workbench surfaces |
| 3 | ~~`apps/platform` Platform children ≠ live routes~~ | — | **Closed:** `sidebar-nav.ts` maps PLATFORM/ADMIN grammar → shell hrefs + controlPlanePath; IA sidebar uses Connected Ecosystem + Plan & Usage |
| 4 | Backend compose/authorize every work projection end-to-end | High | Gateway projection profile + Spine compose per host |
| 5 | Web Interface Guidelines + composition patterns on shell + domain views | Med | Guideline pass on `ia-sidebar` + domain workbenches |
| 6 | DNS / distinct deploys for auth, connector, mcp, marketplace, admin | Med | Deploy + wildcard verify (IA §8) |

## Commands

```bash
node --experimental-strip-types scripts/audit-domain-estate.mjs --write
pnpm --filter @spineworkspace/workbench-config exec vitest run src/domain-estate.test.ts
pnpm --filter ./apps/web exec vitest run lib/projection-registry/hosts.test.ts
```

## Boundary

Does not invent IW Nango connectors. Hostname remains non-authoritative.
Does not flip brandstore to reserved-internal (conflicts with live donor registry).
