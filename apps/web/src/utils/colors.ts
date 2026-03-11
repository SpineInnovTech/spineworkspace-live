/**
 * IntegrateWise Design Tokens — aligned with globals.css
 * Single source for JS/TS: use CSS variables in components when possible.
 * WCAG 2.1 AA. See docs/design/DESIGN_TOKENS.md (or UNIFIED_DESIGN_SYSTEM.md).
 *
 * Brand Blue:  #3F5185  — logo connectors, primary buttons, links
 * Brand Navy:  #1E2A4A  — logo spine, headings, dark surfaces
 * Brand Pink:  #F54476  — logo dot, accent CTAs, highlights
 */

// ============================================================================
// PRIMARY — Brand Blue (actions, CTAs, links)
// ============================================================================

export const COLORS = {
  primary: "#3F5185",
  primaryLight: "#5A6FA0",
  primaryDark: "#2E3D66",

  // Teal — accent, secondary actions (retained for semantic use)
  teal: "#14B8A6",
  tealLight: "#2DD4BF",
  tealDark: "#0D9488",

  // Brand (alias)
  brand: "#3F5185",
  brandLight: "#5A6FA0",
  brandDark: "#2E3D66",

  accent: "#F54476",
  accentLight: "#FF6B94",
  accentDark: "#D93060",

  // Navy — deep headings, dark surfaces
  navy: "#1E2A4A",
  navyLight: "#2E3D66",
  navyDark: "#141D35",

  darkBase: "#141D35",
  darkSecondary: "#1E2A4A",
  darkTertiary: "#2E3D66",

  neutral50: "#F8FAFC",
  neutral100: "#F1F5F9",
  neutral200: "#E2E8F0",
  neutral300: "#CBD5E1",
  neutral400: "#94A3B8",
  neutral500: "#64748B",
  neutral600: "#475569",
  neutral700: "#334155",
  neutral800: "#1E293B",
  neutral900: "#0F172A",
  neutral950: "#020617",

  success: "#059669",
  warning: "#D97706",
  danger: "#F54476",
  info: "#3F5185",

  pink: "#F54476",
  purple: "#7C3AED",
  orange: "#D97706",

  white: "#FFFFFF",
  black: "#000000",
} as const;

// ============================================================================
// LEGACY MAPPING (these ARE the current brand values now)
// ============================================================================

export const LEGACY_COLORS = {
  oldBlue: "#3F5185",
  oldNavy: "#1E2A4A",
  oldGradientEnd: "#2E3D66",
} as const;

// ============================================================================
// CONTEXTUAL MAPPINGS
// ============================================================================

export const UI_COLORS = {
  sidebarBg: COLORS.darkBase,
  sidebarText: COLORS.neutral200,
  sidebarActiveBg: COLORS.primary,
  sidebarActiveText: COLORS.white,

  buttonPrimary: COLORS.primary,
  buttonPrimaryHover: COLORS.primaryDark,
  buttonSecondary: COLORS.accent,
  buttonSecondaryHover: COLORS.accentDark,

  textPrimary: COLORS.navy,
  textSecondary: COLORS.neutral600,
  textMuted: COLORS.neutral500,
  textLight: COLORS.white,

  border: COLORS.neutral300,
  borderLight: COLORS.neutral200,
  borderDark: COLORS.neutral400,

  bgPage: "#E8EBF0",
  bgWhite: COLORS.white,
  bgCard: COLORS.white,
  bgDark: COLORS.darkBase,
  bgDarkSecondary: COLORS.darkSecondary,

  success: COLORS.success,
  warning: COLORS.warning,
  danger: COLORS.danger,
  info: COLORS.info,
} as const;

// ============================================================================
// TAILWIND-COMPATIBLE (arbitrary values)
// ============================================================================

export const TW_COLORS = {
  primary: "[#3F5185]",
  primaryStrong: "[#2E3D66]",
  primaryDark: "[#1E2A4A]",
  teal: "[#14B8A6]",
  tealDark: "[#0D9488]",
  accent: "[#F54476]",
  accentLight: "[#FF6B94]",
  accentDark: "[#D93060]",
  darkBase: "[#141D35]",
  darkSecondary: "[#1E2A4A]",
  darkTertiary: "[#2E3D66]",
  success: "[#059669]",
  warning: "[#D97706]",
  danger: "[#F54476]",
  pink: "[#F54476]",
  purple: "[#7C3AED]",
  orange: "[#D97706]",
} as const;

// ============================================================================
// SPACING (mirrors globals.css --space-*)
// ============================================================================

export const SPACING = {
  space1: "0.25rem",
  space2: "0.5rem",
  space3: "0.75rem",
  space4: "1rem",
  space6: "1.5rem",
  space8: "2rem",
  space12: "3rem",
} as const;

// ============================================================================
// HELPERS
// ============================================================================

export function withOpacity(hex: string, opacity: number): string {
  const opacityHex = Math.round((opacity / 100) * 255)
    .toString(16)
    .padStart(2, "0");
  return `${hex}${opacityHex}`;
}

export function bgColor(color: keyof typeof TW_COLORS): string {
  return `bg-${TW_COLORS[color]}`;
}

export function textColor(color: keyof typeof TW_COLORS): string {
  return `text-${TW_COLORS[color]}`;
}

export function borderColor(color: keyof typeof TW_COLORS): string {
  return `border-${TW_COLORS[color]}`;
}

export default COLORS;
