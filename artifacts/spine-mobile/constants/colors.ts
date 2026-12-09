/**
 * SpineWorkspace Design Language v1 — Mobile Semantic Tokens
 * Synchronized with packages/design-system/src/foundation/tokens.css (--iw-*).
 * Enterprise-standard semantic system: light-first with full dark mode.
 */

const light = {
  // Legacy aliases
  text: '#032D60',
  tint: '#0176D3',

  // Core surfaces
  background: '#F3F6F9',
  backgroundSecondary: '#F8F8FA',
  foreground: '#032D60',
  secondaryForeground: '#425466',

  // Cards / elevated surfaces
  card: '#FFFFFF',
  cardElevated: '#FFFFFF',
  cardForeground: '#032D60',
  sunken: '#F3F4F6',

  // Brand shell & spine accents
  shell: '#032D60',
  shellForeground: '#FFFFFF',
  spine: '#1BA784',

  // Primary action color
  primary: '#0176D3',
  primaryHover: '#0B5CAB',
  primarySoft: '#EAF4FF',
  primaryForeground: '#FFFFFF',
  link: '#0B5CAB',

  // Secondary / muted surfaces
  secondary: '#F3F4F6',
  muted: '#F3F4F6',
  mutedForeground: '#53657C',

  // Accent highlights
  accent: '#EAF4FF',
  accentForeground: '#0B5CAB',

  // Status semantic pairs (WCAG AA compliant)
  success: '#0D9488',
  successFill: '#CCFBF1',
  successText: '#115E59',

  warning: '#F97316',
  warningFill: '#FEF3C7',
  warningText: '#92400E',

  info: '#2563EB',
  infoFill: '#DBEAFE',
  infoText: '#1E40AF',

  danger: '#DC2626',
  dangerFill: '#FEE2E2',
  dangerText: '#991B1B',

  neutralFill: '#F3F4F6',
  neutralText: '#374151',

  // Destructive alias
  destructive: '#DC2626',
  destructiveForeground: '#FFFFFF',

  // Borders and inputs
  border: '#E8E8E9',
  borderStrong: '#D1D5DB',
  borderAccent: 'rgba(1, 118, 211, 0.22)',
  input: '#E8E8E9',
};

const dark: typeof light = {
  // Legacy aliases
  text: '#E6E8EC',
  tint: '#3B82F6',

  // Core surfaces
  background: '#0F1115',
  backgroundSecondary: '#131720',
  foreground: '#E6E8EC',
  secondaryForeground: '#9AA3B2',

  // Cards / elevated surfaces
  card: '#161A22',
  cardElevated: '#1C212B',
  cardForeground: '#E6E8EC',
  sunken: '#10141B',

  // Brand shell & spine accents
  shell: '#131720',
  shellForeground: '#E6E8EC',
  spine: '#2DD4BF',

  // Primary action color
  primary: '#3B82F6',
  primaryHover: '#60A5FA',
  primarySoft: 'rgba(59, 130, 246, 0.14)',
  primaryForeground: '#0F1115',
  link: '#93C5FD',

  // Secondary / muted surfaces
  secondary: '#10141B',
  muted: '#10141B',
  mutedForeground: '#9AA3B2',

  // Accent highlights
  accent: 'rgba(59, 130, 246, 0.14)',
  accentForeground: '#93C5FD',

  // Status semantic pairs (dark mode)
  success: '#2DD4BF',
  successFill: 'rgba(45, 212, 191, 0.15)',
  successText: '#5EEAD4',

  warning: '#FB923C',
  warningFill: 'rgba(251, 146, 60, 0.15)',
  warningText: '#FDBA74',

  info: '#60A5FA',
  infoFill: 'rgba(96, 165, 250, 0.15)',
  infoText: '#93C5FD',

  danger: '#F87171',
  dangerFill: 'rgba(248, 113, 113, 0.15)',
  dangerText: '#FCA5A5',

  neutralFill: 'rgba(255, 255, 255, 0.08)',
  neutralText: '#9CA3AF',

  // Destructive alias
  destructive: '#F87171',
  destructiveForeground: '#0F1115',

  // Borders and inputs
  border: '#262B35',
  borderStrong: '#343B47',
  borderAccent: 'rgba(59, 130, 246, 0.30)',
  input: '#262B35',
};

export const fonts = {
  sans: 'AtkinsonHyperlegible_400Regular',
  sansBold: 'AtkinsonHyperlegible_700Bold',
  display: 'Fraunces_600SemiBold',
  displayBold: 'Fraunces_700Bold',
  mono: 'IBMPlexMono_400Regular',
  monoMedium: 'IBMPlexMono_500Medium',
} as const;

const colors = {
  light,
  dark,
  radius: 8,
  radiusLg: 12,
  radiusBadge: 4,
};

export default colors;
