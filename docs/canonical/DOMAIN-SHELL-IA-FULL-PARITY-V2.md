# SpineWorkspace — Domain Shell IA Full-Parity v2 (Locked)

**Status:** Founder-locked · 2026-10-26
**Machine source of truth:** `packages/workbench-config/src/domain-shell-ia.ts` (`DOMAIN_SHELL_IA_VERSION = domain-shell-ia.v2-full-parity`)
**Tests:** `packages/workbench-config/src/domain-shell-ia.test.ts`

## Locked rules

1. **Blank-first:** Every domain `Dashboard`, My Work / My Team / My Organization view, and Canvas starts clean (no demo rows, fabricated metrics, or synthetic accounts).
2. **Zero thin domains:** All 13 domains share the same 5-layer anatomy as Account Success, with ≥22 My Work, exactly 5 My Team, ≥4 My Org, 5 domain canvases, and ≥4 Twin agents across 17 fixed Twin facets.
3. **Shared shell:** Home, Recents, Communications, Personal, Platform, Administration, Profile, Settings, top 8-mode bar, and Twin facet nav are identical; only Work / Team / Org / domain canvases / Twin bindings adapt by domain.

## Parity matrix (counts)

| Domain | My Work | My Team | My Org | Canvases | Agents |
| --- | ---: | ---: | ---: | ---: | ---: |
| Account Success | 24 | 5 | 4 | 5 | 4 |
| Technical Account Success | 23 | 5 | 4 | 5 | 4 |
| Sales | 24 | 5 | 4 | 5 | 4 |
| RevOps | 22 | 5 | 4 | 5 | 4 |
| Marketing | 23 | 5 | 4 | 5 | 4 |
| Content | 22 | 5 | 4 | 5 | 4 |
| Services | 22 | 5 | 4 | 5 | 4 |
| Support | 22 | 5 | 4 | 5 | 4 |
| Product & Engineering | 25 | 5 | 4 | 5 | 8 |
| Finance | 23 | 5 | 4 | 5 | 4 |
| Human Resources | 22 | 5 | 4 | 5 | 4 |
| Legal & Compliance | 22 | 5 | 4 | 5 | 4 |
| Founder & Business Ops | 24 | 5 | 5 | 5 | 8 |

Plus **12 shared blank canvas blueprints** and **17 My Twin facets** on every domain.

## Route grammar

- My Work: `/workspace/work/{domain}/{view}`
- My Team: `/workspace/work/{domain}/team/{view}`
- My Organization: `/workspace/work/{domain}/organization/{view}`
- Twin: `/workspace/twin?tab={facet}`
- Mode: `?mode=workbench|table|canvas|documents|graph|analytics|automations|twin`

## Boundary

This lock is IA + routing inventory. Runtime still requires Gateway view policy, L1 components, and authorized Spine context. Blank-first means empty authorized surfaces — not missing routes.
