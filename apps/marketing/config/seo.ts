/**
 * SEO configuration for marketing site.
 * 
 * This file centralizes all SEO metadata used across the marketing application.
 */

import type { SiteConfig } from "./sites";

/**
 * Base SEO metadata for all pages.
 */
export interface BaseSeoConfig {
  /** Default title */
  defaultTitle: string;
  /** Title template (e.g., "%s | Spine Workspace") */
  titleTemplate: string;
  /** Default description */
  defaultDescription: string;
  /** Default keywords */
  defaultKeywords: string[];
  /** Default author */
  defaultAuthor: string;
  /** Default OpenGraph config */
  openGraph: {
    type: string;
    locale: string;
    url: string;
    siteName: string;
    title?: string;
    description?: string;
    images?: {
      url: string;
      width?: number;
      height?: number;
      alt?: string;
    }[];
  };
  /** Default Twitter config */
  twitter: {
    card: string;
    site?: string;
    creator?: string;
    title?: string;
    description?: string;
    images?: string[];
  };
  /** Default robots config */
  robots: {
    index: boolean;
    follow: boolean;
    googleBot?: {
      index: boolean;
      follow: boolean;
    };
  };
}

/**
 * Page-specific SEO overrides.
 */
export interface PageSeoConfig {
  title?: string;
  description?: string;
  keywords?: string[];
  author?: string;
  openGraph?: Partial<BaseSeoConfig["openGraph"]>;
  twitter?: Partial<BaseSeoConfig["twitter"]>;
  robots?: Partial<BaseSeoConfig["robots"]>;
  canonical?: string;
  alternates?: {
    canonical?: string;
    languages?: Record<string, string>;
  };
}

/**
 * Site-specific SEO configuration.
 */
export interface SiteSeoConfig {
  base: BaseSeoConfig;
  pages: Record<string, PageSeoConfig>;
}

/**
 * Firm site SEO configuration (integratewise.ai).
 */
export const firmSeoConfig: SiteSeoConfig = {
  base: {
    defaultTitle: "IntegrateWise - The Self-Organizing Workspace",
    titleTemplate: "%s | IntegrateWise",
    defaultDescription:
      "IntegrateWise builds the self-organizing workspace. One workbench for all your work, with all your connected tools feeding into it.",
    defaultKeywords: [
      "workspace",
      "productivity",
      "workbench",
      "integration",
      "self-organizing",
    ],
    defaultAuthor: "IntegrateWise",
    openGraph: {
      type: "website",
      locale: "en_US",
      url: "https://integratewise.ai",
      siteName: "IntegrateWise",
      images: [
        {
          url: "/og/integratewise.png",
          width: 1200,
          height: 630,
          alt: "IntegrateWise - The Self-Organizing Workspace",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      site: "@integratewise",
      creator: "@integratewise",
    },
    robots: {
      index: true,
      follow: true,
    },
  },
  pages: {
    "/": {
      title: "Stop switching tools. Start doing work.",
      description:
        "One workbench where you do all your work, with all your connected tools feeding into it, so you never have to switch between applications again.",
    },
    "/platform": {
      title: "The Platform Behind Your Workspace",
      description:
        "A unified platform that connects all your tools and assembles the work for you.",
    },
    "/security": {
      title: "Enterprise-Grade Security",
      description:
        "Your data is safe, secure, and under your control. Enterprise-grade security for all your work.",
    },
    "/pricing": {
      title: "Simple, Transparent Pricing",
      description:
        "Start free, scale as you grow. Simple pricing with no hidden fees.",
    },
    "/company": {
      title: "About IntegrateWise",
      description:
        "Learn about our mission, team, and approach to building the self-organizing workspace.",
    },
    "/blog": {
      title: "IntegrateWise Blog",
      description:
        "Insights, updates, and perspectives on the future of work and productivity.",
    },
    "/changelog": {
      title: "Product Changelog",
      description:
        "Stay up-to-date with the latest features, improvements, and fixes.",
    },
    "/status": {
      title: "System Status",
      description: "Real-time status of all IntegrateWise services and systems.",
      robots: {
        index: false,
        follow: false,
      },
    },
  },
};

/**
 * Product site SEO configuration (spineworkspace.com).
 */
export const productSeoConfig: SiteSeoConfig = {
  base: {
    defaultTitle: "Spine Workspace - One Workbench for All Your Work",
    titleTemplate: "%s | Spine Workspace",
    defaultDescription:
      "Stop switching tools. Start doing work. One workbench where you do all your work, with all your connected tools feeding into it.",
    defaultKeywords: [
      "workspace",
      "workbench",
      "productivity",
      "tool integration",
      "context",
      "focus",
    ],
    defaultAuthor: "IntegrateWise",
    openGraph: {
      type: "website",
      locale: "en_US",
      url: "https://spineworkspace.com",
      siteName: "Spine Workspace",
      images: [
        {
          url: "/og/spineworkspace.png",
          width: 1200,
          height: 630,
          alt: "Spine Workspace - One Workbench for All Your Work",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      site: "@spineworkspace",
      creator: "@spineworkspace",
    },
    robots: {
      index: true,
      follow: true,
    },
  },
  pages: {
    "/": {
      title: "Stop switching tools. Start doing work.",
      description:
        "Your tools have the data. You still have to juggle them all day. Spine Workspace brings everything together in one workbench so you can focus on the work, not the tool-hopping.",
    },
    "/how-it-works": {
      title: "How It Works",
      description:
        "Connect your tools, open your workbench, and let AI assemble the work for you. It's that simple.",
    },
    "/twin": {
      title: "Digital Twin - Your Organization's Memory",
      description:
        "A living, breathing representation of your organization's knowledge, context, and work.",
    },
    "/governance": {
      title: "Governance - Control and Compliance",
      description:
        "Enterprise-grade governance with fine-grained access control, audit trails, and compliance.",
    },
    "/integrations": {
      title: "Integrations - Connect All Your Tools",
      description:
        "Connect all your existing tools and systems. No migration required.",
    },
    "/marketplace": {
      title: "Marketplace - Extend Your Workspace",
      description:
        "Browse and install plugins, connectors, and integrations from our marketplace.",
    },
    "/solutions": {
      title: "Solutions - Workbenches for Every Role",
      description:
        "Pre-configured workbenches tailored for specific roles, functions, and industries.",
    },
    "/solutions/*": {
      titleTemplate: "%s Solution | Spine Workspace",
      description:
        "A dedicated workbench for [SOLUTION_NAME]. All the context you need, in one place.",
    },
    "/blog": {
      title: "Spine Workspace Blog",
      description:
        "Insights, updates, and perspectives on the future of work and productivity.",
    },
    "/changelog": {
      title: "Product Changelog",
      description:
        "Stay up-to-date with the latest features, improvements, and fixes.",
    },
  },
};

/**
 * Solution site SEO configuration.
 */
export const solutionSeoConfig: SiteSeoConfig = {
  base: {
    defaultTitle: "Solution Workbench",
    titleTemplate: "%s | Spine Workspace",
    defaultDescription:
      "A dedicated workbench for this solution. All the context you need, in one place.",
    defaultKeywords: ["solution", "workbench", "context", "focus"],
    defaultAuthor: "IntegrateWise",
    openGraph: {
      type: "website",
      locale: "en_US",
      url: "https://spineworkspace.com",
      siteName: "Spine Workspace",
      images: [
        {
          url: "/og/solutions.png",
          width: 1200,
          height: 630,
          alt: "Solution Workbench",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      site: "@spineworkspace",
      creator: "@spineworkspace",
    },
    robots: {
      index: true,
      follow: true,
    },
  },
  pages: {},
};

/**
 * Get SEO configuration for a site.
 */
export function getSeoConfig(site: SiteConfig): SiteSeoConfig {
  switch (site.kind) {
    case "firm":
      return firmSeoConfig;
    case "product":
      return productSeoConfig;
    case "solution":
      return solutionSeoConfig;
    default:
      return productSeoConfig;
  }
}

/**
 * Get base SEO config for a site.
 */
export function getBaseSeoConfig(site: SiteConfig): BaseSeoConfig {
  return getSeoConfig(site).base;
}

/**
 * Get page-specific SEO config.
 */
export function getPageSeoConfig(
  site: SiteConfig,
  path: string
): PageSeoConfig | undefined {
  return getSeoConfig(site).pages[path];
}

/**
 * Merge base and page-specific SEO configs.
 */
export function mergeSeoConfigs(
  base: BaseSeoConfig,
  page?: PageSeoConfig
): BaseSeoConfig & PageSeoConfig {
  return {
    ...base,
    ...page,
    openGraph: { ...base.openGraph, ...page?.openGraph },
    twitter: { ...base.twitter, ...page?.twitter },
    robots: { ...base.robots, ...page?.robots },
  };
}
