/**
 * IntegrateWise Color Palette
 * Enterprise-Grade Design System
 *
 * WCAG AA compliant (4.5:1 text, 3:1 UI)
 * Refined neutrals, semantic clarity
 *
 * Light:  #FAFBFC bg, #2563EB primary
 * Dark:   #0F172A bg, #3B82F6 primary
 */

// ============================================================================
// PRIMARY COLORS - Enterprise Blue System
// ============================================================================

export const COLORS = {
  // Primary — enterprise blue (WCAG AA)
  primary: "#2563EB",
  primaryLight: "#3B82F6",
  primaryDark: "#1D4ED8",

  // Brand (logo blue — accent use)
  brand: "#4256AB",
  brandLight: "#5A6FC0",
  brandDark: "#3347A0",

  // Accent (logo pink — CTAs only)
  accent: "#EE4B75",
  accentLight: "#F472B6",
  accentDark: "#DB2777",

  // Dark Base (workspace)
  darkBase: "#0F172A",
  darkSecondary: "#1E293B",
  darkTertiary: "#334155",

  // Neutral scale — enterprise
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

  // Semantic (WCAG AA)
  success: "#059669",
  warning: "#D97706",
  danger: "#DC2626",
  info: "#0284C7",

  // Brand accents
  pink: "#EE4B75",
  purple: "#7C3AED",
  orange: "#D97706",

  white: "#FFFFFF",
  black: "#000000",
} as const;

// ============================================================================
// LEGACY MAPPING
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
  buttonSecondary: COLORS.accent,
  buttonSecondaryHover: COLORS.accentDark,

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
// TAILWIND-COMPATIBLE
// ============================================================================

export const TW_COLORS = {
  primary: "[#2563EB]",
  primaryStrong: "[#1D4ED8]",
  primaryDark: "[#1E40AF]",

  accent: "[#EE4B75]",
  accentLight: "[#F472B6]",
  accentDark: "[#DB2777]",

  darkBase: "[#0F172A]",
  darkSecondary: "[#1E293B]",
  darkTertiary: "[#334155]",

  success: "[#059669]",
  warning: "[#D97706]",
  danger: "[#DC2626]",
  pink: "[#EE4B75]",
  purple: "[#7C3AED]",
  orange: "[#D97706]",
} as const;

// ============================================================================
// GRADIENTS
// ============================================================================

export const GRADIENTS = {
  primaryToDark: `from-${TW_COLORS.primary} to-${TW_COLORS.darkBase}`,
  primaryToAccent: `from-${TW_COLORS.primary} to-${TW_COLORS.accent}`,
  heroGradient: `from-${TW_COLORS.primary} to-${TW_COLORS.primaryDark}`,
  darkVertical: `from-${TW_COLORS.darkBase} via-${TW_COLORS.purple} to-${TW_COLORS.orange}`,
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
