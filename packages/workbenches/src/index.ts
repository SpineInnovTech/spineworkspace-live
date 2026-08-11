/**
 * @integratewise/workbenches
 * Canonical domain workbenches export surface.
 * Map of domain subdomains (*.spineworkspace.com) to Workbench projection keys.
 */

export const WORKBENCH_DOMAINS = [
  "founder",
  "sales",
  "account-success",
  "technical-account-success",
  "finance",
  "ops",
  "engineering",
  "marketing",
  "business-intelligence",
  "campaigns",
  "knowledge-management",
  "support",
  "brandstore",
  "book-of-records",
] as const;

export type WorkbenchDomain = (typeof WORKBENCH_DOMAINS)[number];

export interface DomainWorkbenchSpec {
  domain: WorkbenchDomain;
  title: string;
  subdomain: string;
  marketingUrl: string;
  internal?: boolean;
}

export const DOMAIN_WORKBENCH_MAP: Record<WorkbenchDomain, DomainWorkbenchSpec> = {
  founder: {
    domain: "founder",
    title: "Founder Workbench",
    subdomain: "founder.spineworkspace.com",
    marketingUrl: "https://www.spineworkspace.com/solutions/customer-zero",
  },
  sales: {
    domain: "sales",
    title: "Sales Workbench",
    subdomain: "sales.spineworkspace.com",
    marketingUrl: "https://www.spineworkspace.com/solutions/revops",
  },
  "account-success": {
    domain: "account-success",
    title: "TAM Workbench",
    subdomain: "account-success.spineworkspace.com",
    marketingUrl: "https://www.spineworkspace.com/solutions/customer-success",
  },
  "technical-account-success": {
    domain: "technical-account-success",
    title: "Technical Account Success Workbench",
    subdomain: "technical-account-success.spineworkspace.com",
    marketingUrl: "https://www.spineworkspace.com/solutions/customer-success",
  },
  finance: {
    domain: "finance",
    title: "Finance Workbench",
    subdomain: "finance.spineworkspace.com",
    marketingUrl: "https://www.spineworkspace.com/solutions/revops",
  },
  ops: {
    domain: "ops",
    title: "Ops Workbench",
    subdomain: "ops.spineworkspace.com",
    marketingUrl: "https://www.spineworkspace.com/solutions/operations",
  },
  engineering: {
    domain: "engineering",
    title: "Engineering Workbench",
    subdomain: "engineering.spineworkspace.com",
    marketingUrl: "https://www.spineworkspace.com/solutions/product-engineering",
  },
  marketing: {
    domain: "marketing",
    title: "Marketing Workbench",
    subdomain: "marketing.spineworkspace.com",
    marketingUrl: "https://www.spineworkspace.com/solutions/revops",
  },
  "business-intelligence": {
    domain: "business-intelligence",
    title: "Business Intelligence Workbench",
    subdomain: "business-intelligence.spineworkspace.com",
    marketingUrl: "https://www.spineworkspace.com/solutions/business-ops",
  },
  campaigns: {
    domain: "campaigns",
    title: "Campaigns Workbench",
    subdomain: "campaigns.spineworkspace.com",
    marketingUrl: "https://www.spineworkspace.com/solutions/revops",
  },
  "knowledge-management": {
    domain: "knowledge-management",
    title: "Knowledge Management Workbench",
    subdomain: "knowledge-management.spineworkspace.com",
    marketingUrl: "https://www.spineworkspace.com/solutions/memory-and-knowledge",
  },
  support: {
    domain: "support",
    title: "Support Workbench",
    subdomain: "support.spineworkspace.com",
    marketingUrl: "https://www.spineworkspace.com/solutions/customer-support",
  },
  brandstore: {
    domain: "brandstore",
    title: "BrandStore Workbench",
    subdomain: "brandstore.spineworkspace.com",
    marketingUrl: "",
    internal: true,
  },
  "book-of-records": {
    domain: "book-of-records",
    title: "Org Memory Workbench",
    subdomain: "book-of-records.spineworkspace.com",
    marketingUrl: "",
    internal: true,
  },
};

export const INFRASTRUCTURE_SUBDOMAINS = [
  "auth",
  "connector",
  "platform",
  "mcp",
  "marketplace",
  "admin",
] as const;
