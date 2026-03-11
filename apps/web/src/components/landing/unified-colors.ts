/**
 * Unified Color Mappings for IntegrateWise
 *
 * Figma brand palette — single source of truth.
 * Brand Blue: #3F5185  (logo connectors, primary buttons, links)
 * Brand Navy: #1E2A4A  (logo spine, deep headings)
 * Brand Pink: #F54476  (logo dot, accent CTAs, highlights)
 */

export const BRAND = {
  /** Primary brand blue — logo connectors, buttons, active states */
  blue: "#3F5185",
  /** Deep navy — logo spine, headings, dark surfaces */
  navy: "#1E2A4A",
  /** Accent pink — logo dot, CTAs, highlights */
  pink: "#F54476",
  /** Light variant of primary for dark mode */
  blueLight: "#5A6FA0",
  /** Dark variant of primary for hover states */
  blueDark: "#2E3D66",
  /** Light variant of pink for backgrounds */
  pinkLight: "#FDE8EF",
  /** Dark variant of pink for hover states */
  pinkDark: "#D93060",
} as const;

export const LANDING_COLORS = {
  // Headlines
  headlinePrimary: "text-[#1E2A4A]",
  headlinePrimaryClass: "#1E2A4A",

  headlineDark: "text-[#1E2A4A]",
  headlineDarkClass: "#1E2A4A",

  // Accent headlines
  accentPrimary: "text-[#F54476]",
  accentPrimaryClass: "#F54476",

  // CTA Buttons → Brand Blue primary
  ctaBackground: "bg-[#3F5185]",
  ctaBackgroundHover: "hover:bg-[#2E3D66]",
  ctaBackgroundClass: "#3F5185",
  ctaShadow: "shadow-[0px_25px_50px_0px_rgba(63,81,133,0.3)]",

  // Body text
  bodyText: "text-[#475569]",
  bodyTextClass: "#475569",

  // Subtle text
  subtleText: "text-[#94A3B8]",
  subtleTextClass: "#94A3B8",

  // Backgrounds
  pageBackground: "bg-[#E8EBF0]",
  sectionBackground: "bg-white",

  // Gradients
  gradientPrimary: "bg-[#3F5185]",
  gradientSecondary: "bg-[#F54476]",

  // Secondary text
  secondaryText: "text-[#3F5185]",
  secondaryTextClass: "#3F5185",
} as const;

/**
 * CSS class name mappings for quick replacement
 */
export const COLOR_REPLACEMENTS: Record<string, string> = {
  // OLD → NEW text colors
  'text-[#0ea5e9]': 'text-[#3F5185]',    // Sky → Brand Blue
  'text-[#0284c7]': 'text-[#1E2A4A]',    // Sky 600 → Navy
  'text-[#14b8a6]': 'text-[#F54476]',    // Teal → Pink
  'text-[#1e2a4a]': 'text-[#1E2A4A]',    // Navy stays
  'text-[#f54476]': 'text-[#F54476]',    // Pink stays
  'text-[#62748e]': 'text-[#475569]',    // Old muted → slate-600
  'text-[#90a1b9]': 'text-[#94A3B8]',    // Old subtle → slate-400

  // Background colors
  'bg-sky-500': 'bg-[#3F5185]',           // Sky → Brand Blue
  'bg-[#0ea5e9]': 'bg-[#3F5185]',
  'bg-[#f54476]': 'bg-[#F54476]',        // Pink stays

  // Shadows
  'shadow-[0px_25px_50px_0px_rgba(14,165,233,0.3)]':
    'shadow-[0px_25px_50px_0px_rgba(63,81,133,0.3)]',
  'shadow-[0px_25px_50px_0px_rgba(30,42,74,0.2)]':
    'shadow-[0px_25px_50px_0px_rgba(63,81,133,0.2)]',
};

/**
 * Inline style color replacements for SVGs and complex elements
 */
export const INLINE_COLOR_REPLACEMENTS: Record<string, string> = {
  '#0ea5e9': '#3F5185',   // Sky → Brand Blue
  '#0284c7': '#1E2A4A',   // Sky 600 → Navy
  '#14b8a6': '#F54476',   // Teal → Pink
};

export function getUnifiedColor(figmaColor: string): string {
  return COLOR_REPLACEMENTS[figmaColor] || figmaColor;
}

export function getUnifiedHex(figmaHex: string): string {
  return INLINE_COLOR_REPLACEMENTS[figmaHex] || figmaHex;
}
