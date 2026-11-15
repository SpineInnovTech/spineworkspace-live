/**
 * One Access Network — paper-and-forest design tokens.
 * Quiet enterprise identity: neutral surfaces, forest green primary,
 * restrained semantic colors. Shared across auth, activation, connector.
 */

export const tokens = {
  color: {
    // Neutral paper surfaces (light) and ink surfaces (dark)
    background: "var(--oa-background)",
    foreground: "var(--oa-foreground)",
    card: "var(--oa-card)",
    cardForeground: "var(--oa-card-foreground)",
    popover: "var(--oa-popover)",
    popoverForeground: "var(--oa-popover-foreground)",
    // Forest green primary
    primary: "var(--oa-primary)",
    primaryForeground: "var(--oa-primary-foreground)",
    secondary: "var(--oa-secondary)",
    secondaryForeground: "var(--oa-secondary-foreground)",
    muted: "var(--oa-muted)",
    mutedForeground: "var(--oa-muted-foreground)",
    accent: "var(--oa-accent)",
    accentForeground: "var(--oa-accent-foreground)",
    // Semantics
    destructive: "var(--oa-destructive)",
    destructiveForeground: "var(--oa-destructive-foreground)",
    success: "var(--oa-success)",
    warning: "var(--oa-warning)",
    info: "var(--oa-info)",
    // Lines
    border: "var(--oa-border)",
    input: "var(--oa-input)",
    ring: "var(--oa-ring)",
  },
  radius: {
    sm: "calc(var(--oa-radius) - 2px)",
    md: "var(--oa-radius)",
    lg: "calc(var(--oa-radius) + 4px)",
  },
} as const;

export type Token = typeof tokens;
