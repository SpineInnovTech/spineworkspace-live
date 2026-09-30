/**
 * SpineWorkspace Design Tokens — Single Source of Truth
 * Used across all microfrontends for consistent styling
 */

export const iwTokens = {
  // Forest/Paper/Combo Palette (from apps/web/src/app.css)
  colors: {
    // Paper Base (Backgrounds)
    paper: "#f7f6f2",
    paperWarm: "#f0ede7",
    paperDeep: "#e4e0d6",

    // Ink (Texts)
    ink: "#0c0c0c",

    // Forest Canvas (Sidebar, Navigation)
    forest: "#1a1a1a",
    forestMid: "#2a2826",
    forestBright: "#5b814f",

    // Forest Green — accent, not foundation
    forestAccent: "#5b814f",
    forestAccentLight: "#7aa06f",

    // Gold (Complementary accent)
    gold: "#b8943f",
    goldLight: "#d4ac5a",
    goldPale: "#f0e0b0",

    // Neutrals & Accents
    slate: "#2a2826",
    slateMid: "#3a3835",
    red: "#d03131",
    rule: "#c8c3b8",
    ruleLight: "#d8d4ca",

    // Semantic Mappings
    background: "#f7f6f2",
    foreground: "#0c0c0c",
    card: "#f0ede7",
    cardForeground: "#0c0c0c",
    popover: "#f0ede7",
    popoverForeground: "#0c0c0c",
    primary: "#5b814f",
    primaryForeground: "#f7f6f2",
    secondary: "#f0ede7",
    secondaryForeground: "#0c0c0c",
    muted: "#e4e0d6",
    mutedForeground: "#2a2826",
    goldAccent: "#b8943f",
    goldAccentForeground: "#0c0c0c",
    destructive: "#d03131",
    destructiveForeground: "#f7f6f2",
    border: "#c8c3b8",
    input: "transparent",
    inputBackground: "#f0ede7",
    switchBackground: "#c8c3b8",
    ring: "#1a1a1a",
  },

  spacing: {
    xs: "4px",
    sm: "8px",
    md: "16px",
    lg: "24px",
    xl: "32px",
    "2xl": "48px",
    "3xl": "64px",
  },

  borderRadius: {
    xs: "4px",
    sm: "6px",
    md: "8px",
    lg: "10px",
    xl: "12px",
    "2xl": "16px",
    "3xl": "24px",
    full: "9999px",
  },

  typography: {
    fontFamily: {
      sans: "var(--font-sans, system-ui, -apple-system, sans-serif)",
      mono: "var(--font-mono, ui-monospace, SFMono-Regular, monospace)",
    },
    fontSize: {
      xs: "12px",
      sm: "14px",
      base: "16px",
      lg: "18px",
      xl: "20px",
      "2xl": "24px",
      "3xl": "30px",
      "4xl": "36px",
      "5xl": "48px",
    },
    fontWeight: {
      light: 300,
      normal: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
    },
  },

  // Shadows
  shadows: {
    sm: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
    md: "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)",
    lg: "0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)",
    xl: "0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)",
  },

  // Transitions
  transitions: {
    fast: "150ms ease",
    normal: "200ms ease",
    slow: "300ms ease",
  },
} as const;

// CSS Variable helpers
export const cssVars = {
  paper: "var(--iw-paper)",
  paperWarm: "var(--iw-paper-warm)",
  paperDeep: "var(--iw-paper-deep)",
  ink: "var(--iw-ink)",
  forest: "var(--iw-forest)",
  forestMid: "var(--iw-forest-mid)",
  forestBright: "var(--iw-forest-bright)",
  forestAccent: "var(--iw-forest-accent)",
  forestAccentLight: "var(--iw-forest-accent-light)",
  gold: "var(--iw-gold)",
  goldLight: "var(--iw-gold-light)",
  goldPale: "var(--iw-gold-pale)",
  slate: "var(--iw-slate)",
  slateMid: "var(--iw-slate-mid)",
  red: "var(--iw-red)",
  rule: "var(--iw-rule)",
  ruleLight: "var(--iw-rule-light)",
  background: "var(--background)",
  foreground: "var(--foreground)",
  card: "var(--card)",
  cardForeground: "var(--card-foreground)",
  primary: "var(--primary)",
  primaryForeground: "var(--primary-foreground)",
  secondary: "var(--secondary)",
  secondaryForeground: "var(--secondary-foreground)",
  muted: "var(--muted)",
  mutedForeground: "var(--muted-foreground)",
  goldAccent: "var(--iw-gold-accent)",
  goldAccentForeground: "var(--iw-gold-accent-foreground)",
  destructive: "var(--destructive)",
  destructiveForeground: "var(--destructive-foreground)",
  border: "var(--border)",
  input: "var(--input)",
  inputBackground: "var(--input-background)",
  ring: "var(--ring)",
} as const;

export type IWTokens = typeof iwTokens;
