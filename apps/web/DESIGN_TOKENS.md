# Design tokens (single source of truth)

Design tokens live in **`src/index.css`**: Tailwind v4 `@layer theme` (generated palette) plus custom `:root` / `.dark` blocks at the bottom of the file.

## Semantic tokens (use these in components)

| Token                               | Purpose                                                            |
| ----------------------------------- | ------------------------------------------------------------------ |
| `--background`, `--foreground`      | Page and text                                                      |
| `--primary`, `--primary-foreground` | Primary actions                                                    |
| `--card`, `--muted`, `--accent`     | Surfaces and secondary UI                                          |
| `--border`, `--ring`, `--input`     | Borders and focus                                                  |
| `--destructive`                     | Errors and destructive actions                                     |
| `--sidebar-*`                       | Sidebar theme (sidebar, sidebar-foreground, sidebar-primary, etc.) |

## IntegrateWise brand tokens (Product Brand Color Guide only)

**Single source of truth:** `docs/PRODUCT_BRAND_COLOR_GUIDE.md`. Only these colors and the official logos; no other palettes.

Defined in `:root` and `.dark` in `src/styles/globals.css`:

- **Primary:** `--iw-primary`, `--iw-blue`, `--iw-blue-deep`, `--iw-blue-dark`, `--iw-blue-50`, `--iw-blue-100`, etc.
- **Accent:** `--iw-pink`, `--iw-pink-dark`, `--iw-pink-light`
- **Quiet:** `--iw-quiet`, `--iw-quiet-bg`, `--iw-quiet-border`
- **Semantic:** `--iw-success`, `--iw-warning`, `--iw-danger` (all from guide: primary blue, destructive red)
- **UI:** `--iw-overlay-bg`, `--iw-overlay-surface`, `--iw-spine`, `--iw-hub`, `--iw-agent`

Tailwind classes like `bg-iw-primary`, `text-iw-primary` map to these. Do not introduce `--iw-teal`, `--iw-purple`, or other non-guide tokens.

## Spacing and typography

- `--font-size`: base 14px (html)
- `--spacing`: 0.25rem base
- `--radius`: 0.5rem default radius
- Container and text scale: see `@layer theme` in `index.css` for `--container-*`, `--text-*`, `--font-*`.

## Rule

Use semantic or `iw-*` tokens only; avoid hardcoded hex/rgb in components. For new UI, prefer Tailwind classes that reference these tokens (e.g. `bg-primary`, `text-iw-primary`).
