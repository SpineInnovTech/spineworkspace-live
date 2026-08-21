/**
 * Hostname utilities for marketing site.
 * 
 * This file provides utilities for working with hostnames and determining
 * the current site context based on the request hostname.
 */

import { getSiteConfig, type SiteConfig } from "../config/sites";

/**
 * Normalize a hostname by removing protocol, port, and www prefix.
 */
export function normalizeHostname(hostname: string): string {
  // Remove protocol if present
  let normalized = hostname.replace(/^https?:\/\//, "");
  
  // Remove port if present
  normalized = normalized.replace(/:\d+$/, "");
  
  // Remove www prefix if present
  normalized = normalized.replace(/^www\./, "");
  
  // Convert to lowercase
  normalized = normalized.toLowerCase();
  
  return normalized;
}

/**
 * Extract the subdomain from a hostname.
 * Returns empty string for bare domains.
 */
export function getSubdomain(hostname: string): string {
  const normalized = normalizeHostname(hostname);
  const parts = normalized.split(".");
  
  // For domains like "localhost" or single-part domains
  if (parts.length <= 1) return "";
  
  // For domains like "example.com" or "example.co.uk"
  if (parts.length === 2) return "";
  
  // For domains like "sub.example.com"
  return parts[0];
}

/**
 * Extract the root domain from a hostname.
 * For "sales.spineworkspace.com" returns "spineworkspace.com"
 */
export function getRootDomain(hostname: string): string {
  const normalized = normalizeHostname(hostname);
  const parts = normalized.split(".");
  
  // Handle localhost and similar
  if (parts.length <= 1) return normalized;
  
  // For domains with 2 parts (example.com)
  if (parts.length === 2) return normalized;
  
  // For domains with 3+ parts, return last 2 parts
  return parts.slice(-2).join(".");
}

/**
 * Get the site configuration for the current hostname.
 * Returns undefined if hostname is not a configured marketing site.
 */
export function resolveSiteConfig(hostname: string): SiteConfig | undefined {
  const normalized = normalizeHostname(hostname);
  return getSiteConfig(normalized);
}

/**
 * Get the site kind (firm, product, or solution) for the current hostname.
 * Returns undefined if hostname is not a configured marketing site.
 */
export function resolveSiteKind(hostname: string): "firm" | "product" | "solution" | undefined {
  const siteConfig = resolveSiteConfig(hostname);
  return siteConfig?.kind;
}

/**
 * Get the solution ID for solution-specific hostnames.
 * Returns undefined if hostname is not a solution site.
 */
export function resolveSolutionId(hostname: string): string | undefined {
  const siteConfig = resolveSiteConfig(hostname);
  return siteConfig?.kind === "solution" ? siteConfig.solution : undefined;
}

/**
 * Check if the current hostname is a marketing site.
 */
export function isMarketingHostname(hostname: string): boolean {
  return resolveSiteConfig(hostname) !== undefined;
}

/**
 * Check if the current hostname is a solution-specific site.
 */
export function isSolutionHostname(hostname: string): boolean {
  return resolveSiteKind(hostname) === "solution";
}

/**
 * Check if the current hostname is the firm site (integratewise.ai).
 */
export function isFirmHostname(hostname: string): boolean {
  return resolveSiteKind(hostname) === "firm";
}

/**
 * Check if the current hostname is the product site (spineworkspace.com).
 */
export function isProductHostname(hostname: string): boolean {
  return resolveSiteKind(hostname) === "product";
}

/**
 * Get the canonical hostname for a site.
 * This strips www prefix and normalizes the hostname.
 */
export function getCanonicalHostname(hostname: string): string {
  const normalized = normalizeHostname(hostname);
  
  // If it's a known site, return its configured hostname
  const siteConfig = getSiteConfig(normalized);
  if (siteConfig) {
    return siteConfig.host;
  }
  
  return normalized;
}

/**
 * Parse a URL and extract hostname-related information.
 */
export interface HostnameInfo {
  hostname: string;
  normalizedHostname: string;
  subdomain: string;
  rootDomain: string;
  siteConfig?: SiteConfig;
  siteKind?: "firm" | "product" | "solution";
  solutionId?: string;
  isMarketingSite: boolean;
}

/**
 * Parse a URL or hostname and return comprehensive hostname information.
 */
export function parseHostname(hostnameOrUrl: string): HostnameInfo {
  // Extract hostname from URL if needed
  let hostname = hostnameOrUrl;
  if (hostnameOrUrl.includes("://")) {
    try {
      const url = new URL(hostnameOrUrl);
      hostname = url.hostname;
    } catch {
      // Invalid URL, treat as hostname
    }
  }

  const normalizedHostname = normalizeHostname(hostname);
  const subdomain = getSubdomain(hostname);
  const rootDomain = getRootDomain(hostname);
  const siteConfig = resolveSiteConfig(hostname);
  const siteKind = siteConfig?.kind;
  const solutionId = siteConfig?.kind === "solution" ? siteConfig.solution : undefined;

  return {
    hostname,
    normalizedHostname,
    subdomain,
    rootDomain,
    siteConfig,
    siteKind,
    solutionId,
    isMarketingSite: siteConfig !== undefined,
  };
}

/**
 * Get the base URL for a site.
 */
export function getSiteBaseUrl(hostname: string): string {
  const canonicalHost = getCanonicalHostname(hostname);
  return `https://${canonicalHost}`;
}

/**
 * Get the full URL for a path on a site.
 */
export function getSiteUrl(hostname: string, path: string = "/"): string {
  const baseUrl = getSiteBaseUrl(hostname);
  return new URL(path, baseUrl).toString();
}
