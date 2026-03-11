/**
 * IntegrateWise Design Tokens — aligned with globals.css
 * Single source for JS/TS: use CSS variables in components when possible.
 * WCAG 2.1 AA. See docs/design/DESIGN_TOKENS.md (or UNIFIED_DESIGN_SYSTEM.md).
 */

// ============================================================================
// PRIMARY — Sky (actions, CTAs, links)
// ============================================================================

export const COLORS = {
  primary: "#0EA5E9",
  primaryLight: "#38BDF8",
  primaryDark: "#0284C7",

  // Teal — accent, secondary actions
  teal: "#14B8A6",
  tealLight: "#2DD4BF",
  tealDark: "#0D9488",

  // Brand (alias)
  brand: "#0EA5E9",
  brandLight: "#38BDF8",
  brandDark: "#0284C7",

  accent: "#D93D65",
  accentLight: "#F472B6",
  accentDark: "#BE123C",

  darkBase: "#0F172A",
  darkSecondary: "#1E293B",
  darkTertiary: "#334155",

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
  danger: "#DC2626",
  info: "#0284C7",

  pink: "#D93D65",
  purple: "#7C3AED",
  orange: "#D97706",

  white: "#FFFFFF",
  black: "#000000",
} as const;

// ============================================================================
// LEGACY MAPPING (migrate to COLORS)
// ============================================================================

export const LEGACY_COLORS = {
  oldBlue: "#3F5185",
  oldNavy: "#1E2A4A",
  oldGradientEnd: "#344573",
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
  buttonSecondary: COLORS.teal,
  buttonSecondaryHover: COLORS.tealDark,

  textPrimary: COLORS.neutral900,
  textSecondary: COLORS.neutral600,
  textMuted: COLORS.neutral500,
  textLight: COLORS.white,

  border: COLORS.neutral300,
  borderLight: COLORS.neutral200,
  borderDark: COLORS.neutral400,

  bgPage: COLORS.neutral50,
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
  primary: "[#0EA5E9]",
  primaryStrong: "[#0284C7]",
  primaryDark: "[#0369A1]",
  teal: "[#14B8A6]",
  tealDark: "[#0D9488]",
  accent: "[#D93D65]",
  accentLight: "[#F472B6]",
  accentDark: "[#BE123C]",
  darkBase: "[#0F172A]",
  darkSecondary: "[#1E293B]",
  darkTertiary: "[#334155]",
  success: "[#059669]",
  warning: "[#D97706]",
  danger: "[#DC2626]",
  pink: "[#D93D65]",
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
