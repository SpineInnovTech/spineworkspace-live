/**
 * IntegrateWise Design System
 * 
 * Defines:
 * - Typography (fonts, sizes, weights)
 * - Spacing (scale, gaps, padding)
 * - Components (patterns, conventions)
 * - Interaction patterns (transitions, states)
 * - L1/L2 conventions (visual hierarchy)
 */

// ─────────────────────────────────────────────────────────────────────────────
// TYPOGRAPHY
// ─────────────────────────────────────────────────────────────────────────────

export const typography = {
  // Font families
  fonts: {
    sans: 'var(--font-sans, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif)',
    mono: 'var(--font-mono, "Fira Code", monospace)',
  },

  // Font sizes
  sizes: {
    xs: '0.75rem',      // 12px
    sm: '0.875rem',     // 14px
    base: '1rem',       // 16px
    lg: '1.125rem',     // 18px
    xl: '1.25rem',      // 20px
    '2xl': '1.5rem',    // 24px
    '3xl': '1.875rem',  // 30px
    '4xl': '2.25rem',   // 36px
    '5xl': '3rem',      // 48px
  },

  // Font weights
  weights: {
    light: 300,
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },

  // Line heights
  lineHeights: {
    tight: 1.25,
    normal: 1.5,
    relaxed: 1.625,
    loose: 2,
  },

  // Letter spacing
  letterSpacing: {
    tight: '-0.02em',
    normal: '0em',
    wide: '0.02em',
  },
}

// ─────────────────────────────────────────────────────────────────────────────
// SPACING
// ─────────────────────────────────────────────────────────────────────────────

export const spacing = {
  // Base scale (4px)
  scale: {
    0: '0px',
    1: '0.25rem',    // 4px
    2: '0.5rem',     // 8px
    3: '0.75rem',    // 12px
    4: '1rem',       // 16px
    5: '1.25rem',    // 20px
    6: '1.5rem',     // 24px
    8: '2rem',       // 32px
    10: '2.5rem',    // 40px
    12: '3rem',      // 48px
    16: '4rem',      // 64px
    20: '5rem',      // 80px
    24: '6rem',      // 96px
  },

  // Gaps (for flexbox/grid)
  gaps: {
    xs: '0.5rem',    // 8px
    sm: '1rem',      // 16px
    md: '1.5rem',    // 24px
    lg: '2rem',      // 32px
    xl: '3rem',      // 48px
  },

  // Padding presets
  padding: {
    xs: '0.5rem',
    sm: '1rem',
    md: '1.5rem',
    lg: '2rem',
    xl: '3rem',
  },

  // Margin presets
  margin: {
    xs: '0.5rem',
    sm: '1rem',
    md: '1.5rem',
    lg: '2rem',
    xl: '3rem',
  },
}

// ─────────────────────────────────────────────────────────────────────────────
// COLORS (Semantic Design Tokens)
// ─────────────────────────────────────────────────────────────────────────────

export const colors = {
  // Semantic tokens (use these in components)
  semantic: {
    background: 'var(--background)',
    foreground: 'var(--foreground)',
    muted: 'var(--muted)',
    'muted-foreground': 'var(--muted-foreground)',
    border: 'var(--border)',
    input: 'var(--input)',
    primary: 'var(--primary)',
    'primary-foreground': 'var(--primary-foreground)',
    secondary: 'var(--secondary)',
    'secondary-foreground': 'var(--secondary-foreground)',
    destructive: 'var(--destructive)',
    'destructive-foreground': 'var(--destructive-foreground)',
    success: 'var(--success)',
    'success-foreground': 'var(--success-foreground)',
    warning: 'var(--warning)',
    'warning-foreground': 'var(--warning-foreground)',
    info: 'var(--info)',
    'info-foreground': 'var(--info-foreground)',
  },

  // Neutral palette
  neutral: {
    50: '#f9fafb',
    100: '#f3f4f6',
    200: '#e5e7eb',
    300: '#d1d5db',
    400: '#9ca3af',
    500: '#6b7280',
    600: '#4b5563',
    700: '#374151',
    800: '#1f2937',
    900: '#111827',
  },
}

// ─────────────────────────────────────────────────────────────────────────────
// COMPONENTS
// ─────────────────────────────────────────────────────────────────────────────

export const components = {
  // Button variants
  button: {
    sizes: {
      xs: 'px-2 py-1 text-xs',
      sm: 'px-3 py-1.5 text-sm',
      md: 'px-4 py-2 text-base',
      lg: 'px-6 py-3 text-lg',
      xl: 'px-8 py-4 text-xl',
    },
    variants: {
      primary: 'bg-primary text-primary-foreground hover:bg-primary/90',
      secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/90',
      outline: 'border border-input bg-background hover:bg-muted',
      ghost: 'hover:bg-muted hover:text-foreground',
      destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
    },
  },

  // Card
  card: {
    base: 'rounded-lg border border-border bg-background p-6',
    hover: 'transition-shadow hover:shadow-lg',
  },

  // Input
  input: {
    base: 'flex rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground',
    focus: 'focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2',
  },

  // Badge
  badge: {
    sizes: {
      sm: 'text-xs px-2 py-1',
      md: 'text-sm px-3 py-1.5',
      lg: 'text-base px-4 py-2',
    },
    variants: {
      default: 'bg-primary text-primary-foreground',
      secondary: 'bg-secondary text-secondary-foreground',
      destructive: 'bg-destructive text-destructive-foreground',
      success: 'bg-success text-success-foreground',
      warning: 'bg-warning text-warning-foreground',
    },
  },
}

// ─────────────────────────────────────────────────────────────────────────────
// INTERACTION PATTERNS
// ─────────────────────────────────────────────────────────────────────────────

export const interactions = {
  // Transitions
  transitions: {
    fast: 'transition-all duration-150',
    normal: 'transition-all duration-300',
    slow: 'transition-all duration-500',
  },

  // Animations
  animations: {
    fadeIn: 'animate-in fade-in',
    slideIn: 'animate-in slide-in-from-top',
    pulse: 'animate-pulse',
  },

  // Focus states
  focus: {
    ring: 'focus:ring-2 focus:ring-primary focus:ring-offset-2',
    outline: 'focus:outline-2 focus:outline-offset-2 focus:outline-primary',
  },

  // Hover states
  hover: {
    brighten: 'hover:opacity-80',
    lift: 'hover:shadow-lg hover:-translate-y-0.5',
    dim: 'hover:opacity-60',
  },
}

// ─────────────────────────────────────────────────────────────────────────────
// L1/L2 CONVENTIONS (Visual Hierarchy)
// ─────────────────────────────────────────────────────────────────────────────

export const hierarchy = {
  // L1: Page/section titles
  l1: {
    fontSize: typography.sizes['4xl'],
    fontWeight: typography.weights.bold,
    lineHeight: typography.lineHeights.tight,
    marginBottom: spacing.scale['8'],
  },

  // L2: Subsection titles
  l2: {
    fontSize: typography.sizes['3xl'],
    fontWeight: typography.weights.semibold,
    lineHeight: typography.lineHeights.tight,
    marginBottom: spacing.scale['6'],
  },

  // L3: Cards/panels
  l3: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.semibold,
    lineHeight: typography.lineHeights.normal,
    marginBottom: spacing.scale['4'],
  },

  // L4: Labels/headers
  l4: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.medium,
    lineHeight: typography.lineHeights.normal,
    marginBottom: spacing.scale['2'],
  },

  // L5: Body text
  l5: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.normal,
    lineHeight: typography.lineHeights.relaxed,
    marginBottom: spacing.scale['2'],
  },

  // L6: Metadata/helper text
  l6: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.normal,
    lineHeight: typography.lineHeights.normal,
    color: 'var(--muted-foreground)',
  },
}

// ─────────────────────────────────────────────────────────────────────────────
// LAYOUT CONVENTIONS
// ─────────────────────────────────────────────────────────────────────────────

export const layout = {
  // Container sizes
  containers: {
    sm: 'max-w-sm',   // 24rem
    md: 'max-w-md',   // 28rem
    lg: 'max-w-lg',   // 32rem
    xl: 'max-w-xl',   // 36rem
    '2xl': 'max-w-2xl', // 42rem
    '3xl': 'max-w-3xl', // 48rem
    '4xl': 'max-w-4xl', // 56rem
    '5xl': 'max-w-5xl', // 64rem
    '6xl': 'max-w-6xl', // 72rem
    '7xl': 'max-w-7xl', // 80rem
  },

  // Grid
  grid: {
    columns: {
      1: 'grid-cols-1',
      2: 'grid-cols-2',
      3: 'grid-cols-3',
      4: 'grid-cols-4',
      6: 'grid-cols-6',
      12: 'grid-cols-12',
    },
    gap: 'gap-4',
  },

  // Flexbox
  flex: {
    row: 'flex flex-row',
    col: 'flex flex-col',
    center: 'flex items-center justify-center',
    between: 'flex items-center justify-between',
    start: 'flex items-start justify-start',
  },
}

// ─────────────────────────────────────────────────────────────────────────────
// SHADOWS (Depth)
// ─────────────────────────────────────────────────────────────────────────────

export const shadows = {
  none: 'shadow-none',
  sm: 'shadow-sm',
  md: 'shadow-md',
  lg: 'shadow-lg',
  xl: 'shadow-xl',
  '2xl': 'shadow-2xl',
}

// ─────────────────────────────────────────────────────────────────────────────
// BREAKPOINTS (Responsive)
// ─────────────────────────────────────────────────────────────────────────────

export const breakpoints = {
  xs: '320px',
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px',
}

// ─────────────────────────────────────────────────────────────────────────────
// EXPORT COMPLETE SYSTEM
// ─────────────────────────────────────────────────────────────────────────────

export const designSystem = {
  typography,
  spacing,
  colors,
  components,
  interactions,
  hierarchy,
  layout,
  shadows,
  breakpoints,
}
