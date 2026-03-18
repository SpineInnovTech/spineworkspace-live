Color System Migration Guide

Overview

Migrating from the old blue–navy palette to the new Blue–Teal atmospheric system, with:

- Softer neutral light surfaces for marketing and content.

- A dark atmospheric workspace shell and sidebar.

- Centralized tokens in ‎⁠/styles/globals.css⁠ and ‎⁠/utils/colors.ts⁠.

Color Mappings

Primary Brand Colors

Old Color

New Token / Hex

Usage

‎⁠#3F5185⁠

‎⁠#38BDF8⁠ / ‎⁠primary⁠

Default primary blue for buttons, links, interactive UI

‎⁠#3F5185⁠

‎⁠#0EA5E9⁠

Stronger primary for focus rings, charts, key accents

‎⁠#1E2A4A⁠

‎⁠#0C1222⁠

Dark navy for headers, workspace shell, sidebar

‎⁠#344573⁠

‎⁠#0284C7⁠

Gradient end, richer blues, hover and emphasis states

In light mode, use ‎⁠#38BDF8⁠ as the everyday primary. Reserve ‎⁠#0EA5E9⁠ for emphasis and data viz.

Surface & Neutral Tokens (from ‎⁠globals.css⁠)

Light mode (excerpt):

- ‎⁠--background: #F9FAFB⁠ — soft page background.

- ‎⁠--card: #FFFFFF⁠ — crisp cards on top of the soft base.

- ‎⁠--secondary: #F3F4F6⁠, ‎⁠--muted: #E5E7EB⁠ — secondary/muted surfaces.

- ‎⁠--accent: #E2E8F0⁠ — borders, scrollbars, subtle dividers.

Dark mode (workspace shell):

- ‎⁠--background: #0C1222⁠

- ‎⁠--card: #131B2E⁠

- Sidebar: ‎⁠--sidebar: #080E1A⁠, ‎⁠--sidebar-primary: #38BDF8⁠.

Import Patternimport { COLORS, TW_COLORS, UI_COLORS } from '@/utils/colors';

‎⁠COLORS⁠ and ‎⁠TW_COLORS⁠ mirror the CSS tokens in ‎⁠globals.css⁠ so we never hard‑code hex values in components.

Usage Examples

Inline Styles (React / JSX)// Before

style={{ backgroundColor: '#3F5185' }}

// After

import { COLORS } from '@/utils/colors';

style={{ backgroundColor: COLORS.primary }} // default

// or, for stronger emphasis (focus/hero elements):

style={{ backgroundColor: COLORS.primaryStrong }}

Tailwind Classes// Before

className="bg-[#3F5185] text-white"

// After (using token-mapped Tailwind name)

import { TW_COLORS } from '@/utils/colors';

className={`bg-${TW_COLORS.primary} text-white`}

When not interpolating:// Before

className="bg-[#3F5185]"

// After (aligned to new palette)

className="bg-sky-400" // or "bg-sky-500" for emphasis

Direct Replacement (Temporary / One‑Off)// Before

className="bg-[#3F5185]"

// After

className="bg-[#38BDF8]" // matches current primary

// or

className="bg-[#0EA5E9]" // strong accent

Direct hex replacement is acceptable as a bridge, but new code should prefer ‎⁠COLORS⁠ / ‎⁠TW_COLORS⁠.

Files Updated

✅ Completed

- ‎⁠/App.tsx⁠

- ‎⁠/components/landing/Hero.tsx⁠

- ‎⁠/components/landing/Audience.tsx⁠

- ‎⁠/components/landing/AudiencePage.tsx⁠

- ‎⁠/utils/colors.ts⁠ (NEW)

- ‎⁠/styles/globals.css⁠ (new Teal‑Blue tokens, softened light base)

🔄 In Progress – Workspace Components (High Priority)

- ‎⁠/components/DashboardShell.tsx⁠ (23 instances)

- ‎⁠/components/intelligence-overlay-new.tsx⁠ (7 instances)

- ‎⁠/components/architecture-visualization.tsx⁠ (6 instances)

- ‎⁠/components/dashboard-view.tsx⁠ (1 instance)

- ‎⁠/components/integrations-hub.tsx⁠ (1 instance)

- ‎⁠/components/LayerAudit.tsx⁠ (1 instance)

- ‎⁠/components/sidebar.tsx⁠ (verify no legacy emerald/violet/pink)

- ‎⁠/components/workspace-shell.tsx⁠ (verify only brand tokens are used)

🔄 In Progress – Landing Pages

- ‎⁠/components/landing/Comparison.tsx⁠ (5 instances)

- ‎⁠/components/landing/Differentiators.tsx⁠ (4 instances)

- ‎⁠/components/landing/DifferentiatorsDetail.tsx⁠ (3 instances)

- ‎⁠/components/landing/Footer.tsx⁠ (1 instance)

- ‎⁠/components/landing/GenericPage.tsx⁠ (2 instances)

- ‎⁠/components/landing/Integrations.tsx⁠ (4 instances)

- ‎⁠/components/landing/Navbar.tsx⁠ (9 instances)

- ‎⁠/components/landing/Pillars.tsx⁠ (9 instances)

- ‎⁠/components/landing/Pricing.tsx⁠ (9 instances)

- ‎⁠/components/landing/PricingPage.tsx⁠ (15 instances)

- ‎⁠/components/landing/TechnicalPage.tsx⁠ (13+ instances)

- ‎⁠/components/landing/sections.tsx⁠ (20+ instances)

Migration Steps

1. ✅ Centralize tokens

▫ ‎⁠/styles/globals.css⁠ defines CSS variables for light/dark.

▫ ‎⁠/utils/colors.ts⁠ and ‎⁠TW_COLORS⁠ expose the same palette to JS/TS and Tailwind.

2. 🔄 Update workspace shell & sidebars

▫ Replace all hard‑coded legacy blues (‎⁠#3F5185⁠, ‎⁠#1E2A4A⁠, ‎⁠#344573⁠) with ‎⁠COLORS⁠ / ‎⁠TW_COLORS⁠ / CSS vars.

▫ Ensure sidebar uses ‎⁠--sidebar⁠, ‎⁠--sidebar-primary⁠, and related tokens.

3. 🔄 Update workspace feature components

▫ ‎⁠DashboardShell⁠, ‎⁠intelligence-overlay-new⁠, domain shells, and visualizations.

▫ Remove any non‑tokenized emerald/violet/pink that are not part of the brand set.

4. 🔄 Update landing pages

▫ Use ‎⁠--background⁠ / ‎⁠--card⁠ for surfaces.

▫ Use ‎⁠COLORS.primary⁠ / ‎⁠TW_COLORS.primary⁠ for CTAs and links.

▫ Avoid local hex codes; rely on tokens.

5. ⏭️ Visual QA

▫ Check light and dark mode across:

⁃ Marketing (landing, pricing, technical),

⁃ Workspace (Personal / Team / Work, deep dives),

⁃ Integrations and overlays.

▫ Verify hover, active, and focus states use the new palette.

6. ⏭️ Remove legacy colors

▫ Search for ‎⁠#3F5185⁠, ‎⁠#1E2A4A⁠, ‎⁠#344573⁠, and other non‑token hex values.

▫ Replace with token references or Tailwind semantic classes.

Color System Benefits

- Single source of truth for brand and UI colors.

- Type‑safe usage via ‎⁠COLORS⁠, ‎⁠TW_COLORS⁠, and ‎⁠UI_COLORS⁠.

- Easy palette changes: adjust in one place, propagate everywhere.

- Consistency across:

▫ Inline styles,

▫ Tailwind classes,

▫ CSS variables.

- Clear separation of concerns:

▫ Light marketing surfaces are soft and neutral.

▫ Workspace shell is dark and atmospheric.

▫ Blues/teals are accents, not backgrounds.

Notes

- ‎⁠/components/website/\*⁠ and newer components already use CSS variables and are mostly compliant.

- Domain‑specific workspace views must only use design tokens (no bespoke per‑domain color palettes). Differentiation comes from labels, icons, and layout, not new colors.

- When adding new UI, always:

▫ Start from tokens in ‎⁠globals.css⁠,

▫ Then map them through ‎⁠/utils/colors.ts⁠ instead of inventing fresh hex codes.
