/**
 * Navigation configuration for all marketing sites.
 * 
 * This file defines the navigation structure for different site types.
 * Navigation is context-aware based on the current site.
 */

import type { SiteKind } from "./sites";

/**
 * Navigation link definition.
 */
export interface NavLink {
  label: string;
  href: string;
  /** Whether this link opens in a new tab */
  external?: boolean;
  /** Whether this link should be highlighted as active */
  activePattern?: string;
  /** Icon name for mobile/expanded navigation */
  icon?: string;
  /** Badge text (e.g., "New", "Beta") */
  badge?: string;
}

/**
 * Navigation dropdown definition.
 */
export interface NavDropdown {
  label: string;
  links: NavLink[];
  icon?: string;
}

/**
 * Navigation button definition (CTA buttons).
 */
export interface NavButton {
  label: string;
  href: string;
  variant: "primary" | "secondary" | "outline";
  external?: boolean;
  icon?: string;
}

/**
 * Complete navigation configuration for a site type.
 */
export interface NavigationConfig {
  /** Logo configuration */
  logo: {
    src: string;
    alt: string;
    href: string;
    width?: number;
    height?: number;
  };
  /** Main navigation links (left side) */
  mainLinks: NavLink[];
  /** Dropdown menus */
  dropdowns: NavDropdown[];
  /** Right-side navigation links */
  rightLinks: NavLink[];
  /** CTA buttons */
  buttons: NavButton[];
  /** Mobile menu configuration */
  mobile: {
    /** Links to show in mobile menu */
    links: NavLink[];
    /** Buttons to show in mobile menu */
    buttons: NavButton[];
  };
}

/**
 * Firm site navigation (integratewise.ai).
 */
export const firmNavigation: NavigationConfig = {
  logo: {
    src: "/brand/integratewise/logo.svg",
    alt: "IntegrateWise",
    href: "/",
    width: 150,
    height: 32,
  },
  mainLinks: [
    { label: "Platform", href: "/platform", activePattern: "/platform" },
    { label: "Security", href: "/security", activePattern: "/security" },
    { label: "Pricing", href: "/pricing", activePattern: "/pricing" },
  ],
  dropdowns: [
    {
      label: "Resources",
      links: [
        { label: "Blog", href: "/blog" },
        { label: "Changelog", href: "/changelog" },
        { label: "Documentation", href: "/docs", external: true },
        { label: "Status", href: "/status" },
      ],
    },
    {
      label: "Company",
      links: [
        { label: "About", href: "/company" },
        { label: "Careers", href: "/company/careers" },
        { label: "Contact", href: "/company/contact" },
      ],
    },
  ],
  rightLinks: [],
  buttons: [
    {
      label: "Sign In",
      href: "https://activation.spineworkspace.com",
      variant: "outline",
      external: true,
    },
    {
      label: "Start Free",
      href: "https://activation.spineworkspace.com",
      variant: "primary",
      external: true,
    },
  ],
  mobile: {
    links: [
      { label: "Platform", href: "/platform" },
      { label: "Security", href: "/security" },
      { label: "Pricing", href: "/pricing" },
      { label: "Blog", href: "/blog" },
      { label: "Changelog", href: "/changelog" },
      { label: "About", href: "/company" },
      { label: "Status", href: "/status" },
    ],
    buttons: [
      {
        label: "Sign In",
        href: "https://activation.spineworkspace.com",
        variant: "outline",
        external: true,
      },
      {
        label: "Start Free",
        href: "https://activation.spineworkspace.com",
        variant: "primary",
        external: true,
      },
    ],
  },
};

/**
 * Product site navigation (spineworkspace.com).
 */
export const productNavigation: NavigationConfig = {
  logo: {
    src: "/brand/spineworkspace/logo.svg",
    alt: "Spine Workspace",
    href: "/",
    width: 150,
    height: 32,
  },
  mainLinks: [
    { label: "How It Works", href: "/how-it-works", activePattern: "/how-it-works" },
    { label: "Twin", href: "/twin", activePattern: "/twin" },
    { label: "Governance", href: "/governance", activePattern: "/governance" },
    { label: "Integrations", href: "/integrations", activePattern: "/integrations" },
    { label: "Marketplace", href: "/marketplace", activePattern: "/marketplace" },
  ],
  dropdowns: [
    {
      label: "Solutions",
      links: [
        { label: "Sales", href: "/solutions/sales" },
        { label: "Marketing", href: "/solutions/marketing" },
        { label: "Customer Success", href: "/solutions/customer-success" },
        { label: "Revenue Operations", href: "/solutions/revops" },
        { label: "Finance", href: "/solutions/finance" },
        { label: "All Solutions", href: "/solutions" },
      ],
    },
    {
      label: "Resources",
      links: [
        { label: "Blog", href: "/blog" },
        { label: "Changelog", href: "/changelog" },
        { label: "Documentation", href: "/docs", external: true },
      ],
    },
  ],
  rightLinks: [],
  buttons: [
    {
      label: "Sign In",
      href: "https://activation.spineworkspace.com",
      variant: "outline",
      external: true,
    },
    {
      label: "Start Free",
      href: "https://activation.spineworkspace.com",
      variant: "primary",
      external: true,
    },
  ],
  mobile: {
    links: [
      { label: "How It Works", href: "/how-it-works" },
      { label: "Twin", href: "/twin" },
      { label: "Governance", href: "/governance" },
      { label: "Integrations", href: "/integrations" },
      { label: "Marketplace", href: "/marketplace" },
      { label: "Solutions", href: "/solutions" },
      { label: "Blog", href: "/blog" },
      { label: "Changelog", href: "/changelog" },
    ],
    buttons: [
      {
        label: "Sign In",
        href: "https://activation.spineworkspace.com",
        variant: "outline",
        external: true,
      },
      {
        label: "Start Free",
        href: "https://activation.spineworkspace.com",
        variant: "primary",
        external: true,
      },
    ],
  },
};

/**
 * Solution site navigation (e.g., sales.spineworkspace.com).
 * Solution sites have a simplified navigation focused on the specific solution.
 */
export const solutionNavigation: NavigationConfig = {
  logo: {
    src: "/brand/spineworkspace/logo.svg",
    alt: "Spine Workspace",
    href: "/",
    width: 150,
    height: 32,
  },
  mainLinks: [
    { label: "How It Works", href: "/how-it-works" },
    { label: "All Solutions", href: "/solutions" },
  ],
  dropdowns: [
    {
      label: "Resources",
      links: [
        { label: "Blog", href: "/blog" },
        { label: "Changelog", href: "/changelog" },
        { label: "Documentation", href: "/docs", external: true },
      ],
    },
  ],
  rightLinks: [],
  buttons: [
    {
      label: "Open Workbench",
      href: "#workbench",
      variant: "primary",
    },
    {
      label: "Start Free",
      href: "https://activation.spineworkspace.com",
      variant: "outline",
      external: true,
    },
  ],
  mobile: {
    links: [
      { label: "How It Works", href: "/how-it-works" },
      { label: "All Solutions", href: "/solutions" },
      { label: "Blog", href: "/blog" },
      { label: "Changelog", href: "/changelog" },
    ],
    buttons: [
      {
        label: "Open Workbench",
        href: "#workbench",
        variant: "primary",
      },
      {
        label: "Start Free",
        href: "https://activation.spineworkspace.com",
        variant: "outline",
        external: true,
      },
    ],
  },
};

/**
 * Get navigation configuration for a site kind.
 */
export function getNavigationConfig(kind: SiteKind): NavigationConfig {
  switch (kind) {
    case "firm":
      return firmNavigation;
    case "product":
      return productNavigation;
    case "solution":
      return solutionNavigation;
    default:
      return productNavigation;
  }
}

/**
 * Get navigation configuration with solution-specific overrides.
 * For solution sites, this injects the specific solution into the navigation.
 */
export function getSolutionNavigationConfig(solutionId: string): NavigationConfig {
  const baseConfig = getNavigationConfig("solution");
  
  return {
    ...baseConfig,
    mainLinks: [
      { label: "How It Works", href: "/how-it-works" },
      { label: "All Solutions", href: "/solutions" },
      { label: "This Solution", href: `/solutions/${solutionId}` },
    ],
    buttons: [
      {
        label: "Open Workbench",
        href: `#workbench`,
        variant: "primary",
      },
      {
        label: "Start Free",
        href: "https://activation.spineworkspace.com",
        variant: "outline",
        external: true,
      },
    ],
  };
}
