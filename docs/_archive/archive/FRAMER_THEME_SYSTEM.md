# IntegrateWise — Framer Theme System

Framer-ready theme reference for the marketing website and brand experiments.

This theme should follow the canonical brand system in [BRAND_MESSAGING_SYSTEM.md](./BRAND_MESSAGING_SYSTEM.md) and the official brand palette in [PRODUCT_BRAND_COLOR_GUIDE.md](./PRODUCT_BRAND_COLOR_GUIDE.md).

## 1. Theme Direction

Use this design direction:

- enterprise minimal
- intelligent systems aesthetic
- calm and structured
- human-governed AI
- premium SaaS clarity

Avoid:

- neon startup palettes
- purple-heavy AI aesthetics
- overly dark cyberpunk treatments
- busy gradients
- generic dashboard chrome

## 2. Framer Theme Summary

### Core Feel

IntegrateWise should feel like:

- a modern operating layer
- a calm control surface
- connected intelligence
- trustworthy AI with explicit approvals

### Visual Metaphors

Use these recurring motifs:

- **Spine Node Line:** thin connected lines and nodes
- **Approval Checkpoint:** soft pink checkpoint pills or rounded markers
- **Context Card:** white or pale cards with structured information blocks
- **Layer Bands:** soft stacked sections that imply workspace, intelligence, and governance

## 3. Framer Color Variables

Use these as Framer variables or color styles.

### 3.1 Brand Colors

| Token | Hex | Variable | Use |
| --- | --- | --- | --- |
| Primary | `#4154A3` | `--brand-primary` | Buttons, links, active nav |
| Primary Dark | `#364789` | `--brand-primary-dark` | Hover states, gradients |
| Primary Light | `#6B7DC4` | `--brand-primary-light` | Secondary highlights |
| Accent | `#EB4379` | `--brand-accent` | CTAs, logo dot, emphasis |
| Accent Dark | `#D03568` | `--brand-accent-dark` | Hover states |
| Accent Light | `#F26694` | `--brand-accent-light` | Soft highlights |

### 3.2 Blue-Grey Neutrals

These are not generic greys. They carry the brand's blue undertone and should be used across Framer surfaces, borders, and text.

| Token | Hex | Variable | Use |
| --- | --- | --- | --- |
| Background | `#EDF0F5` | `--brand-bg` | Main app or site background |
| Gray 50 | `#F0F2F7` | `--brand-gray-50` | Card inner fills, input backgrounds |
| Gray 100 | `#E8ECF2` | `--brand-gray-100` | Light borders, dividers |
| Gray 200 | `#D5DAE5` | `--brand-gray-200` | Borders, separators |
| Gray 300 | `#BCC3D4` | `--brand-gray-300` | Disabled icons, subtle UI |
| Gray 400 | `#9BA8C2` | `--brand-gray-400` | Captions, labels, timestamps |
| Gray 500 | `#7B8AAD` | `--brand-gray-500` | Sidebar icons, secondary text |
| Gray 600 | `#5F6E93` | `--brand-gray-600` | Nav items, body text |
| Gray 700 | `#475578` | `--brand-gray-700` | Emphasis body text |
| Gray 800 | `#2F3D5E` | `--brand-gray-800` | Strong body text, labels |
| Gray 900 | `#1B2544` | `--brand-gray-900` | Headings, max contrast |

### 3.3 Semantic Colors

| Token | Hex | Variable | Use |
| --- | --- | --- | --- |
| Success | `#10B981` | `--brand-success` | Positive states |
| Warning | `#F59E0B` | `--brand-warning` | Caution states |
| Error | `#EF4444` | `--brand-error` | Error states |

### 3.4 Quick Surface Mapping

| Role | Token |
| --- | --- |
| Page background | `--brand-bg` |
| Secondary section background | `--brand-gray-50` |
| Card background | `#FFFFFF` |
| Default border | `--brand-gray-200` |
| Soft border | `--brand-gray-100` |
| Heading text | `--brand-gray-900` |
| Body text | `--brand-gray-600` |
| Muted text | `--brand-gray-500` |

### Recommended Usage Split

- 65% blue-grey neutrals: surfaces, borders, text
- 20% primary blue: actions, key links, Spine emphasis
- 10% accent pink: approvals, highlights, featured words, checkpoints
- 5% semantic colors: state communication only

Do not let pink become the base UI color. It is an accent, not the whole interface.

## 4. Typography for Framer

### Primary UI Typeface

- **Plus Jakarta Sans**

Use for:

- headings
- body copy
- buttons
- navigation

### Supporting Typeface

- **JetBrains Mono**

Use for:

- labels
- eyebrow text
- tokens
- technical captions
- small system details

### Type Scale

| Style | Font | Size | Weight | Line Height |
| --- | --- | --- | --- | --- |
| `display-xl` | Plus Jakarta Sans | 72 | 800 | 1.02 |
| `display-lg` | Plus Jakarta Sans | 56 | 800 | 1.05 |
| `heading-1` | Plus Jakarta Sans | 44 | 700 | 1.08 |
| `heading-2` | Plus Jakarta Sans | 32 | 700 | 1.15 |
| `heading-3` | Plus Jakarta Sans | 24 | 700 | 1.2 |
| `body-lg` | Plus Jakarta Sans | 20 | 500 | 1.6 |
| `body-md` | Plus Jakarta Sans | 16 | 500 | 1.65 |
| `body-sm` | Plus Jakarta Sans | 14 | 500 | 1.6 |
| `label-mono` | JetBrains Mono | 12 | 600 | 1.4 |

## 5. Spacing and Shape

### Radius

| Token | Value | Use |
| --- | --- | --- |
| `radius-sm` | `12px` | Inputs, chips |
| `radius-md` | `18px` | Cards, small panels |
| `radius-lg` | `24px` | Hero cards, large sections |
| `radius-pill` | `999px` | Buttons, badges |

### Layout Rhythm

- section vertical spacing: `96px` to `128px`
- content max width: `1200px`
- text max width: `680px`
- card padding: `24px` to `32px`
- hero top padding: `120px+`

## 6. Effects

### Shadows

Use soft, low-contrast shadows:

- card shadow: `0 10px 30px rgba(27, 37, 68, 0.08)`
- elevated shadow: `0 20px 60px rgba(27, 37, 68, 0.12)`

### Borders

- default border: `1px solid #D5DAE5`
- emphasis border: `1px solid #BCC3D4`
- accent border: `1px solid #F26694`

### Gradients

Keep gradients subtle.

- hero wash:
  - `linear-gradient(180deg, #F7F9FC 0%, #EDF0F5 100%)`
- blue-pink accent:
  - `linear-gradient(135deg, rgba(65, 84, 163, 0.10), rgba(235, 67, 121, 0.08))`

Do not use loud saturated full-screen gradients.

## 7. Component Recipes

### Primary Button

- fill: `#4154A3`
- text: `#FFFFFF`
- radius: `999px`
- padding: `16px 28px`
- hover: `#364789`

### Secondary Button

- fill: `#FFFFFF`
- text: `#2F3D5E`
- border: `#D5DAE5`
- hover fill: `#F0F2F7`

### Accent Button

- fill: `#EB4379`
- text: `#FFFFFF`
- hover: `#D03568`

Use the accent button sparingly for featured actions or approval checkpoints.

### Context Card

- background: `#FFFFFF`
- border: `#D5DAE5`
- radius: `24px`
- shadow: soft card shadow
- optional top accent strip: `#4154A3`

### Approval Checkpoint Card

- background: `rgba(242, 102, 148, 0.10)`
- border: `#F26694`
- text: `#2F3D5E`
- accent icon or node: `#EB4379`

### Spine Diagram Style

- line color: `#4154A3`
- active node: `#EB4379`
- passive node: `#9BA8C2`
- section background: `#FFFFFF` or `#F0F2F7`

## 8. Framer Page Styling Guide

### Homepage

- light canvas
- strong dark headline
- blue primary CTA
- pink highlights only on selected words or approval moments
- structured white cards over soft neutral sections

### Platform Page

- more system-like
- more diagrams, flow cards, and layer bands
- use blue as the organizing color

### Story / Narrative Page

- slightly warmer and more editorial
- keep the same palette
- use pink sparingly for emotional emphasis

### Security / Enterprise Page

- quieter
- more neutrals
- stronger borders
- fewer accent moments

## 9. Framer Copy Starter

Use this starter copy in Framer experiments:

### Eyebrow

**The Knowledge Workspace empowered by AI and the Spine**

### Headline

**AI Thinks in Context — and Waits for Approval**

### Supporting line

**A universal workspace that adapts to every team, powered by the Spine as the unified intelligence layer for tools, context, and decisions.**

### Secondary line

**Context-Aware AI. Approval-Controlled Work.**

## 10. Framer Build Notes

When trying this in Framer:

1. Start in light mode first.
2. Build the homepage with white and soft-grey surfaces, not dark panels.
3. Make the blue carry trust and structure.
4. Use pink only for approval, emphasis, and important highlights.
5. Keep sections airy and editorial, not dashboard-dense.
6. Use node-lines and layered bands instead of random abstract blobs.

## 11. Repo Note

Some existing website files in the repo still reflect an older emerald or purple visual direction.

For new Framer exploration, use this document and the official brand guide as the canonical theme direction.
