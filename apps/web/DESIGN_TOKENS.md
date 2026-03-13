# Design tokens (single source of truth)

Design tokens live in **`src/index.css`**: Tailwind v4 `@layer theme` (generated palette) plus custom `:root` / `.dark` blocks at the bottom of the file.

## Semantic tokens (use these in components)

| Token | Purpose |
|-------|---------|
| `--background`, `--foreground` | Page and text |
| `--primary`, `--primary-foreground` | Primary actions |
| `--card`, `--muted`, `--accent` | Surfaces and secondary UI |
| `--border`, `--ring`, `--input` | Borders and focus |
| `--destructive` | Errors and destructive actions |
| `--sidebar-*` | Sidebar theme (sidebar, sidebar-foreground, sidebar-primary, etc.) |

## IntegrateWise brand tokens

Defined in `:root` and `.dark` in `src/index.css`:

- **Primary:** `--iw-blue` (primary green/teal), `--iw-blue-deep`, `--iw-blue-dark`, `--iw-blue-50`, `--iw-blue-100`, etc.
- **Semantic:** `--iw-success`, `--iw-warning`, `--iw-danger`, `--iw-purple`, `--iw-pink`, `--iw-teal`
- **UI:** `--iw-overlay-bg`, `--iw-overlay-surface`, `--iw-spine`, `--iw-hub`, `--iw-agent`

Tailwind classes like `bg-iw-primary`, `text-iw-primary`, `hover:bg-iw-primary-dark` are configured via the Tailwind theme (see build pipeline) and map to these or to `--primary` where applicable.

## Spacing and typography

- `--font-size`: base 14px (html)
- `--spacing`: 0.25rem base
- `--radius`: 0.5rem default radius
- Container and text scale: see `@layer theme` in `index.css` for `--container-*`, `--text-*`, `--font-*`.

## Rule

Use semantic or `iw-*` tokens only; avoid hardcoded hex/rgb in components. For new UI, prefer Tailwind classes that reference these tokens (e.g. `bg-primary`, `text-iw-primary`).
