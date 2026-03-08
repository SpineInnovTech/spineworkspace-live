# Figma L1/L2 Design Integration

**Source:** `/Users/nirmal/Github` — IntegrateWise Business Operations Design, FIGMA_DESIGN_PROMPT.md, FIGMA_UI_DECISIONS.md

## Design Tokens Added (app.css)

### L1/L2 Workspace Colors
| Token | Value | Usage |
|-------|-------|-------|
| `--iw-bg-primary` | #0C1222 | Main background |
| `--iw-bg-secondary` | #151B2B | Cards, panels |
| `--iw-bg-tertiary` | #1E2535 | Elevated surfaces, inputs |
| `--iw-nav-primary` | #2D4A7C | Primary actions |
| `--iw-nav-hover` | #4A6A9C | Hover states |
| `--iw-text-primary` | #FFFFFF | Primary text |
| `--iw-text-secondary` | rgba(255,255,255,0.7) | Secondary text |
| `--iw-text-tertiary` | rgba(255,255,255,0.5) | Muted text |
| `--iw-border` | rgba(255,255,255,0.08) | Borders |
| `--iw-border-light` | rgba(255,255,255,0.1) | Input borders |

### Domain Colors
- CS: #10B981 | Sales: #0EA5E9 | RevOps: #8B5CF6 | Marketing: #EC4899
- Product: #6366F1 | Finance: #14B8A6 | Service: #F59E0B | Procurement: #84CC16
- IT: #64748B | Education: #F97316

### L2 Signal Colors
- Critical: #EF4444 | Warning: #F59E0B | Info: #3B82F6 | Success: #10B981

## L1 Workspace Shell Updates

- **Header:** 64px height (Figma spec)
- **Background:** #0C1222
- **View tabs:** Domain color for active Work tab (from workspace-config)
- **Search input:** Background #1E2535, border rgba(255,255,255,0.1)
- **Typography:** Plus Jakarta Sans (added to index.html)

## L2 Cognitive Drawer Updates

- **Bottom bar:** Background var(--iw-bg-tertiary), 16px top radius, shadow
- **Drawer panel:** Background var(--iw-bg-secondary), border, shadow
- **Intelligence cards:** `.iw-intelligence-card` — bg #151B2B, 12px radius, 20px padding
- **Signal variants:** `.iw-signal-critical`, `.iw-signal-warning`, `.iw-signal-info`, `.iw-signal-success` — 3px left border + colored glow

## Applied To

- `workspace-shell-new.tsx` — L1 header, tabs, search
- `l2-drawer-animated.tsx` — L2 drawer, Act/Approvals/Agents surfaces
- `panels/index.tsx` — SignalsPanel situation cards (severity-based signal styling)
