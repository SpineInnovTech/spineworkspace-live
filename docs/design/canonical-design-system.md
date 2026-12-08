# Canonical design system — Marketing and Spine Platform

Status: adopted for this frontend programme (2026-12-08). This file resolves the three design
languages currently on disk into one implementation authority. It is a decision record, not a new
token source.

## 1. Authority order

| Layer                       | Authority                                                             | Role                                                                                              |
| --------------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Implementation              | `packages/design-system/src/foundation/tokens.css` + primitives       | The only values product code may consume.                                                         |
| Platform appearance         | `[data-iw-appearance="enterprise"]` on `apps/platform/app/layout.tsx` | IBM Plex, enterprise shell, 4px geometry, WCAG-adjusted palette (Figma Make Design Language v2).  |
| Shared workspace appearance | `[data-iw-appearance="workspace"]`                                    | Founder ADR-2026-12-02-02 palette (`#0176D3` / `#032D60` / `#EAF4FF`) for surfaces that adopt it. |
| Marketing                   | Default tokens + marketing components                                 | Public visual language; its own tokens, not the console's.                                        |
| UX Pilot frames             | `docs/design/master-design-freeze/`, `docs/design/ux-pilot-imports/`  | Presentation reference only. Raw frame values never enter product code.                           |
| Figma Make "Spine Platform" | `docs/design/figma-make/`                                             | Historical source for the enterprise appearance; not a runtime authority.                         |

## 2. Canonical Platform tokens (enterprise appearance)

| Semantic                         | Token                                                         | Value                             |
| -------------------------------- | ------------------------------------------------------------- | --------------------------------- |
| Canvas / sunken                  | `--iw-bg-primary`, `--iw-bg-sunken`                           | `#F5F6F7` / `#EEF0F2`             |
| Card / raised                    | `--iw-bg-card`                                                | `#FFFFFF`                         |
| Border / strong                  | `--iw-border`, `--iw-border-strong`                           | `#D5DADD` / `#A9B4BE`             |
| Text primary / secondary / muted | `--iw-text-primary`, `--iw-text-secondary`, `--iw-text-muted` | `#1D2D3E` / `#475E75` / `#53687E` |
| Primary / hover                  | `--iw-primary`, `--iw-primary-hover`                          | `#0070F2` / `#0057D2`             |
| Link                             | `--iw-link`                                                   | `#0057D2` (AA on canvas)          |
| Shell                            | `--iw-shell`                                                  | `#354A5F`                         |
| Success / warning / danger       | `--iw-success`, `--iw-warning`, `--iw-danger`                 | `#188918` / `#E76500` / `#AA0808` |
| Focus ring                       | `--iw-ring`                                                   | `#1E7CE8`                         |
| Radius                           | `--iw-radius`, `--iw-radius-sm`, `--iw-radius-lg`             | `4px` / `4px` / `8px`             |

Marketing and the shared workspace appearance keep their own documented palettes; they are not
overridden by the Platform.

## 3. Typography

| Role                         | Canonical                                                       | Notes                                                    |
| ---------------------------- | --------------------------------------------------------------- | -------------------------------------------------------- |
| Platform interface + display | IBM Plex Sans (400/500/600/700)                                 | Enterprise appearance. Loaded via `next/font/local`.     |
| Platform data / IDs / hashes | IBM Plex Mono (400/500/600)                                     | Plan hashes, correlation ids, versions, scopes.          |
| Shared workspace appearance  | Inter                                                           | ADR-2026-12-02-02 appearance.                            |
| Marketing / default tokens   | Atkinson Hyperlegible (sans), Fraunces (display), IBM Plex Mono | The frame footers declare this mapping for product type. |
| UX Pilot reference frames    | Inter, JetBrains Mono                                           | Reference only — never imported into product code.       |

Minimum body size in product: 12px (`text-xs`); dense metadata may use 11px only inside
`data-iw-appearance="enterprise"` controls, never as body copy. The frame-only 9–10px labels are
not admissible in product.

## 4. Icons and spacing

- Icons: Lucide, 1.5px linear outline, 16/20px. No Font Awesome, no emoji in product.
- Spacing: 4px base grid via the Tailwind scale. Page gutters 16px (phone), 24px (tablet), 28px
  (desktop console), 48px (marketing sections).
- Layout: console page max width 1440px; tables scroll or stack below 1024px; the sidebar collapses.

## 5. Frame-to-token mapping (UX Pilot → product)

| Frame value                         | Product semantic                                                       |
| ----------------------------------- | ---------------------------------------------------------------------- |
| Indigo `#4F46E5`, `#4338CA`         | `--iw-primary`, `--iw-primary-hover` (never the indigo literal)        |
| Canvas `#F8FAFC`                    | `--iw-bg-primary`                                                      |
| Card `#FFFFFF`                      | `--iw-bg-card`                                                         |
| Border `#E2E8F0`                    | `--iw-border`                                                          |
| Text `#0F172A`                      | `--iw-text-primary`                                                    |
| Inter / JetBrains Mono              | IBM Plex Sans / IBM Plex Mono (Platform), Inter (workspace appearance) |
| Lucide outline (frames that use it) | Lucide 1.5px                                                           |

## 6. Components and states

Product components come from `@spineworkspace/design-system/primitives` (PageHeader, Panel, KPI,
StatusPill, Banner, Button, SourceStamp, StateSurface) and the app's own composed components.
Standalone frame HTML and Tailwind CDN markup are never shipped.

Required states per component family are defined in
`docs/design/enterprise-frontend-standard.md` §3. Route-level `loading.tsx`, `error.tsx`,
`not-found.tsx` and `global-error.tsx` are the minimum shell coverage.

## 7. Enforcement

- `pnpm run check:ui-reconciliation` — 59 screens ↔ frames ↔ routes ↔ markers, with source gaps.
- `pnpm run check:design-coverage` — Console destinations ↔ approved frames ↔ markers.
- `pnpm run check:internal-links` — every literal in-app link and redirect resolves.
- Every applied frame carries `data-uxpilot-frame="<CODE>"` in production code.

## 8. Open decisions

The programme uses canonical `#0070F2` through the shared semantic primary token. This is already
the light Platform enterprise value; Marketing's remaining overrides and literal accent uses are
migration work, not a competing approved palette. Keep contrast-safe foreground and link tokens.

1. Display face: IBM Plex Sans (enterprise) vs Fraunces (frame footer intent). Current Platform uses
   IBM Plex Sans.
2. The UX Pilot frames' indigo language is reference-only and is not promoted to runtime tokens.
