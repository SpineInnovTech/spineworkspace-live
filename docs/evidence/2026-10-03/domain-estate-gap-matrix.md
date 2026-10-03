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
| 1 | ~~Work region Canvas / Skills / Agents / Workflows / Twin-OODA not rendered~~ | — | **Closed:** Views+Canvas+Memory always; agentic slots when profile declares |
| 2 | ~~Thin/missing L1 views for TAS, content, book-of-records~~ | — | **Closed:** nest-under-parent for HR/Legal/Ops/Founder*/Product/BI/Campaigns/KM |
| 3 | ~~`apps/platform` Platform children ≠ live routes~~ | — | **Closed:** `sidebar-nav.ts` + section resolvers |
| 4 | ~~Backend compose/authorize Work projections~~ | — | **Closed:** full estate compose/authorize incl. brandstore (116 tests) |
| 5 | ~~Focus design-qa + L1 not mounted on Work routes~~ | — | **Closed:** guidelines + L1 preference in `WorkRegionSlots` |
| 6 | ~~`parseEntryHostname` alias hints ≠ `HOST_TO_PROJECTION`~~ | — | **Closed:** hint = `estateProjectionIdForLabel` |
| 7 | ~~Governed propose from Work Skills/Agents/Workflows slots~~ | — | **Closed:** BindingSlot + mock invoke `pending_approval` |
| 8 | ~~L1 depth uneven / Canvas+Memory not first-class~~ | — | **Closed:** inventory 21 rich/nest · Memory continuity previews + Platform/Personal links |
| 8b | Formal vision gate | Med | Desktop DOM/causality five closed (8/8 retest). Multi-bp + vision API + human walkthrough remain — see `vision-gate-desktop-smoke.md` |
| 9 | DNS / distinct deploys for auth, connector, mcp, marketplace, admin | Med | **Deploy fabric locked:** CF Workers + Static Assets + Edge BFF (`services/workbench`, ADR-2026-10-03-01). Readiness documented; **no prod deploy** until instructed |
| 9b | Wire `apps/web` Next build → Workbench Static Assets (OpenNext/vinext eval) | Med | **Eval Proven locally:** OpenNext/vinext preferred; sync script landed; adapter install + wrangler preview still pending |
| 10 | Founder lock if TARGET primaries (`businessops`/`service`) should replace estate aliases | Contract | Current estate: aliases → `operations` / `support` |
| 11 | Governed execute after propose | Med | Approve → Hermes remains Govern hard-gate (intentional) |
| 12 | Brandstore | Low | Stays donor-adapters until founder reclassifies |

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
