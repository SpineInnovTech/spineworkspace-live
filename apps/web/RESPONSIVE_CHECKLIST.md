# Responsive checklist (Rule 2 — Mobile-first)

Verify at **375px**, **768px**, and **1024px+** viewports. No horizontal scroll at any breakpoint.

## Breakpoints

- **Base (mobile):** 375px (e.g. iPhone SE)
- **Tablet:** 768px (`md:`)
- **Desktop:** 1024px+ (`lg:`)

## Touch targets (WCAG 2.1)

- Interactive elements (buttons, nav items, form controls): **minimum 44×44px** tap area.
- Primary CTAs and nav within thumb reach on mobile; optional bottom nav or sticky primary action.

## Key areas

| Area                   | 375px                                   | 768px                          | 1024px+         |
| ---------------------- | --------------------------------------- | ------------------------------ | --------------- |
| Workspace shell        | No horizontal scroll; sidebar as drawer | Sidebar visible or collapsible | Full layout     |
| Sidebar nav items      | min-h 44px                              | min-h 44px                     | min-h 44px      |
| Onboarding             | Single column; cards full width         | Same                           | max-w container |
| Buttons (primary/icon) | min 44×44px                             | min 44×44px                    | min 44×44px     |

## Implementation notes

- `use-mobile.ts`: 768px breakpoint for sidebar drawer vs inline.
- Root: `overflow-x: hidden` on `html` and `body` (index.css).
- Workspace: `min-w-0` on flex children to prevent overflow; main has `overflow-x-auto` for content-only scroll.
- Skip link: "Skip to main content" visible on keyboard focus; main content has `id="main-content"`.

## Testing

1. Chrome DevTools → device toolbar: iPhone SE (375×667), iPad (768×1024), responsive 1024×768.
2. Confirm no horizontal scroll (no overflow-x on viewport).
3. Tap/click nav and primary buttons; ensure hit area feels adequate (44px minimum).
