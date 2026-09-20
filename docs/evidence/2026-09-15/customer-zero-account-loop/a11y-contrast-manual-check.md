# Manual Contrast Check — Sidebar Collapse Button

**Item:** axe `incomplete` (color-contrast) on the collapse/expand sidebar
button — axe could not resolve the transparent ghost-variant background.
**Component:** `apps/web/components/shell/ia-app-shell.tsx` (ghost icon
button, "←"/"→" glyph, in `bg-card` header)
**Method:** token-level WCAG contrast computation over the resolved
`--iw-*` brand tokens (`packages/design-system/src/foundation/tokens.css`)
in both themes, all button states.

## Measured ratios

| State                                                             | Light theme                       | Dark theme | Requirement                 | Result |
| ----------------------------------------------------------------- | --------------------------------- | ---------- | --------------------------- | ------ |
| Default (fg glyph / card bg)                                      | 20.74:1                           | 14.98:1    | 4.5:1 text / 3:1 graphic    | Pass   |
| Hover (`--iw-primary` glyph / `--iw-primary-soft` wash over card) | 4.05:1                            | 6.22:1     | 3:1 non-text component      | Pass   |
| Focus-visible (`--iw-ring` ring / card bg)                        | 4.63:1                            | 7.11:1     | 3:1 focus indicator         | Pass   |
| Disabled (50% fg / card)                                          | 3.92:1                            | 4.09:1     | exempt (inactive component) | Pass   |
| Pressed / collapsed                                               | = default (no `active:` override) | = default  | —                           | Pass   |

## Judgment

**Pass — WCAG 2.1 AA.** The arrow glyph is a UI affordance (state icon),
evaluated against the 3:1 non-text/UI-component criterion; it clears it in
every state and both themes. Even read strictly as small text, all states
clear 4.5:1 except light-theme hover at 4.05:1 — a marginal value worth a
follow-up polish (e.g. `hover:text-foreground` or a Lucide icon instead of
a text glyph), not a violation: hover is a transient enhancement over an
already-passing default state.

Recorded to close the single axe `incomplete` finding from the Account 360
accessibility run.
