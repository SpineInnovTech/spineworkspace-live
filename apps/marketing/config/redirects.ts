/**
 * Redirect configuration for marketing site.
 *
 * This file centralizes all redirect rules used across the marketing application.
 * Redirects are applied in middleware and can be static or dynamic.
 */

/**
 * Redirect types.
 */
export type RedirectType = "permanent" | "temporary";

/**
 * Redirect configuration interface.
 */
export interface RedirectConfig {
  /** Source path (supports wildcards) */
  source: string;
  /** Destination URL or path */
  destination: string;
  /** Redirect type (301 or 302) */
  type: RedirectType;
  /** Optional: Only apply for specific hostnames */
  hostnames?: string[];
  /** Optional: Only apply for specific HTTP methods */
  methods?: ("GET" | "POST" | "PUT" | "DELETE" | "HEAD" | "OPTIONS" | "PATCH")[];
  /** Optional: Status code override */
  statusCode?: 301 | 302 | 307 | 308;
}

/**
 * Legacy path redirects.
 * These map old URLs to their new canonical locations.
 */
export const legacyRedirects: RedirectConfig[] = [
  // Old solution paths
  { source: "/account-success", destination: "/solutions/customer-success", type: "permanent" },
  { source: "/business-ops", destination: "/solutions/finance", type: "permanent" },
  {
    source: "/product-engineering",
    destination: "/solutions/product-engineering",
    type: "permanent",
  },
  {
    source: "/memoryandknowledge",
    destination: "/solutions/memory-and-knowledge",
    type: "permanent",
  },
  { source: "/customer-support", destination: "/solutions/customer-support", type: "permanent" },
  { source: "/services", destination: "/solutions/services", type: "permanent" },
  { source: "/manufacturing", destination: "/solutions/manufacturing", type: "permanent" },
  { source: "/retail", destination: "/solutions/retail", type: "permanent" },
  {
    source: "/professional-services",
    destination: "/solutions/professional-services",
    type: "permanent",
  },
  { source: "/founders", destination: "/solutions/founders", type: "permanent" },
  { source: "/revops", destination: "/solutions/revops", type: "permanent" },
  { source: "/operations", destination: "/solutions/operations", type: "permanent" },
  { source: "/finance-leaders", destination: "/solutions/finance-leaders", type: "permanent" },
  { source: "/finance-industry", destination: "/solutions/finance-industry", type: "permanent" },

  // Old product paths
  { source: "/product", destination: "/", type: "permanent" },
  { source: "/features", destination: "/how-it-works", type: "permanent" },
  { source: "/benefits", destination: "/how-it-works", type: "permanent" },
  { source: "/use-cases", destination: "/solutions", type: "permanent" },

  // Old company paths
  { source: "/about", destination: "/company", type: "permanent" },
  { source: "/about-us", destination: "/company", type: "permanent" },
  { source: "/team", destination: "/company", type: "permanent" },
  { source: "/contact-us", destination: "/company/contact", type: "permanent" },

  // Old blog paths
  { source: "/articles", destination: "/blog", type: "permanent" },
  { source: "/news", destination: "/blog", type: "permanent" },
  { source: "/updates", destination: "/changelog", type: "permanent" },
  { source: "/releases", destination: "/changelog", type: "permanent" },

  // Trailing slash redirects
  { source: "/solutions/:path/", destination: "/solutions/:path", type: "permanent" },
  { source: "/blog/:path/", destination: "/blog/:path", type: "permanent" },
  { source: "/:path/", destination: "/:path", type: "permanent" },
];

/**
 * Hostname-based redirects.
 * These redirect specific hostnames to their canonical locations.
 */
export const hostnameRedirects: RedirectConfig[] = [
  // www redirects
  {
    source: "/",
    destination: "/",
    type: "permanent",
    hostnames: ["www.integratewise.ai", "www.spineworkspace.com"],
  },

  // Legacy domain redirects
  {
    source: "/(.*)",
    destination: "https://integratewise.ai/$1",
    type: "permanent",
    hostnames: ["integratewise.com"],
  },
  {
    source: "/(.*)",
    destination: "https://spineworkspace.com/$1",
    type: "permanent",
    hostnames: ["spineworkspace.ai", "spineworkspace.io"],
  },

  // Activation redirects (to dedicated auth app)
  {
    source: "/(.*)",
    destination: "https://activation.spineworkspace.com/$1",
    type: "permanent",
    hostnames: ["activation.integratewise.ai", "auth.integratewise.ai"],
  },

  // App redirects (to web runtime)
  {
    source: "/(.*)",
    destination: "https://app.spineworkspace.com/$1",
    type: "permanent",
    hostnames: ["app.integratewise.ai"],
  },
];

/**
 * Solution hostname redirects.
 * These map solution-specific hostnames to their canonical solution pages.
 */
export const solutionHostnameRedirects: RedirectConfig[] = [
  // Sales
  {
    source: "/",
    destination: "/solutions/sales",
    type: "permanent",
    hostnames: ["sales.integratewise.ai", "sales.spineworkspace.com"],
  },

  // Marketing
  {
    source: "/",
    destination: "/solutions/marketing",
    type: "permanent",
    hostnames: ["marketing.integratewise.ai", "marketing.spineworkspace.com"],
  },

  // Customer Success
  {
    source: "/",
    destination: "/solutions/customer-success",
    type: "permanent",
    hostnames: [
      "cs.integratewise.ai",
      "customer-success.integratewise.ai",
      "cs.spineworkspace.com",
      "customer-success.spineworkspace.com",
    ],
  },

  // Technical Account Success
  {
    source: "/",
    destination: "/solutions/technical-account-success",
    type: "permanent",
    hostnames: [
      "tas.integratewise.ai",
      "technical-account-success.integratewise.ai",
      "technical-account-success.spineworkspace.com",
    ],
  },

  // Finance
  {
    source: "/",
    destination: "/solutions/finance",
    type: "permanent",
    hostnames: ["finance.integratewise.ai", "finance.spineworkspace.com"],
  },

  // RevOps
  {
    source: "/",
    destination: "/solutions/revops",
    type: "permanent",
    hostnames: ["revops.integratewise.ai", "revops.spineworkspace.com"],
  },

  // Founders
  {
    source: "/",
    destination: "/solutions/founders",
    type: "permanent",
    hostnames: ["founders.integratewise.ai", "founder.spineworkspace.com"],
  },

  // Support
  {
    source: "/",
    destination: "/solutions/customer-support",
    type: "permanent",
    hostnames: ["support.integratewise.ai", "support.spineworkspace.com"],
  },

  // Engineering
  {
    source: "/",
    destination: "/solutions/product-engineering",
    type: "permanent",
    hostnames: ["engineering.integratewise.ai", "engineering.spineworkspace.com"],
  },

  // Operations
  {
    source: "/",
    destination: "/solutions/operations",
    type: "permanent",
    hostnames: ["operations.integratewise.ai", "ops.spineworkspace.com"],
  },

  // Finance Leaders
  {
    source: "/",
    destination: "/solutions/finance-leaders",
    type: "permanent",
    hostnames: ["finance-leaders.integratewise.ai", "finance-leaders.spineworkspace.com"],
  },

  // SaaS
  {
    source: "/",
    destination: "/solutions/saas",
    type: "permanent",
    hostnames: ["saas.integratewise.ai", "saas.spineworkspace.com"],
  },

  // Services
  {
    source: "/",
    destination: "/solutions/services",
    type: "permanent",
    hostnames: ["services.integratewise.ai", "services.spineworkspace.com"],
  },

  // Manufacturing
  {
    source: "/",
    destination: "/solutions/manufacturing",
    type: "permanent",
    hostnames: ["manufacturing.integratewise.ai", "manufacturing.spineworkspace.com"],
  },

  // Retail
  {
    source: "/",
    destination: "/solutions/retail",
    type: "permanent",
    hostnames: ["retail.integratewise.ai", "retail.spineworkspace.com"],
  },

  // Professional Services
  {
    source: "/",
    destination: "/solutions/professional-services",
    type: "permanent",
    hostnames: [
      "professional-services.integratewise.ai",
      "professional-services.spineworkspace.com",
    ],
  },

  // Individual
  {
    source: "/",
    destination: "/solutions/individual",
    type: "permanent",
    hostnames: ["individual.integratewise.ai", "personal.spineworkspace.com"],
  },

  // Memory & Knowledge
  {
    source: "/",
    destination: "/solutions/memory-and-knowledge",
    type: "permanent",
    hostnames: ["memoryandknowledge.integratewise.ai", "knowledge-management.spineworkspace.com"],
  },

  // Finance Industry
  {
    source: "/",
    destination: "/solutions/finance-industry",
    type: "permanent",
    hostnames: ["finance-industry.integratewise.ai", "finance-industry.spineworkspace.com"],
  },
];

/**
 * Get all redirects as a single array.
 */
export function getAllRedirects(): RedirectConfig[] {
  return [...legacyRedirects, ...hostnameRedirects, ...solutionHostnameRedirects];
}

/**
 * Get redirects for a specific hostname.
 */
export function getRedirectsForHostname(hostname: string): RedirectConfig[] {
  return getAllRedirects().filter(
    (redirect) => !redirect.hostnames || redirect.hostnames.includes(hostname)
  );
}

/**
 * Get redirect for a specific source path.
 */
export function getRedirectForPath(source: string, hostname?: string): RedirectConfig | undefined {
  const redirects = getAllRedirects();

  // First, try exact match
  for (const redirect of redirects) {
    if (redirect.source === source) {
      if (!redirect.hostnames || !hostname) return redirect;
      if (redirect.hostnames.includes(hostname)) return redirect;
    }
  }

  // Then, try wildcard match
  const wildcardRedirects = redirects.filter((r) => r.source.includes(":"));
  for (const redirect of wildcardRedirects) {
    const pattern = new RegExp("^" + redirect.source.replace(/\:path/g, "[^/]*") + "$");
    if (pattern.test(source)) {
      if (!redirect.hostnames || !hostname) return redirect;
      if (redirect.hostnames.includes(hostname)) return redirect;
    }
  }

  return undefined;
}

/**
 * Check if a path should be redirected.
 */
export function shouldRedirect(source: string, hostname?: string): boolean {
  return getRedirectForPath(source, hostname) !== undefined;
}
