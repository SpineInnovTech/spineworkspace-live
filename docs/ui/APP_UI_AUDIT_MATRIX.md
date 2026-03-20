# App UI Audit Matrix

This audit covers the full `apps/web` product UI against one target: the enterprise brand system already introduced in the repo. The exhaustive route and component manifest lives in [apps/web/src/lib/ui-audit-manifest.ts](/Users/nirmal/Github/integratewise-live/apps/web/src/lib/ui-audit-manifest.ts).

## Canonical Target

- Public pages and product shell should resolve to the token system in [app.css](/Users/nirmal/Github/integratewise-live/apps/web/src/app.css)
- Public-site layouts should come from [components/site](/Users/nirmal/Github/integratewise-live/apps/web/src/components/site)
- Shared primitives should come from [components/ui](/Users/nirmal/Github/integratewise-live/apps/web/src/components/ui)
- Workspace navigation and domain accents should resolve from [workspace-config.ts](/Users/nirmal/Github/integratewise-live/apps/web/src/components/workspace/workspace-config.ts)

## Branch Matrix

| Segment | Role | Status | Action |
| --- | --- | --- | --- |
| `components/site` | canonical public-site system | keep | continue building on this branch |
| `components/landing` | older landing branch | replace | migrate remaining routed pages to `components/site` |
| `components/marketing-site` | separate marketing branch | replace | retire after `/problem` and `/:pageId` are migrated |
| `components/auth` | runtime auth | restyle | align forms and empty states to enterprise tokens |
| `components/onboarding` | runtime onboarding | restyle | keep `OnboardingFlow`, retire old duplicate flow |
| `components/workspace` | runtime shell | restyle | make shell and nav canonical |
| `components/domains` | domain runtime modules | restyle | remove local emerald/slate hardcoding |
| `components/personal` | older personal module branch | retire | not in the live routed app today |
| `components/cognitive` | L2 overlays | restyle | inherit canonical shell tokens |
| `components/views` | mixed shared and older views | restyle | migrate to route-owned modules and canonical primitives |
| `components/ui` | primitive layer | keep | expand instead of bypassing |
| `components/legacy-engine` | dormant prototype branch | retire | remove from repo |

## Shared Primitive Matrix

The table below audits every shared UI primitive currently under `components/ui`.

| Primitive | Status | Notes |
| --- | --- | --- |
| `accordion.tsx` | keep | retain as enterprise primitive |
| `alert-dialog.tsx` | keep | retain as enterprise primitive |
| `alert.tsx` | keep | retain as enterprise primitive |
| `aspect-ratio.tsx` | keep | retain as enterprise primitive |
| `avatar.tsx` | keep | retain as enterprise primitive |
| `badge.tsx` | keep | already tuned to the brand system |
| `breadcrumb.tsx` | keep | retain as enterprise primitive |
| `button-group.tsx` | keep | retain as enterprise primitive |
| `button.tsx` | keep | already tuned to the brand system |
| `calendar.tsx` | keep | retain as enterprise primitive |
| `card.tsx` | keep | already tuned to the brand system |
| `carousel.tsx` | keep | retain as enterprise primitive |
| `chart.tsx` | keep | retain as enterprise primitive |
| `checkbox.tsx` | keep | retain as enterprise primitive |
| `collapsible.tsx` | keep | retain as enterprise primitive |
| `command.tsx` | keep | retain as enterprise primitive |
| `context-menu.tsx` | keep | retain as enterprise primitive |
| `dialog.tsx` | keep | retain as enterprise primitive |
| `drawer.tsx` | keep | retain as enterprise primitive |
| `dropdown-menu.tsx` | keep | retain as enterprise primitive |
| `empty-state.tsx` | keep | canonical empty state |
| `empty.tsx` | retire | consolidate on `empty-state.tsx` |
| `field.tsx` | keep | retain as enterprise primitive |
| `form.tsx` | keep | retain as enterprise primitive |
| `hover-card.tsx` | keep | retain as enterprise primitive |
| `input-group.tsx` | keep | retain as enterprise primitive |
| `input-otp.tsx` | keep | retain as enterprise primitive |
| `input.tsx` | keep | retain as enterprise primitive |
| `item.tsx` | keep | retain as enterprise primitive |
| `kbd.tsx` | keep | retain as enterprise primitive |
| `label.tsx` | keep | retain as enterprise primitive |
| `lazy-image.tsx` | keep | retain as enterprise primitive |
| `loading-states.tsx` | keep | canonical loading states |
| `menubar.tsx` | keep | retain as enterprise primitive |
| `navigation-menu.tsx` | keep | retain as enterprise primitive |
| `pagination.tsx` | keep | retain as enterprise primitive |
| `popover.tsx` | keep | retain as enterprise primitive |
| `progress.tsx` | keep | already tuned to the brand system |
| `radio-group.tsx` | keep | retain as enterprise primitive |
| `resizable.tsx` | keep | retain as enterprise primitive |
| `scroll-area.tsx` | keep | retain as enterprise primitive |
| `select.tsx` | keep | retain as enterprise primitive |
| `separator.tsx` | keep | retain as enterprise primitive |
| `sheet.tsx` | keep | retain as enterprise primitive |
| `sidebar.tsx` | keep | retain as enterprise primitive |
| `skeleton.tsx` | keep | retain as enterprise primitive |
| `slider.tsx` | keep | retain as enterprise primitive |
| `sonner.tsx` | keep | retain as enterprise primitive |
| `spinner.tsx` | retire | consolidate on `loading-states.tsx` |
| `switch.tsx` | keep | retain as enterprise primitive |
| `table.tsx` | keep | retain as enterprise primitive |
| `tabs.tsx` | keep | retain as enterprise primitive |
| `textarea.tsx` | keep | retain as enterprise primitive |
| `toggle-group.tsx` | keep | retain as enterprise primitive |
| `toggle.tsx` | keep | retain as enterprise primitive |
| `tooltip.tsx` | keep | retain as enterprise primitive |
| `use-mobile.ts` | keep | retain as enterprise primitive |
| `utils.ts` | keep | retain as enterprise primitive |

## Workstream Execution

| Workstream | Scope | Current state | Implementation direction |
| --- | --- | --- | --- |
| A | public pages + marketing shell | split across `site`, `landing`, and `marketing-site` | finish migration to `components/site` |
| B | auth, onboarding, loader, OAuth callback | runtime path is correct, visuals still mixed | keep routes, align all states to enterprise shell |
| C | workspace shell, left nav, command/search, notifications, settings | shell is live but still carried dark legacy styling | normalize shell tokens and domain theme metadata |
| D | domain and personal runtime modules | highest concentration of local color overrides | replace page-level hardcoded accents with canonical primitives |
| E | shared primitives and overlays | primitive layer is mostly solid | force pages to consume primitives instead of local overrides |
| F | stale branches | several dead branches still in repo | remove once replacements are confirmed live |

## Immediate Retirement Items

- [pages/landing/SignupPage.tsx](/Users/nirmal/Github/integratewise-live/apps/web/src/pages/landing/SignupPage.tsx)
- [onboarding-flow-new.tsx](/Users/nirmal/Github/integratewise-live/apps/web/src/components/onboarding/onboarding-flow-new.tsx)
- [components/legacy-engine](/Users/nirmal/Github/integratewise-live/apps/web/src/components/legacy-engine)
- [components/landing/v2](/Users/nirmal/Github/integratewise-live/apps/web/src/components/landing/v2)
- [components/landing/v3](/Users/nirmal/Github/integratewise-live/apps/web/src/components/landing/v3)

## Live Debt That Still Needs UI Replacement

- Public routes still backed by `components/landing/*` and `components/marketing-site/*`
- Domain runtime modules with direct `text-emerald-*`, raw hex colors, or dark glass panels
- Personal module branch under `components/personal/*`, which is not the current runtime source
- Mixed shared views under `components/views/*` that should either move into the route-owned module registries or be retired
