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
| Platform/Admin sidebar → doctrine routes | `sidebar-nav.ts` + IA sidebar (Connected Ecosystem, Plan & Usage) |
| L1 rich for TAS / content / book-of-records | Multi-view L1 + route/runtime registries |
| Backend compose/authorize (focus) | ADAPTIVE_TO_LEGACY + alias authorize + compose tests |
| Work region IA §5 slots | `WorkRegionSlots` + shell `WorkspaceOODABar` |
| Focus design-qa + L1 wire | Guidelines on content/TAS/BoR/shell; Views prefer `getRuntimeDomainView` |
| Alias host hint normalize | `parseEntryHostname` → `estateProjectionIdForLabel` (`service`→`support`, …) |
| `brandstore` | Work projection via donor-adapters (intentional) |

## Inventory snapshot

| Class | Count |
| --- | --- |
| Work projections | 22 |
| Work aliases | 4 |
| Common control | 12 |
| Internal | 5 |
| L1 rich | 21 |
| L1 thin | 0 |
| L1 missing | 0 |
| Donor adapters | 1 (`brandstore`) |

## Gaps to 100% (ranked)

| # | Gap | Blast | Next seam |
| --- | --- | --- | --- |
| 1 | ~~Work region Canvas / Skills / Agents / Workflows / Twin-OODA not rendered~~ | — | **Closed:** slot composition + OODA bar. Governed execute still open |
| 2 | ~~Thin/missing L1 views for TAS, content, book-of-records~~ | — | **Closed:** all three rich; brandstore stays donor-adapters |
| 3 | ~~`apps/platform` Platform children ≠ live routes~~ | — | **Closed:** `sidebar-nav.ts` + section resolvers |
| 4 | ~~Backend compose/authorize focus Work projections~~ | — | **Closed:** full estate compose/authorize certify (canonical + aliases) |
| 5 | ~~Focus design-qa + L1 not mounted on Work routes~~ | — | **Closed:** guidelines + L1 preference in `WorkRegionSlots` |
| 6 | ~~`parseEntryHostname` alias hints ≠ `HOST_TO_PROJECTION`~~ | — | **Closed:** hint = `estateProjectionIdForLabel` |
| 7 | ~~Governed propose from Work Skills/Agents/Workflows slots~~ | — | **Closed:** `BindingSlot` → workbench capabilities invoke (`pending_approval`) |
| 8 | Broader L1 guidelines + formal vision gate | Med | marketing/bizops/PE focus-visible landed; vision gate still open |
| 8b | L1 depth uneven vs Work-ideology (clean work state) | Med | Inventory: `l1-views-by-external-subdomain.md` — 13 rich / 3 thin / 6 missing-L1; deepen HR/Legal/Founder + promote BI/campaigns/KM/product/founder L1 or lock nest-under-parent |
| 9 | DNS / distinct deploys for auth, connector, mcp, marketplace, admin | Med | Readiness documented; **no prod deploy** until instructed |
| 10 | Founder lock if TARGET primaries (`businessops`/`service`) should replace estate aliases | Contract | Current estate: aliases → `operations` / `support` |

**Note:** Earlier audit subagent inventory (thin L1, missing BoR, Plan & Usage absent, Work slots Not yet) is **stale** relative to this branch — re-run `scripts/audit-domain-estate.mjs --write`.

## Commands

```bash
node --experimental-strip-types scripts/audit-domain-estate.mjs --write
pnpm --filter @spineworkspace/workbench-config exec vitest run src/domain-estate.test.ts src/sidebar-nav.test.ts
pnpm --filter ./apps/web exec vitest run lib/projection-registry/hosts.test.ts components/shell/ia-sidebar.test.tsx
```

## Boundary

Does not invent IW Nango connectors. Hostname remains non-authoritative.
Does not flip brandstore to reserved-internal (conflicts with live donor registry).
Book of Records L1 views render honest empty states until Spine compose hydrates live entities.
