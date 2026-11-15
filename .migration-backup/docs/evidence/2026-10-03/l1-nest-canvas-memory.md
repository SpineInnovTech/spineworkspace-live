# L1 nest-under-parent + Canvas/Memory first-class Work slots

**Date:** 2026-10-03  
**Branch:** `cursor/multi-domain-estate-6413`  
**Trace:** SPINE-UI · SPINE-PROJ · SPINE-MEM · SPINE-TWIN

## What changed

1. **Thin / missing Work hosts** now resolve L1 views via nest-under-parent:
   - `humanresources` → People workbench + bizops Human Resources
   - `legal` → Legal workbench + Legal Compliance
   - `ops` → Ops workbench + it-admin systems suite
   - `founderops` / `founder` → decision workbench + Founder Ops / CEO / COO / Strategy
   - `product` → Product Engineering L1
   - `business-intelligence` → BI / metrics / data-sources
   - `campaigns` → marketing campaign suite
   - `knowledge-management` → KM + knowledge base
   - `brandstore` remains donor-adapters (intentional)

2. **`PROJECTION_TO_DOMAIN`** + `getRuntimeDomainView` resolve estate projection ids
   and view path basenames onto runtime L1 maps.

3. **`WorkRegionSlots`** always exposes **Views · Canvas · Memory**; Skills /
   Agents / Workflows / Twin OODA remain declaration-gated. Memory slot names
   org memory (governed), user memory (personal boundary), and work continuity.

## Proof commands (run in this session)

See commit footer / CHANGELOG after validation.

## Boundary

- Nest reuses parent L1 components — not net-new department schemas.
- Memory slot is orientation + continuity grammar; not a live org_memory browser.
- Brandstore stays donor; founder TARGET vs alias taxonomy still open.
- No DNS / prod deploy.
