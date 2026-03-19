# IntegrateWise — Product Brand Color Guide & Logos

**This is the only source of truth for brand colors and logos.** Nothing else (no extra palettes, no alternate logos) should be used in the product or marketing.

Messaging, tagline hierarchy, and asset copy are governed by [BRAND_MESSAGING_SYSTEM.md](BRAND_MESSAGING_SYSTEM.md).

---

## 1. Logo

- **Mark:** Wavy blue line (primary blue) with three blue nodes and one **pink** node (accent). Represents connection, flow, integration.
- **Wordmark:** “IntegrateWise” — bold sans-serif; “Wise” in accent pink.
- **Tagline:** “AI Thinks in Context — and Waits for Approval” — smaller, grey.
- **Usage:** Use only the official logo assets from `apps/web/src/components/landing/logo.tsx`: `Logo`, `LogoMark`, `LogoWithText`. No other logos or marks.

### 1.1 Logomark specification

- **Form:** 3–4 uniform circular nodes connected by a **single clean path**. Flat vector, grid-aligned.
- **No gradients, no 3D, no shadows.** Flat fill only.
- **Use the official IntegrateWise logo assets exactly.** Do not redraw or alter proportions. Source: `apps/web/src/components/landing/logo.tsx`.

### 1.2 Meaning: the line is the Spine

**The line that connects the dots is the Spine** — single source of truth (SSOT), intelligent plumbing. The logomark visually encodes the product: nodes as entities or systems, the path as the Spine that connects them. In narrative and positioning, refer to the connecting line as the Spine.

### 1.3 Brand motifs aligned to the logo

- **Spine Node Line** — connected circles and lines derived from the logomark; use for subtle backgrounds and system diagrams.
- **Approval Checkpoint** — a small rounded checkpoint shape used to suggest approval gates and governed flow.
- **Context Card** — soft-edged container representing context, evidence, and structured knowledge.
- **Layer Bands** — subtle layered strips that imply workspace, intelligence, and governance layers.

These motifs should feel calm, structured, and system-like, not decorative for decoration’s sake.

---

## 2. Product brand colors (only these)

Use only the following. No extra expressive brand accents outside this set. Semantic colors are allowed only for success, warning, and error states.

### 2.1 Brand Colors

| Token | Hex | Variable | Use |
| --- | --- | --- | --- |
| Primary | `#4154A3` | `--brand-primary` | Buttons, links, active nav |
| Primary Dark | `#364789` | `--brand-primary-dark` | Hover states, gradients |
| Primary Light | `#6B7DC4` | `--brand-primary-light` | Secondary highlights |
| Accent | `#EB4379` | `--brand-accent` | CTAs, logo dot, emphasis |
| Accent Dark | `#D03568` | `--brand-accent-dark` | Hover states |
| Accent Light | `#F26694` | `--brand-accent-light` | Soft highlights |

### 2.2 Blue-Grey Neutrals

These are not default greys. They are brand-aligned greys with a blue undertone.

| Token | Hex | Variable | Use |
| --- | --- | --- | --- |
| Background | `#EDF0F5` | `--brand-bg` | Main app background |
| Gray 50 | `#F0F2F7` | `--brand-gray-50` | Card inner fills, input backgrounds |
| Gray 100 | `#E8ECF2` | `--brand-gray-100` | Light borders, dividers |
| Gray 200 | `#D5DAE5` | `--brand-gray-200` | Borders, separators |
| Gray 300 | `#BCC3D4` | `--brand-gray-300` | Disabled icons, subtle UI |
| Gray 400 | `#9BA8C2` | `--brand-gray-400` | Captions, labels, timestamps |
| Gray 500 | `#7B8AAD` | `--brand-gray-500` | Sidebar icons, secondary text |
| Gray 600 | `#5F6E93` | `--brand-gray-600` | Nav items, body text |
| Gray 700 | `#475578` | `--brand-gray-700` | Emphasis body text |
| Gray 800 | `#2F3D5E` | `--brand-gray-800` | Strong body text, labels |
| Gray 900 | `#1B2544` | `--brand-gray-900` | Headings, maximum contrast |

### 2.3 Semantic Colors

| Token | Hex | Variable | Use |
| --- | --- | --- | --- |
| Success | `#10B981` | `--brand-success` | Positive states |
| Warning | `#F59E0B` | `--brand-warning` | Caution states |
| Error | `#EF4444` | `--brand-error` | Error states |

---

## 3. Implementation rule

- **CSS/design tokens:** Map to this exact system with the provided variable names.
- **Components:** Use semantic tokens that resolve to these colors instead of ad hoc palette choices.
- **Charts/accents:** Brand emphasis should come from primary blue and accent pink. Semantic colors are for state communication only.
- **Logos:** Only `Logo`, `LogoMark`, `LogoWithText` from `apps/web/src/components/landing/logo.tsx`; implementation should visually align to this brand system.

---

## 4. Vector spec (official — use these hex values)

These are the **exact** values from the official logo/UI vector assets. Implementation must use these; no substitutes.

| Role | Hex | Use |
| --- | --- | --- |
| Background | `#EDF0F5` | Canvas, page background |
| Primary blue | `#4154A3` | Buttons, links, active nav |
| Primary blue dark | `#364789` | Hover states, gradients |
| Primary blue light | `#6B7DC4` | Secondary highlights |
| Accent pink | `#EB4379` | CTA emphasis, logo dot, approval accents |
| Accent pink dark | `#D03568` | Hover states |
| Accent pink light | `#F26694` | Soft highlights |
| Blue-grey neutral set | `#F0F2F7` to `#1B2544` | Surfaces, borders, text hierarchy |
| Success | `#10B981` | Positive states |
| Warning | `#F59E0B` | Caution states |
| Error | `#EF4444` | Error states |

---

## 5. Reference (implementation)

- Logo and token source: `apps/web/src/components/landing/logo.tsx`
- CSS variables: `apps/web/src/styles/globals.css` — must align with this guide only
- JS/TS colors: `apps/web/src/utils/colors.ts` — must align with this guide only
- Framer theme reference: `docs/FRAMER_THEME_SYSTEM.md`

---

## 6. Visual Direction

### Enterprise Minimal + Intelligent Systems Aesthetic

Aim for:

- trusted enterprise platform
- modern SaaS product
- structured intelligence system
- human-governed AI

Avoid:

- flashy startup graphics
- old-fashioned corporate stationery
- crowded marketing layouts
- generic tech templates

The brand should feel:

- calm
- precise
- connected
- intelligent
- trustworthy
- structurally clear

_Last updated: March 2026. Product Brand Color Guide and Logos are the only brand source._
