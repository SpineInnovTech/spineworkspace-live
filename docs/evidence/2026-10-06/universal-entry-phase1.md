# Universal entry Phase 1: fresh-user path (TEST lane, 2026-10-06 ~08:40 IST)

Branch `feat/universal-entry-empty-state` (from `uat/p3kim-live-walk` `7a1775688`). Model and persona matrix:
`docs/product/universal-entry-model.md`. Machine-readable: `universal-entry-phase1.json`.

- gateway-test: `e239d047-bd80-4704-b32e-6523c67e0431` (first walk), then **`37e72d3e-2380-4279-b7e2-d98cf55e22ad`**
  (fix for a disturbed-stream 500 on the dashboard). context-fetch-test unchanged (`8b3cf339`).
- Descope P3KIm test-user sessions via the test OTP API (box only; no tokens printed or stored).

## Root causes of the observed 403/404 for a fresh user
| Symptom (before) | Cause | Fix |
| --- | --- | --- |
| profile 200 `forbidden_view`, compose 403 | `ProjectionProfileResolver.permitsView` treated an unmet `contextRequirement: active_entity` (no data yet) as a denial | Authorization evaluated separately; unmet context ⇒ `configured` + `emptyState: awaiting_context` |
| Context Assembly 404 `PROJECTION_NOT_FOUND` | no `tenant_view_registry` row for the tenant | Base Workbench `my-work` contract on onboarding; gateway maps the code to 200 empty state |
| Context Assembly 404 `ENTITY_NOT_ACCESSIBLE` | no anchor entity | gateway maps it to 200 empty state (same response for "missing" and "not yours": no leak) |
| dashboard 200 `[]` with no meaning | — | adds `workbench_state` + `next_actions` |

## Live results
| Persona | Run | Result |
| --- | --- | --- |
| demo owner `owner@demo-uat-acme.example` (`--persona demo`) | 37e72d3e | **11/11 PASS**: entry ⇒ resume, continuity Northwind; Work list 9 demo entities; Context Assembly Northwind + relationships; CZ 403 |
| `newuser+20261006024150@…` (`--persona new`) | 37e72d3e | **13/13 PASS**: resume, `unpopulated`; profile/compose/context 200 + state; Work created; My Work; context anchored on Work; CZ + demo tenant 403 |
| `fresh+20261006030935@…` first sign-in (`--persona new`) | e239d047 | 13/14: **decision=onboard**, non-member 400 `No tenant context` (no ids), onboarding 201 with Base Workbench, `new_workspace`, all Work surfaces 200, Work created and assembled; dashboard 500 (stream bug), fixed |
| same, re-run | 37e72d3e | **13/13 PASS** |

Test data created (TEST D1 only): tenants `tenant-u3kiryjfmyykj4hg8j87cjvh64zv` (fresh user) plus manual Work items in the two
fresh tenants; Base Workbench `my-work` rows for the two fresh tenants and (backfill) the demo tenant. Customer Zero is untouched.
