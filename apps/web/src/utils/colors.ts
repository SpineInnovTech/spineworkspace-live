/**
 * IntegrateWise Design Tokens — Product Brand Color Guide only
 * Aligned with globals.css. See docs/PRODUCT_BRAND_COLOR_GUIDE.md
 * Only primary, secondary, destructive, quiet, and official logo colors.
 */

// ============================================================================
// PRIMARY — Brand Blue (logo, actions, CTAs, links)
// ============================================================================

export const COLORS = {
  primary: "#4356A9",
  primaryLight: "#55608C",
  primaryDark: "#232D42",

  brand: "#4356A9",
  brandLight: "#55608C",
  brandDark: "#232D42",

  accent: "#EB4F72",
  accentLight: "#F5DFEC",
  accentDark: "#D9637F",

  navy: "#232D42",
  navyLight: "#333944",
  navyDark: "#1D1E21",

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

  quiet: "#636A82",
  quietBg: "#F2F3F4",
  quietBorder: "#E5E8F4",

  destructive: "#DC2626",
  destructiveMuted: "#B91C1C",
  success: "#4356A9",
  warning: "#B91C1C",
  danger: "#DC2626",
  info: "#4356A9",

  pink: "#EB4F72",
  background: "#EDEEF0",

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

  bgPage: "#EDEEF0",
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
  primary: "[#4356A9]",
  primaryStrong: "[#232D42]",
  primaryDark: "[#1D1E21]",
  accent: "[#EB4F72]",
  accentLight: "[#F5DFEC]",
  accentDark: "[#D9637F]",
  darkBase: "[#1D1E21]",
  darkSecondary: "[#232D42]",
  darkTertiary: "[#333944]",
  quiet: "[#636A82]",
  success: "[#4356A9]",
  warning: "[#B91C1C]",
  danger: "[#DC2626]",
  pink: "[#EB4F72]",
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
