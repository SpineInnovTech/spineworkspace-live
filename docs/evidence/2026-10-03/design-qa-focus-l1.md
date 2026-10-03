# Evidence — Design QA focus L1 + shell (guidelines)

**Date:** 2026-10-03  
**Branch:** `cursor/multi-domain-estate-6413`  
**Scope:** Web Interface Guidelines micro-pass on focus Work surfaces + shell (preserve design system; no redesign)

## Surfaces touched

| Surface | File | Changes |
| --- | --- | --- |
| Content Articles | `apps/web/components/l1/content/content-views.tsx` | `text-pretty`, search `name`/`autoComplete`/`spellCheck`, placeholder ellipsis, `focus-visible`, decorative `aria-hidden`, loading `aria-live`, empty `role="status"` |
| Content Calendar | same | same pattern + `<time dateTime>` |
| TAC Accounts / Integration health / Escalations | `apps/web/components/l1/technical-account-success/tac-views.tsx` | same guidelines pattern |
| Book of Records empty | `apps/web/components/l1/book-of-records/records-surface.tsx` | `text-pretty`, `role="status"`, icon `aria-hidden` |
| Mobile nav overlay | `apps/web/components/shell/ia-app-shell.tsx` | overlay is a `<button>` with `aria-label="Close navigation overlay"` |
| Work Views slot | `apps/web/components/projections/work-region-slots.tsx` | Prefer `getRuntimeDomainView` L1 rich views over `DomainViewShell` when registered |
| Local mock gateway | `.cursor/mock-gateway.mjs` | Focus view profiles (articles/calendar/accounts/…) + stop compose tenant drift so authorityMatches passes |

## Proof

```text
pnpm --filter ./apps/web exec vitest run \
  components/shell/ia-sidebar.test.tsx \
  components/shell/ia-app-shell.test.tsx \
  components/projections/work-region-slots.test.tsx
→ 3 files / 7 tests pass
```

Manual (localhost + mock gateway): content/articles, content/calendar, technical-account-success/accounts render L1 headings, view-local search ellipsis placeholders, and honest empty states.

Artifacts:
- `/opt/cursor/artifacts/design-qa-vitest.log`
- `/opt/cursor/artifacts/design-qa-content-articles.webp`
- `/opt/cursor/artifacts/design-qa-content-calendar.webp`
- `/opt/cursor/artifacts/design-qa-tac-accounts.webp`

## Boundary (not proven)

- Full estate L1 audit beyond content / TAS / BoR / shell
- Formal vision/visual release gate
- DNS / distinct host deploys
- Governed execute from Work slots
- Composition refactor of boolean-prop components (out of scope; preserve system)

## Trace

`SPINE-UI` · `SPINE-PROJ`
