/**
 * Runtime domain registry for the projection service.
 * Titles, subdomains, and public solution URLs only.
 * Full view and KPI definitions live with the domain workbenches
 * in the surfaces repository.
 */

export const WORKBENCH_DOMAINS = [
  "founder",
  "sales",
  "account-success",
  "cs",
  "technical-account-success",
  "finance",
  "revops",
  "ops",
  "operations",
  "engineering",
  "product",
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
  cs: {
    domain: "cs",
    title: "Customer Success Workbench",
    subdomain: "cs.spineworkspace.com",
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
  revops: {
    domain: "revops",
    title: "RevOps Workbench",
    subdomain: "revops.spineworkspace.com",
    marketingUrl: "https://www.spineworkspace.com/solutions/revops",
  },
  ops: {
    domain: "ops",
    title: "Ops Workbench",
    subdomain: "ops.spineworkspace.com",
    marketingUrl: "https://www.spineworkspace.com/solutions/operations",
  },
  operations: {
    domain: "operations",
    title: "Operations Workbench",
    subdomain: "operations.spineworkspace.com",
    marketingUrl: "https://www.spineworkspace.com/solutions/operations",
  },
  engineering: {
    domain: "engineering",
    title: "Engineering Workbench",
    subdomain: "engineering.spineworkspace.com",
    marketingUrl: "https://www.spineworkspace.com/solutions/product-engineering",
  },
  product: {
    domain: "product",
    title: "Product Workbench",
    subdomain: "product.spineworkspace.com",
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
