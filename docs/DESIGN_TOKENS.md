# IntegrateWise Design Tokens

> **Single source of truth:** `apps/web/src/styles/globals.css`. TypeScript mirror: `apps/web/src/utils/colors.ts`.  
> WCAG 2.1 AA. Mobile-first. Use CSS variables in components when possible.

---

## 1. Color tokens

### Primary — Sky (actions, CTAs, links)

| Token | Light | Dark | Usage |
|-------|-------|------|--------|
| `--primary` | `#0EA5E9` | `#38BDF8` | Buttons, links, focus ring |
| `--iw-primary` | `#0EA5E9` | `#38BDF8` | Same |
| `--iw-primary-dark` | `#0284C7` | — | Hover, active |
| `--iw-primary-light` | `#38BDF8` | — | Highlights |

### Accent — Teal

| Token | Light | Usage |
|-------|--------|--------|
| `--iw-teal` | `#14B8A6` | Secondary actions, badges, charts |
| `--iw-teal-dark` | `#0D9488` | Hover |
| `--iw-teal-light` | `#2DD4BF` | Highlights |

### CTA — Pink (sparingly, WCAG)

| Token | Value | Usage |
|-------|--------|--------|
| `--iw-pink` | `#D93D65` | Primary CTAs (e.g. "Stop the plumbing") |

### Neutrals

| Token | Value |
|-------|--------|
| `--neutral-50` … `--neutral-950` | Slate scale (#F8FAFC … #020617) |
| `--background` | Page background |
| `--foreground` | Default text |
| `--muted-foreground` | Secondary text (#64748B) |

### Semantic

| Token | Value |
|-------|--------|
| `--success` | #059669 |
| `--warning` | #D97706 |
| `--destructive` | #DC2626 |
| `--info` | #0284C7 |

### Charts

| Token | Light |
|-------|--------|
| `--chart-1` | #0EA5E9 |
| `--chart-2` | #14B8A6 |
| `--chart-3` | #D97706 |
| `--chart-4` | #7C3AED |
| `--chart-5` | #D93D65 |

---

## 2. Typography

- **Font stack:** `--font-family-sans`: Inter, system-ui, sans-serif. `--font-family-mono`: JetBrains Mono.
- **Base size:** `--font-size`: 14px (root).
- **Weights:** `--font-weight-normal`: 400, `--font-weight-medium`: 500 (and Tailwind weights in index.css).

Size scale is defined in Tailwind `@layer theme` (`--text-xs` … `--text-6xl`). Prefer Tailwind classes `text-sm`, `text-base`, `text-lg`, etc., or `var(--text-*)` in custom CSS.

---

## 3. Spacing

Design scale in `globals.css`:

| Token | Value |
|-------|--------|
| `--space-1` | 0.25rem (4px) |
| `--space-2` | 0.5rem (8px) |
| `--space-3` | 0.75rem (12px) |
| `--space-4` | 1rem (16px) |
| `--space-5` | 1.25rem |
| `--space-6` | 1.5rem |
| `--space-8` | 2rem |
| `--space-10` | 2.5rem |
| `--space-12` | 3rem |

Use Tailwind spacing (e.g. `p-4`, `gap-2`) or `var(--space-*)` in custom CSS.

---

## 4. Radius

| Token | Value |
|-------|--------|
| `--radius` | 0.375rem (6px) |
| `--radius-sm` | calc(var(--radius) - 2px) |
| `--radius-lg` | calc(var(--radius) + 2px) |
| `--radius-xl` | calc(var(--radius) + 6px) |

---

## 5. Usage in code

- **CSS:** Prefer `var(--primary)`, `var(--iw-teal)`, `var(--space-4)`.
- **Tailwind:** Use semantic classes where possible: `bg-primary`, `text-muted-foreground`, `border-border`. For brand: `text-[var(--iw-teal)]`, or extend Tailwind theme to map `primary` to `var(--primary)` (already done in globals.css `@theme inline`).
- **TypeScript:** Import from `utils/colors.ts` when you need hex in JS (e.g. charts, canvas). Otherwise use CSS variables.

---

## 6. Files

| File | Role |
|------|------|
| `apps/web/src/styles/globals.css` | Canonical tokens (`:root` and `.dark`), `@theme inline` for Tailwind |
| `apps/web/src/utils/colors.ts` | TS/JS mirror and helpers |
| `apps/web/src/UNIFIED_DESIGN_SYSTEM.md` | Legacy doc; tokens here take precedence |
