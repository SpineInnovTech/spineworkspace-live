/**
 * Unified Color Mappings for Landing Pages
 * 
 * Converts Figma design tokens to IntegrateWise Blue-Teal system.
 * All landing pages now use the same colors as the app workspace.
 */

export const LANDING_COLORS = {
  // Figma Navy → Sky Blue
  headlinePrimary: "text-[#0ea5e9]",        // Was #1e2a4a (navy)
  headlinePrimaryClass: "#0ea5e9",
  
  // Figma Dark Slate → Darker Blue
  headlineDark: "text-[#0284c7]",           // Was #0f172b (almost black)
  headlineDarkClass: "#0284c7",
  
  // Figma Bright Pink → Sky Blue (for consistency)
  // Or keep as Teal for accent
  accentPrimary: "text-[#14b8a6]",          // Was #f54476 (pink) → now Teal
  accentPrimaryClass: "#14b8a6",
  
  // CTA Buttons → Sky Blue primary
  ctaBackground: "bg-sky-500",              // Was #f54476 → now Sky 500
  ctaBackgroundHover: "hover:bg-sky-600",
  ctaBackgroundClass: "#0ea5e9",
  ctaShadow: "shadow-[0px_25px_50px_0px_rgba(14,165,233,0.3)]", // Sky blue glow
  
  // Body text → Muted slate (keep similar to Figma)
  bodyText: "text-[#64748b]",               // Was #62748e → close match
  bodyTextClass: "#64748b",
  
  // Subtle text → Light slate
  subtleText: "text-[#94a3b8]",             // Was #90a1b9 → close match
  subtleTextClass: "#94a3b8",
  
  // Backgrounds (keep as-is)
  pageBackground: "bg-[#f5f6fa]",
  sectionBackground: "bg-white",
  
  // Gradient blurs → Sky Blue + Teal
  gradientPrimary: "bg-sky-500",            // Was #f54476
  gradientSecondary: "bg-teal-500",
  
  // Integration logos, secondary headlines
  secondaryText: "text-[#0ea5e9]",          // Was #1e2a4a
  secondaryTextClass: "#0ea5e9",
} as const;

/**
 * CSS class name mappings for quick replacement
 */
export const COLOR_REPLACEMENTS: Record<string, string> = {
  // Text colors
  'text-[#1e2a4a]': 'text-[#0ea5e9]',      // Navy → Sky Blue
  'text-[#0f172b]': 'text-[#0284c7]',      // Dark slate → Sky 600
  'text-[#f54476]': 'text-[#14b8a6]',      // Pink → Teal
  'text-[#62748e]': 'text-[#64748b]',      // Muted blue → Muted slate
  'text-[#90a1b9]': 'text-[#94a3b8]',      // Light blue → Light slate
  
  // Background colors
  'bg-[#f54476]': 'bg-sky-500',            // Pink → Sky Blue
  'bg-[#1e2a4a]': 'bg-[#0ea5e9]',          // Navy → Sky Blue
  
  // Shadows
  'shadow-[0px_25px_50px_0px_rgba(245,68,118,0.3)]': 
    'shadow-[0px_25px_50px_0px_rgba(14,165,233,0.3)]',  // Pink glow → Sky glow
  'shadow-[0px_25px_50px_0px_rgba(30,42,74,0.2)]':
    'shadow-[0px_25px_50px_0px_rgba(14,165,233,0.2)]',  // Navy shadow → Sky shadow
};

/**
 * Inline style color replacements for SVGs and complex elements
 */
export const INLINE_COLOR_REPLACEMENTS: Record<string, string> = {
  '#1e2a4a': '#0ea5e9',  // Navy → Sky Blue
  '#0f172b': '#0284c7',  // Dark → Sky 600
  '#f54476': '#14b8a6',  // Pink → Teal
  '#62748e': '#64748b',  // Muted blue → Muted slate
  '#90a1b9': '#94a3b8',  // Light blue → Light slate
};

/**
 * Helper function to get Tailwind class for a color
 */
export function getUnifiedColor(figmaColor: string): string {
  return COLOR_REPLACEMENTS[figmaColor] || figmaColor;
}

/**
 * Helper function to get hex value for inline styles
 */
export function getUnifiedHex(figmaHex: string): string {
  return INLINE_COLOR_REPLACEMENTS[figmaHex] || figmaHex;
}
