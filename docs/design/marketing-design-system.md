# Marketing design system — extracted from UX Pilot Frames 4–13

**Status:** authoritative for `apps/marketing`. Supersedes `docs/design/spine-workspace-tokens.json` for the public site.
**Source:** UX Pilot page `6xsuJ0X1vW5YNGzKwRk0`, Frames 4–13 (2026-12-03), plus Frame 1 corrected to this system.
**Why it wins:** the frames are the newest approved artefact and the only complete page set. The token JSON predates them.

## 0. The conflict this resolves

Three different brand navies were in circulation:

| Source                                          | Ink value | Verdict                                                                             |
| ----------------------------------------------- | --------- | ----------------------------------------------------------------------------------- |
| `spine-workspace-tokens.json` (`brand.navy900`) | `#002B64` | Superseded for marketing. Its blue accent (`#0070DC`) is not in any approved frame. |
| UX Pilot Frame 1                                | `#0b1f3a` | Accident of an earlier generation pass. Replaced.                                   |
| UX Pilot Frames 4–13                            | `#0b1437` | **Canonical ink.**                                                                  |

Consequence: do not import `spine-workspace-tokens.json` into the marketing app. The Platform console keeps its own
system (light customer surfaces + dark operator surfaces) and that is a separate decision — see
`docs/design/VISUAL-DESIGN-SPEC.md`.

## 1. Colour

| Token            | Value     | Tailwind                            | Use                                             |
| ---------------- | --------- | ----------------------------------- | ----------------------------------------------- |
| `ink`            | `#0b1437` | arbitrary                           | Headings, dark panels, footer, CTA band         |
| `canvas`         | `#ffffff` | `bg-white`                          | Default page                                    |
| `canvas-alt`     | `#f8fafc` | `bg-slate-50`                       | Alternating sections, panel header bars         |
| `rule`           | `#e2e8f0` | `border-slate-200`                  | Every card and section border                   |
| `rule-soft`      | `#f1f5f9` | `border-slate-100`                  | Inner dividers, header underline                |
| `body`           | `#475569` | `text-slate-600`                    | Body copy                                       |
| `muted`          | `#64748b` | `text-slate-500`                    | Labels, metadata, mono keys                     |
| `faint`          | `#94a3b8` | `text-slate-400`                    | `as_of`, captions, placeholders                 |
| `accent`         | `#4f46e5` | `text-indigo-600` / `bg-indigo-600` | Primary action, active nav, eyebrow, links      |
| `accent-surface` | `#eef2ff` | `bg-indigo-50`                      | Verified chip, highlighted panel, focus halo    |
| `accent-rule`    | `#e0e7ff` | `border-indigo-100`                 | Verified chip border                            |
| `accent-strong`  | `#4338ca` | `text-indigo-700`                   | Verified chip text, mono keys on accent surface |

**No other hues.** Frame 1's `teal-500` "Reconciled" chip is retired — status colour comes from the vocabulary in §6.
Amber appears in exactly one place (a delta that cannot be resolved) and is semantic, not decorative.

## 2. Type

| Role             | Family             | Size / line-height                             | Notes                                         |
| ---------------- | ------------------ | ---------------------------------------------- | --------------------------------------------- |
| Display (H1)     | Inter 700          | 48 / 52.8 px (`text-5xl`)                      | Max 2 lines, `max-w-[860px]`                  |
| Section (H2)     | Inter 700          | 36 / 45 px (`text-4xl`)                        | `max-w-[720px]`                               |
| Sub-section (H3) | Inter 600          | 24 / 32 px (`text-2xl`) or 20 / 28 (`text-xl`) |                                               |
| Card title       | Inter 600          | 16 / 24 px                                     |                                               |
| Body             | Inter 400          | 16 / 26 px                                     | `max-w-[680px]`                               |
| Small            | Inter 400          | 14 / 22.75 px                                  |                                               |
| Micro            | Inter 400          | 13 / 20 px                                     |                                               |
| Eyebrow          | JetBrains Mono 400 | 12 px, `uppercase`, `tracking-[0.10em]`        | Always `accent`                               |
| Mono key         | JetBrains Mono 400 | 11–13 px                                       | `snake_case` keys, ids, `as_of`, status words |

Fonts load via `next/font/local` from `packages/design-system/fonts` (Inter variable, JetBrains Mono).
**Frame 12 bug to avoid:** its `tailwind.config` had `primary: JetBrains Mono` / `secondary: Inter` — inverted.
Primary is Inter everywhere.

## 3. Layout, spacing, shape

| Property   | Value                                                                                                                              |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Page shell | section padding `px-20 py-24`; inner container `max-w-[1280px] px-8`                                                               |
| Hero       | `pt-20 pb-24`, two columns `gap-16`, copy column `max-w-[820px]`, art column `w-[480px]`                                           |
| Card grids | `gap-5` (dense), `gap-6` (standard), `gap-12` (asymmetric two-column), `gap-16` (hero)                                             |
| Radii      | `rounded-lg` 8 (buttons, inputs, inner tiles) · `rounded-xl` 12 (small cards) · `rounded-2xl` 16 (panels) · `rounded-full` (pills) |
| Shadow     | `shadow-sm` only. No elevation beyond one level.                                                                                   |
| Focus      | `box-shadow: 0 0 0 4px #e0e7ff` + 2px accent border. Visible, never removed.                                                       |
| Rules      | 1px. Sections separated by border + background alternation, never by shadow.                                                       |

## 4. The component vocabulary

Every page is assembled from these nine. They are the reason the frames look like one product.

### 4.1 `SiteHeader`

72 px, `bg-white/80 backdrop-blur-lg`, bottom rule. Brand mark + wordmark, 5 nav items, `About · Contact · Sign in`,
one filled CTA. Active item = accent text + 2 px accent bottom border at full header height.

### 4.2 `SiteFooter`

Dark `ink` band. Three link columns (`Product`, `Developers`, `Company`), then a `border-white/10` legal row:
`© Spine InnovTech` left, `All sample data on this page is labeled` right (mono).
**Canon:** company is Spine InnovTech, product is SpineWorkspace. `© Spine` and `© Spine Intelligence Platform`
(both present in the frames) are retired.

### 4.3 `Breadcrumb`

Mono 12 px, `text-slate-500` segments, last segment accent. `/` separators. Present on every interior page.

### 4.4 `SectionHead`

Eyebrow → H2 → lead (`16/26`, `max-w-[720px]`) → optional pill on the right (`STATUS SHOWN ON EVERY CARD`,
`SAMPLE DATA — VALUES ARE ILLUSTRATIVE`).

### 4.5 `Panel` — the signature component

A bordered `rounded-2xl` white card with a **header bar**: `bg-slate-50`, bottom rule, a mono `snake_case` key on the
left and a state pill on the right. Body padding `p-6`–`p-8`. Optional footer bar (`bg-slate-50`, top rule).

Key naming: `proposal_preview`, `step_04 · approve`, `object_06`, `evidence_slot_02`, `surface_ai_host`,
`licence_status`, `outcome_readback_failed`. The key is the machine name of the thing the panel shows — it is content,
not decoration, and it is what makes the site read as engineering rather than marketing.

### 4.6 `StatCard`

Big figure (`text-3xl`–`text-5xl`, Inter 700, `ink`), label above (`11 px uppercase mono`), caption below
(`15/24 text-slate-600`), source line last (`11 px mono uppercase text-slate-400`). Sources are mandatory.

### 4.7 `StepRail`

Horizontal or vertical sequence: index (`01 · extract` in mono), title, one-sentence description, optional
`proves: …` chip. Used for the five services, the five product steps, the approval trace.

### 4.8 `Trace`

Numbered circles down a dashed vertical rule, each row a panel: step key, actor pill (`AI` / `Person` / `Spine`),
headline, explanation, and a payload table on the right (`Amount 240.00 USD`, `Approver role finance_approver`).
Used for governance and reconciliation. This component is the product's proof in visual form.

### 4.9 `StatusChip` + `SampleDataChip`

See §6. Two pills, used everywhere, never restyled per page.

## 5. Imagery and illustration rules

No stock photos, no gradients, no glassmorphism, no decorative SVG. Every "illustration" is a **product fragment**:
a KPI card, a comparison table, a trace, a code block, an evidence slot. Sample values are always labelled.
Empty states are designed as `evidence_slot_01` panels reading `— — —` with `Source and date required before
publishing` — the absence is the message.

## 6. Content and status rules

**Status vocabulary — exactly three:**

| State         | Treatment                                        | Meaning                                          |
| ------------- | ------------------------------------------------ | ------------------------------------------------ |
| `Verified`    | `indigo-700` on `indigo-50`, `border-indigo-100` | Evidence complete: named sources, `as_of`, match |
| `In progress` | `ink` text on white, `border-2 border-[#0b1437]` | Checks running; no claim yet                     |
| `Not claimed` | `slate-700` on `slate-100`, `border-slate-300`   | Explicitly not asserted                          |

Plus two content labels that are not statuses: `SAMPLE DATA` (mono, `slate-600` on `slate-100`) and
`Coming in Phase N` (outline pill).

**Rules**

1. Every figure carries `as_of` and at least one named source. A number without provenance does not ship.
2. Unresolved conflict renders both values; Spine never averages to a winner.
3. No fabricated metric, customer name, logo or quote. Illustrative screens say so in the caption.
4. `Not claimed` / `Not measured yet` are used positively — they are why the rest is believable.
5. Sentence case for headings and buttons. No ALL CAPS except eyebrows, mono keys and chips.
6. Buttons name the action (`Read the spec`, `Book a proof session`), never `Submit` or `Learn more`.

## 7. Responsive rules the frames break

Every frame is a fixed 1440 px canvas with `<br/>` line breaks inside `whitespace-nowrap` paragraphs. **Do not copy
that into code.** Instead:

- Paragraphs: no `<br/>`, no `whitespace-nowrap`; `max-w-[68ch]` + `text-wrap: pretty`.
- H1/H2: `clamp()` or Tailwind `text-3xl sm:text-4xl lg:text-5xl`, never a fixed two-line break.
- Two-column sections collapse to one column below `lg`; the art column becomes full-width and moves under the copy.
- Trace rows stack: actor pill above headline, payload table full width with horizontal scroll.
- Tables (`Source delta`, version policy) get `overflow-x-auto` and a min-width; they never squash.

## 8. Frame 1 corrections (the only page not on this system)

| Field          | Frame 1 today                           | Correction                                                                                      |
| -------------- | --------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Ink            | `#0b1f3a`                               | `#0b1437`                                                                                       |
| H1 size        | `text-6xl` 66/66                        | `text-5xl` 48/52.8                                                                              |
| Section rhythm | `py-32`, `px-12`, `max-w-[1440]`        | `py-24`, `px-20`, `max-w-[1280] px-8`                                                           |
| Status chip    | teal `Reconciled`                       | `Verified` (indigo) — or drop the chip and keep `as_of … · sample — not measured`               |
| Step numbers   | `text-slate-100` (near-invisible)       | `text-slate-400` mono, or remove — the sequence is real, so keep them legible                   |
| Footer         | 5 columns, `© Spine`                    | 3 columns, `© Spine InnovTech`, sample-data note                                                |
| Nav            | no Workbench entry                      | `Platform · Workbench · Solutions · Proof · Developers · Pricing` + `About · Contact · Sign in` |
| Paragraphs     | hard `<br/>` inside `whitespace-nowrap` | fluid text, `max-w-[68ch]`                                                                      |
| Hero art       | KPI card without source chips           | KPI card with `Billing app` / `CRM` source chips, `as_of`, `Show provenance`                    |

Corrected page: `docs/design/frames/frame-01-home.corrected.html`.

## 9. Implementation mapping (`apps/marketing`)

| Frame concept               | Component to build (or reuse)                                                                         |
| --------------------------- | ----------------------------------------------------------------------------------------------------- |
| SiteHeader / SiteFooter     | `components/site-header.tsx`, `components/site-footer.tsx` — one each, replacing the current variants |
| SectionHead                 | `components/marketing/visual-sections.tsx` — extend, don't duplicate                                  |
| Panel                       | new `components/marketing/panel.tsx` (header bar + key + pill + body + footer)                        |
| StatCard                    | new `components/marketing/stat-card.tsx`                                                              |
| StepRail / Trace            | new `components/marketing/trace.tsx` (shared data shape)                                              |
| StatusChip / SampleDataChip | new `components/marketing/status-chip.tsx`, driven by a single union type                             |
| Breadcrumb                  | exists in `PageHero`; align its mono styling                                                          |

Nothing here changes `apps/platform` or the operator console, which keep their own light/dark systems.
