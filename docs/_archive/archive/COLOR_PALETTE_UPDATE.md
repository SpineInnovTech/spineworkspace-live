# IntegrateWise Color Palette Update
## Soft & Eye-Friendly Theme

### Design Philosophy
- **Less stressful to eyes**: Reduced saturation across all colors
- **Cool yet warm**: Blue tones (cool) balanced with coral/rose accents (warm)
- **Professional comfort**: Optimized for long usage sessions

---

### Primary Colors (Cool - Blue Family)

| Token | Hex | Usage |
|-------|-----|-------|
| `--brand-primary` | `#5A7AA0` | Primary buttons, links, active states |
| `--brand-primary-dark` | `#4A6A8A` | Hover states, emphasis |
| `--brand-primary-light` | `#7A9AB8` | Light backgrounds, dark mode primary |
| `--brand-primary-soft` | `#E8EEF4` | Subtle backgrounds, selected states |

### Accent Colors (Warm - Coral/Rose Family)

| Token | Hex | Usage |
|-------|-----|-------|
| `--brand-accent` | `#C97A8A` | CTAs, highlights, "Next Phase" buttons |
| `--brand-accent-dark` | `#B86A7A` | Hover on accent elements |
| `--brand-accent-light` | `#D99AA8` | Light accent backgrounds |
| `--brand-accent-soft` | `#F5E8EB` | Subtle accent fills, badges |

### Neutral Grays (Warm Undertones)

| Token | Hex | Usage |
|-------|-----|-------|
| `--brand-gray-50` | `#FAFBFC` | Card backgrounds |
| `--brand-gray-100` | `#F0F2F5` | Secondary backgrounds |
| `--brand-gray-200` | `#E1E5EB` | Borders, dividers |
| `--brand-gray-300` | `#C5CCD6` | Disabled states |
| `--brand-gray-400` | `#9AA5B3` | Placeholder text |
| `--brand-gray-500` | `#7A8595` | Secondary text |
| `--brand-gray-600` | `#5A6575` | Body text |
| `--brand-gray-700` | `#3D4858` | Headings |
| `--brand-gray-800` | `#2A3442` | Primary text |
| `--brand-gray-900` | `#1A2230` | Dark backgrounds |

### Semantic Colors (Softened)

| Token | Hex | Usage |
|-------|-----|-------|
| `--brand-success` | `#5BA88A` | Success states, positive indicators |
| `--brand-warning` | `#D4A05A` | Warnings, attention needed |
| `--brand-error` | `#C75B5B` | Errors, destructive actions |

### Background Colors

| Token | Hex | Usage |
|-------|-----|-------|
| `--background` | `#F7F8FA` | App background (warm off-white) |
| `--card` | `#FFFFFF` | Card surfaces |
| `--sidebar` | `#FAFBFC` | Sidebar background |

---

### Dark Mode Colors

| Token | Hex | Usage |
|-------|-----|-------|
| `--background` | `#1A2230` | Dark app background |
| `--card` | `#222A38` | Dark card surfaces |
| `--primary` | `#7A9AB8` | Dark mode primary (lighter for contrast) |
| `--secondary` | `#2A3442` | Dark secondary surfaces |
| `--muted` | `#2A3442` | Dark muted backgrounds |
| `--border` | `#3D4858` | Dark borders |

---

### Signal Colors (L2 Intelligence)

| Token | Hex | Usage |
|-------|-----|-------|
| `--iw-signal-critical` | `#C75B5B` | Critical alerts (soft red) |
| `--iw-signal-warning` | `#D4A05A` | Warnings (soft amber) |
| `--iw-signal-info` | `#5A7AA0` | Info (primary blue) |
| `--iw-signal-success` | `#5BA88A` | Success (soft teal) |

---

### Chart Colors (Coordinated)

| Token | Hex | Usage |
|-------|-----|-------|
| `--chart-1` | `#5A7AA0` | Primary data |
| `--chart-2` | `#6A9A9A` | Secondary data (teal) |
| `--chart-3` | `#8A8AB5` | Tertiary data (lavender) |
| `--chart-4` | `#C97A8A` | Accent data (coral) |
| `--chart-5` | `#7AA88A` | Success data (sage) |

---

### Comparison with Previous

| Element | Old | New | Change |
|---------|-----|-----|--------|
| Primary | `#4154A3` → `#3B5B9C` | `#5A7AA0` | Desaturated, lighter |
| Accent | `#EB4379` → `#D14B6C` | `#C97A8A` | Muted, warmer coral |
| Background | `#EDF0F5` | `#F7F8FA` | Warmer off-white |
| Text | `#1B2544` | `#2A3442` | Slightly lighter |
| Success | `#10B981` | `#5BA88A` | Muted teal |
| Warning | `#F59E0B` | `#D4A05A` | Muted amber |
| Error | `#EF4444` | `#C75B5B` | Muted rose |

---

### Files Updated

1. `apps/web/src/app.css` - Main theme variables
2. `apps/web/src/figma-theme-merged.css` - Figma design tokens
3. `apps/web/src/components/bridge/bridge.css` - Bridge UI colors

---

### Logo Alignment

The new palette aligns with the IntegrateWise logo:
- **Logo Blue**: `#3B5B9C` → Primary adjusted to `#5A7AA0` (softer version)
- **Logo Red/Coral**: `#D14B5D` → Accent adjusted to `#C97A8A` (softer coral)

Both colors maintain the brand identity while being gentler on the eyes.
