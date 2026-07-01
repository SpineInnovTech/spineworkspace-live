/**
 * Brand Configuration & Logo Management
 * 
 * Manages:
 * - Logo variants (Brand Blue, Forest, Paper, Mono White)
 * - Theme colors derived from brand guidelines
 * - Consistent branding across all workbenches
 */

export type BrandTheme = 'brand-blue' | 'forest' | 'paper' | 'mono-white';
export type ThemeMode = 'light' | 'dark';

export interface BrandConfig {
  name: string;
  logo: string;
  logoWhite: string;
  primaryColor: string;
  secondaryColor?: string;
  theme: {
    light: ThemeColors;
    dark: ThemeColors;
  };
}

export interface ThemeColors {
  background: string;
  foreground: string;
  primary: string;
  secondary?: string;
  muted: string;
  border: string;
  accent: string;
}

/**
 * Brand Configurations
 */
export const brandConfigs: Record<BrandTheme, BrandConfig> = {
  'brand-blue': {
    name: 'Brand Blue',
    logo: '/logos/brand-blue.svg',
    logoWhite: '/logos/mono-white.svg',
    primaryColor: '#4154A3',
    theme: {
      light: {
        background: '#ffffff',
        foreground: '#000000',
        primary: '#4154A3',
        secondary: '#6B7ACC',
        muted: '#808080',
        border: '#e5e5e5',
        accent: '#4154A3',
      },
      dark: {
        background: '#111111',
        foreground: '#ffffff',
        primary: '#6B7ACC',
        secondary: '#4154A3',
        muted: '#666666',
        border: '#333333',
        accent: '#7B8CDD',
      },
    },
  },
  forest: {
    name: 'Forest',
    logo: '/logos/forest.svg',
    logoWhite: '/logos/mono-white.svg',
    primaryColor: '#1E4D2B',
    secondaryColor: '#7BAE7F',
    theme: {
      light: {
        background: '#ffffff',
        foreground: '#000000',
        primary: '#1E4D2B',
        secondary: '#7BAE7F',
        muted: '#808080',
        border: '#e5e5e5',
        accent: '#1E4D2B',
      },
      dark: {
        background: '#111111',
        foreground: '#ffffff',
        primary: '#7BAE7F',
        secondary: '#1E4D2B',
        muted: '#666666',
        border: '#333333',
        accent: '#9FD5A4',
      },
    },
  },
  paper: {
    name: 'Paper',
    logo: '/logos/paper.svg',
    logoWhite: '/logos/mono-white.svg',
    primaryColor: '#5C4033',
    secondaryColor: '#C4956A',
    theme: {
      light: {
        background: '#ffffff',
        foreground: '#000000',
        primary: '#5C4033',
        secondary: '#C4956A',
        muted: '#808080',
        border: '#e5e5e5',
        accent: '#5C4033',
      },
      dark: {
        background: '#111111',
        foreground: '#ffffff',
        primary: '#C4956A',
        secondary: '#5C4033',
        muted: '#666666',
        border: '#333333',
        accent: '#D9B896',
      },
    },
  },
  'mono-white': {
    name: 'Mono White',
    logo: '/logos/mono-white.svg',
    logoWhite: '/logos/mono-white.svg',
    primaryColor: '#ffffff',
    theme: {
      light: {
        background: '#ffffff',
        foreground: '#000000',
        primary: '#000000',
        secondary: '#666666',
        muted: '#808080',
        border: '#e5e5e5',
        accent: '#000000',
      },
      dark: {
        background: '#111111',
        foreground: '#ffffff',
        primary: '#ffffff',
        secondary: '#cccccc',
        muted: '#666666',
        border: '#333333',
        accent: '#ffffff',
      },
    },
  },
};

/**
 * Get brand configuration by theme
 */
export function getBrandConfig(theme: BrandTheme): BrandConfig {
  return brandConfigs[theme];
}

/**
 * Get theme colors
 */
export function getThemeColors(theme: BrandTheme, mode: ThemeMode = 'light'): ThemeColors {
  const config = getBrandConfig(theme);
  return config.theme[mode];
}

/**
 * Generate CSS variables for theme
 */
export function generateCSSVariables(theme: BrandTheme, mode: ThemeMode = 'light'): string {
  const colors = getThemeColors(theme, mode);
  return `
    --background: ${colors.background};
    --foreground: ${colors.foreground};
    --primary: ${colors.primary};
    --secondary: ${colors.secondary || colors.primary};
    --muted: ${colors.muted};
    --border: ${colors.border};
    --accent: ${colors.accent};
  `;
}

/**
 * Apply theme to document
 */
export function applyTheme(theme: BrandTheme, mode: ThemeMode = 'light') {
  const root = document.documentElement;
  const colors = getThemeColors(theme, mode);

  Object.entries(colors).forEach(([key, value]) => {
    root.style.setProperty(`--${key}`, value);
  });

  // Store preference
  localStorage.setItem('brand-theme', theme);
  localStorage.setItem('theme-mode', mode);
}

/**
 * Get stored theme preference or default
 */
export function getStoredTheme(): { theme: BrandTheme; mode: ThemeMode } {
  const storedTheme = localStorage.getItem('brand-theme') as BrandTheme;
  const storedMode = localStorage.getItem('theme-mode') as ThemeMode;

  return {
    theme: storedTheme || 'brand-blue',
    mode: storedMode || 'light',
  };
}

export default {
  brandConfigs,
  getBrandConfig,
  getThemeColors,
  generateCSSVariables,
  applyTheme,
  getStoredTheme,
};
