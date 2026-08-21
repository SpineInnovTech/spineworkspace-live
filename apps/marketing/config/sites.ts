/**
 * Central site configuration for hostname-based routing.
 * 
 * This file defines all public marketing domains and their mappings.
 * Each hostname is mapped to a site type (firm, product, or solution).
 */

export type SiteKind = "firm" | "product" | "solution";

export interface SiteConfig {
  host: string;
  kind: SiteKind;
  solution?: string;
}

export const sites = {
  // Firm site - IntegrateWise corporate marketing
  firm: {
    host: "integratewise.ai",
    kind: "firm",
  },

  // Product site - Spine Workspace product marketing
  product: {
    host: "spineworkspace.com",
    kind: "product",
  },

  // Solution sites - Domain-specific workbench landing pages
  sales: {
    host: "sales.spineworkspace.com",
    kind: "solution",
    solution: "sales",
  },

  marketing: {
    host: "marketing.spineworkspace.com",
    kind: "solution",
    solution: "marketing",
  },

  customerSuccess: {
    host: "cs.spineworkspace.com",
    kind: "solution",
    solution: "customer-success",
  },

  technicalAccountSuccess: {
    host: "technical-account-success.spineworkspace.com",
    kind: "solution",
    solution: "technical-account-success",
  },

  finance: {
    host: "finance.spineworkspace.com",
    kind: "solution",
    solution: "finance",
  },

  revops: {
    host: "revops.spineworkspace.com",
    kind: "solution",
    solution: "revops",
  },

  // Additional solution hosts for completeness
  customerSupport: {
    host: "support.spineworkspace.com",
    kind: "solution",
    solution: "customer-support",
  },

  engineering: {
    host: "engineering.spineworkspace.com",
    kind: "solution",
    solution: "product-engineering",
  },

  operations: {
    host: "ops.spineworkspace.com",
    kind: "solution",
    solution: "operations",
  },

  financeLeaders: {
    host: "finance-leaders.spineworkspace.com",
    kind: "solution",
    solution: "finance-leaders",
  },

  founders: {
    host: "founder.spineworkspace.com",
    kind: "solution",
    solution: "founders",
  },

  services: {
    host: "services.spineworkspace.com",
    kind: "solution",
    solution: "services",
  },

  manufacturing: {
    host: "manufacturing.spineworkspace.com",
    kind: "solution",
    solution: "manufacturing",
  },

  retail: {
    host: "retail.spineworkspace.com",
    kind: "solution",
    solution: "retail",
  },

  saas: {
    host: "saas.spineworkspace.com",
    kind: "solution",
    solution: "saas",
  },

  professionalServices: {
    host: "professional-services.spineworkspace.com",
    kind: "solution",
    solution: "professional-services",
  },

  individual: {
    host: "personal.spineworkspace.com",
    kind: "solution",
    solution: "individual",
  },

  memoryAndKnowledge: {
    host: "knowledge-management.spineworkspace.com",
    kind: "solution",
    solution: "memory-and-knowledge",
  },

  financeIndustry: {
    host: "finance-industry.spineworkspace.com",
    kind: "solution",
    solution: "finance-industry",
  },
} as const;

/**
 * Get site configuration by hostname.
 * Returns undefined if hostname is not configured.
 */
export function getSiteConfig(hostname: string): SiteConfig | undefined {
  const normalizedHost = hostname.toLowerCase().replace(/^www\./, "");
  
  for (const [key, config] of Object.entries(sites)) {
    if (config.host.toLowerCase() === normalizedHost) {
      return config;
    }
  }
  
  return undefined;
}

/**
 * Get all site configurations as an array.
 */
export function getAllSites(): SiteConfig[] {
  return Object.values(sites);
}

/**
 * Get solution-specific sites.
 */
export function getSolutionSites(): SiteConfig[] {
  return Object.values(sites).filter((site) => site.kind === "solution");
}

/**
 * Get firm and product sites (non-solution).
 */
export function getPrimarySites(): SiteConfig[] {
  return Object.values(sites).filter(
    (site) => site.kind === "firm" || site.kind === "product"
  );
}

/**
 * Check if a hostname is a known marketing site.
 */
export function isMarketingSite(hostname: string): boolean {
  return getSiteConfig(hostname) !== undefined;
}
