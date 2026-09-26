# SpineWorkspace Visual Design Spec

## Design Decision (2026-09-26)

**Option 1 (light Founder overview) as visual foundation.**
**Option 3's business-context hierarchy in the main canvas.**
**Option 2's queue/detail interaction when opening Work.**

## Information Hierarchy

Business priority → target and current state → what needs attention → accountable Work → prepared next step → evidence and outcome.

"Launch the customer pilot" belongs prominently in the main column, with the decision and its business consequence immediately below it.

## What to Keep from Each Direction

| Direction | Keep | Refine |
|-----------|------|--------|
| 1 · Business brief | Quiet sidebar, readable typography, clear decision card, scannable active Work | Business goal sits in right rail; evidence and review buttons duplicated |
| 2 · Focused Work queue | Selection beside detail, ownership, history, proposal attached to Work | Too dense for landing overview; use this interaction in either theme |
| 3 · Context-led decision | Goal → what changed → Work; explicit "Not executed" state | Dark sidebar and large blue Twin panel compete with business content |

## Refinements

1. **One primary review action per selected Work item.** Remove duplicate evidence lists and competing "Review plan" buttons. Keep Twin's contribution inside that Work context.
2. **Make governance states unambiguous.** "Prepared," "awaiting approval," "executed," and "verified" are distinct. Numbered proposals should not imply invitations happen before permission review.
3. **Keep the fixed navigation grammar.** Improve icons, spacing, and grouping; continue deriving Work views and visibility from the authorized profile.
4. **Keep sample data confined to previews and test fixtures.** The implemented screen needs one authoritative value, not copied illustration text.
5. **Design recovery alongside populated states.** Distinguish unavailable service, missing configuration, denied access, and genuinely empty Work. Offer the appropriate permitted next step—not sample content as a fallback.

## Known Code Issues to Fix

- Repeated grid icons: almost all internal links resolve to `Grid` in `apps/web/components/shell/ia-sidebar.tsx:54`
- Hardcoded health claims: "Synced," "12ms Latency," "18 Connected," "Auth: Verified" are literal footer text in `apps/web/components/shell/ia-app-shell.tsx:177`
- No recovery controls in projection error renderer at `apps/web/components/projections/projection-route-runtime.tsx:12`
- Existing light/dark token system at `apps/web/app/globals.css:1` — refine, don't replace
- Existing authorized rendering path: `loadProjectionRoute → ProjectionRouteRuntime → DomainViewShell` — retain

## Design Tokens

- **Primary accent**: Blue (#00A1E0 Salesforce blue from design-system tokens)
- **Background**: Light (#ffffff), subtle sections (#f8f9fa)
- **Text**: High contrast (#0f172a headings, #475569 body)
- **Status colors**: Green (verified/active), Yellow/amber (needs review), Red (at risk/blocked), Blue (in progress)
- **Typography**: Archivo (display + body), IBM Plex Mono (data labels)
- **Border radius**: 8px (from design-system tokens)
- **Spacing**: 8px grid

## Layout Structure

```
┌─────────────────────────────────────────────────────┐
│ Header: breadcrumb · search · timestamp · user      │
├────────┬──────────────────────────┬─────────────────┤
│        │ Business Context         │                 │
│ Sidebar│ (goal, what changed)     │ Work Detail     │
│        │                          │ (when selected) │
│        │ Needs your decision      │                 │
│        │ (primary action)         │ Twin prepared   │
│        │                          │                 │
│        │ Active Work              │ Evidence        │
│        │ (table)                  │                 │
│        │                          │ Work history    │
├────────┴──────────────────────────┴─────────────────┤
│ Footer: context you own · AI you rent · approval    │
└─────────────────────────────────────────────────────┘
```
