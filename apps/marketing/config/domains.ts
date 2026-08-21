/**
 * Domain configuration for public marketing surfaces.
 * 
 * This file defines domain-level settings including:
 * - Protocol preferences
 * - Default locales
 * - SEO defaults
 * - Redirect rules
 */

import type { SiteConfig } from "./sites";

/**
 * Domain-level configuration that applies to all sites.
 */
export interface DomainConfig {
  /** Default protocol (https recommended) */
  protocol: "http" | "https";
  /** Default locale */
  defaultLocale: string;
  /** Supported locales */
  locales: string[];
  /** Whether to force HTTPS */
  forceHttps: boolean;
  /** Default SEO title suffix */
  titleSuffix: string;
  /** Default description */
  defaultDescription: string;
  /** OpenGraph image defaults */
  ogImage: {
    width: number;
    height: number;
    alt: string;
  };
  /** Twitter card type */
  twitterCard: "summary" | "summary_large_image";
}

/**
 * Per-site domain overrides.
 */
export interface SiteDomainConfig extends DomainConfig {
  /** Site-specific canonical URL */
  canonicalUrl: string;
  /** Site-specific favicon path */
  faviconPath: string;
  /** Site-specific brand assets path */
  brandAssetsPath: string;
}

/**
 * Global domain configuration.
 */
export const globalDomainConfig: DomainConfig = {
  protocol: "https",
  defaultLocale: "en",
  locales: ["en"],
  forceHttps: true,
  titleSuffix: "| Spine Workspace - One Workbench for All Your Work",
  defaultDescription:
    "Stop switching tools. Start doing work. One workbench where you do all your work, with all your connected tools feeding into it.",
  ogImage: {
    width: 1200,
    height: 630,
    alt: "Spine Workspace - One Workbench for All Your Work",
  },
  twitterCard: "summary_large_image",
};

/**
 * Per-site domain configurations.
 * Key matches the site key from config/sites.ts
 */
export const siteDomainConfigs: Record<string, Partial<SiteDomainConfig>> = {
  firm: {
    canonicalUrl: "https://integratewise.ai",
    faviconPath: "/brand/integratewise/favicon.ico",
    brandAssetsPath: "/brand/integratewise",
    titleSuffix: "| IntegrateWise",
    defaultDescription:
      "IntegrateWise builds the self-organizing workspace. One workbench for all your work.",
  },
  product: {
    canonicalUrl: "https://spineworkspace.com",
    faviconPath: "/brand/spineworkspace/favicon.ico",
    brandAssetsPath: "/brand/spineworkspace",
    titleSuffix: "| Spine Workspace",
    defaultDescription:
      "Spine Workspace brings all your tools together in one workbench. Stop switching, start doing.",
  },
};

/**
 * Get domain configuration for a specific site.
 */
export function getDomainConfig(site: SiteConfig): DomainConfig {
  const siteConfig = siteDomainConfigs[site.host] || {};
  return {
    ...globalDomainConfig,
    ...siteConfig,
    canonicalUrl: siteConfig.canonicalUrl || `${globalDomainConfig.protocol}://${site.host}`,
  };
}

/**
 * Get canonical URL for a site and path.
 */
export function getCanonicalUrl(site: SiteConfig, path: string = "/"): string {
  const domainConfig = getDomainConfig(site);
  const baseUrl = domainConfig.canonicalUrl;
  return new URL(path, baseUrl).toString();
}

/**
 * Known subdomains that should redirect to their primary domains.
 */
export const knownRedirects: Record<string, string> = {
  "www.integratewise.ai": "https://integratewise.ai",
  "www.spineworkspace.com": "https://spineworkspace.com",
};

/**
 * Check if a hostname should be redirected.
 */
export function getRedirectUrl(hostname: string): string | undefined {
  const normalizedHost = hostname.toLowerCase();
  return knownRedirects[normalizedHost];
}
