# IntegrateWise — Product Brand Color Guide & Logos

**This is the only source of truth for brand colors and logos.** Nothing else (no extra palettes, no alternate logos) should be used in the product or marketing.

---

## 1. Logo

- **Mark:** Wavy blue line (primary blue) with three blue nodes and one **pink** node (accent). Represents connection, flow, integration.
- **Wordmark:** “IntegrateWise” — bold sans-serif; “Wise” in accent pink.
- **Tagline:** “AI that thinks in context and waits for action.” — smaller, grey.
- **Usage:** Use only the official logo assets from `apps/web/src/components/landing/logo.tsx`: `Logo`, `LogoMark`, `LogoWithText`. No other logos or marks.

### 1.1 Logomark specification

- **Form:** 3–4 uniform circular nodes connected by a **single clean path**. Flat vector, grid-aligned.
- **No gradients, no 3D, no shadows.** Flat fill only.
- **Use the official IntegrateWise logo assets exactly.** Do not redraw or alter proportions. Source: `apps/web/src/components/landing/logo.tsx`.

### 1.2 Meaning: the line is the Spine

**The line that connects the dots is the Spine** — single source of truth (SSOT), intelligent plumbing. The logomark visually encodes the product: nodes as entities or systems, the path as the Spine that connects them. In narrative and positioning, refer to the connecting line as the Spine.

---

## 2. Product brand colors (only these)

Use only the following. No teal, purple, orange, or other accent colors outside this set.

### Primary

| Role    | Light / default              | Dark mode (if used)        | Use                                             |
| ------- | ---------------------------- | -------------------------- | ----------------------------------------------- |
| Primary | Medium-dark blue (logo blue) | Dark charcoal / near-black | Buttons, links, active states, logo connectors. |

**Hex (light):** `#4356A9` (vector spec — logo blue).  
**Hex (dark):** `#232D42` (vector spec) or `#1D1E21` for text/surfaces.

### Secondary

| Role      | Appearance                                                    |
| --------- | ------------------------------------------------------------- |
| Secondary | White background, dark grey border, dark grey text.           |
| Secondary | Pale blush pink background, dark grey border, dark grey text. |

Use for secondary buttons, cards, and subdued surfaces. No other “secondary” colors.

### Destructive

| Role        | Appearance                         |
| ----------- | ---------------------------------- |
| Destructive | Bright red background, white text. |
| Destructive | Darker/muted red, white text.      |

Use only for destructive actions (delete, remove, danger). No other reds for brand.

### Quiet

| Role  | Appearance                                            |
| ----- | ----------------------------------------------------- |
| Quiet | Pink/coral (logo accent) — subdued use.               |
| Quiet | Light grey background, white text.                    |
| Quiet | White background, light grey border, light grey text. |

Use for tertiary actions, disabled states, and low-emphasis UI.

---

## 3. Implementation rule

- **CSS/design tokens:** Only map to the roles above (primary, secondary, destructive, quiet). No `--iw-teal`, `--iw-purple`, or other non-guide tokens.
- **Components:** Use semantic tokens that resolve to this guide (e.g. `--primary`, `--secondary`, `--destructive`, plus a `--quiet` set).
- **Charts/accents:** Use primary blue and accent pink only; no extra palette colors.
- **Logos:** Only `Logo`, `LogoMark`, `LogoWithText` from `apps/web/src/components/landing/logo.tsx`; logo colors = vector spec: `#4356A9`, `#232D42`, `#EB4F72`.

---

## 4. Vector spec (official — use these hex values)

These are the **exact** values from the official logo/UI vector assets. Implementation must use these; no substitutes.

| Role                  | Hex                                        | Use                                     |
| --------------------- | ------------------------------------------ | --------------------------------------- |
| **Background**        | `#EDEEF0`                                  | Canvas, page background                 |
| **Primary blue**      | `#4356A9`                                  | Logo connectors, primary buttons, links |
| **Accent pink**       | `#EB4F72`                                  | Logo dot, accent CTAs, highlights       |
| **Pink dark**         | `#D9637F`                                  | Hover, secondary accent                 |
| **Pink blush**        | `#F5DFEC`, `#F1CDDC`                       | Soft backgrounds, secondary surfaces    |
| **Dark text/surface** | `#1D1E21`, `#232D42`, `#333944`            | Text, headings, dark UI                 |
| **Blue greys**        | `#55608C`, `#636A82`, `#808CA9`, `#A4A9BE` | Muted blue UI, borders                  |
| **Neutrals**          | `#F2F3F4`, `#EDEEF0`, `#E5E8F4`            | Cards, inputs, borders                  |

---

## 5. Reference (implementation)

- Logo and token source: `apps/web/src/components/landing/logo.tsx`
- CSS variables: `apps/web/src/styles/globals.css` — must align with this guide only
- JS/TS colors: `apps/web/src/utils/colors.ts` — must align with this guide only

_Last updated: March 2026. Product Brand Color Guide and Logos are the only brand source._
