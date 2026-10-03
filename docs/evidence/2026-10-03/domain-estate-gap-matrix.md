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
| 1 | ~~Work region Canvas / Skills / Agents / Workflows / Twin-OODA not rendered~~ | — | **Closed:** `WorkRegionSlots` composes non-empty slots; OODA bar mounts when controls > 0. Governed execute still separate |
| 2 | ~~Thin/missing L1 views for TAS, content, book-of-records~~ | — | **Closed:** all three rich; brandstore stays donor-adapters |
| 3 | ~~`apps/platform` Platform children ≠ live routes~~ | — | **Closed:** `sidebar-nav.ts` + section resolvers |
| 4 | ~~Backend compose/authorize focus Work projections~~ | — | **Closed for focus:** ADAPTIVE_TO_LEGACY covers content/productengineering/HR/legal/personal/founderops; alias-aware `matchesTrustedDepartment`; compose tests for sales / account-success / content / TAS / book-of-records. Remaining: Canvas/Skills/Agents/Twin-OODA slots + full estate certify |
| 5 | Web Interface Guidelines + composition patterns on shell + domain views | Med | Guideline pass on `ia-sidebar` + domain workbenches |
| 6 | DNS / distinct deploys for auth, connector, mcp, marketplace, admin | Med | Deploy + wildcard verify (IA §8) |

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
