export type SolutionIcon =
  | "users"
  | "chart"
  | "sparkles"
  | "cloud"
  | "wrench"
  | "package"
  | "shopping-cart"
  | "briefcase"
  | "trending-up"
  | "user-check"
  | "telescope"
  | "settings"
  | "truck"
  | "dollar"
  | "user"
  | "code"
  | "book-open"
  | "headphones";

export type SolutionGroupId = "function" | "industry" | "role";

export interface PublicSolution {
  id: string;
  name: string;
  href: `/solutions/${string}`;
  description: string;
  icon: SolutionIcon;
  group: SolutionGroupId;
  /** Public marketing association only; never an operational host or projection identity. */
  workspaceAssociations?: readonly string[];
}

/**
 * A public, marketing-only hostname that renders a solution landing page.
 *
 * These aliases are intentionally separate from `spineworkspace.com`:
 * operational hosts are resolved by the authenticated Workbench, while these
 * hosts are acquisition pages served by `apps/marketing`.
 */
export interface MarketingLandingHost {
  hostname: `${string}.integratewise.ai`;
  destination: `/solutions/${string}`;
}

/**
 * Public solution taxonomy for apps/marketing.
 *
 * Operational host lifecycle and internal projection identity are separate
 * contracts. Internal-only projections such as Brand Store and Book of Records
 * must not be added to this public catalogue.
 */
export const PUBLIC_SOLUTIONS = [
  {
    id: "sales",
    name: "Sales & Revenue Pipeline",
    href: "/solutions/sales",
    description: "Pipeline context, deal risk matrix, Account 360, and approval-gated outreach.",
    icon: "trending-up",
    group: "function",
    workspaceAssociations: ["sales"],
  },
  {
    id: "customer-success",
    name: "Customer Success & TAMs",
    href: "/solutions/customer-success",
    description: "Account health, renewal context, support signals, and governed follow-through.",
    icon: "user-check",
    group: "function",
    workspaceAssociations: ["account-success", "tam", "cs"],
  },
  {
    id: "technical-account-success",
    name: "Technical Account Success",
    href: "/solutions/technical-account-success",
    description:
      "Cross-system incident timelines, system health, blocker queues, and governed escalation paths.",
    icon: "wrench",
    group: "function",
    workspaceAssociations: ["technical-account-success"],
  },
  {
    id: "marketing",
    name: "Marketing & Campaign Ops",
    href: "/solutions/marketing",
    description:
      "Campaign orchestration, revenue-connected attribution, and governed content publishing.",
    icon: "sparkles",
    group: "function",
    workspaceAssociations: ["marketing", "campaigns"],
  },
  {
    id: "finance",
    name: "Finance & Business Ops",
    href: "/solutions/finance",
    description: "Revenue, risk, collections, and operating context in one traceable view.",
    icon: "chart",
    group: "function",
    workspaceAssociations: ["business-intelligence", "finance"],
  },
  {
    id: "product-engineering",
    name: "Product & Engineering",
    href: "/solutions/product-engineering",
    description:
      "Roadmap, delivery, customer evidence, and engineering risk without status hunting.",
    icon: "code",
    group: "function",
    workspaceAssociations: ["engineering"],
  },
  {
    id: "memory-and-knowledge",
    name: "Memory & Knowledge",
    href: "/solutions/memoryandknowledge",
    description:
      "Grounded organizational context with provenance, freshness, and governed promotion.",
    icon: "book-open",
    group: "function",
    workspaceAssociations: ["knowledge-management"],
  },
  {
    id: "customer-support",
    name: "Customer Support",
    href: "/solutions/customer-support",
    description:
      "Cases, customer context, known issues, and approved resolution workflows together.",
    icon: "headphones",
    group: "function",
    workspaceAssociations: ["support"],
  },
  {
    id: "individual",
    name: "Individual Professionals",
    href: "/solutions/individual",
    description: "A focused view of priorities, meetings, commitments, and relevant context.",
    icon: "user",
    group: "function",
  },
  {
    id: "saas",
    name: "SaaS",
    href: "/solutions/saas",
    description: "Renewals, expansion, adoption, and customer risk connected across systems.",
    icon: "cloud",
    group: "industry",
    workspaceAssociations: ["product"],
  },
  {
    id: "services",
    name: "Services & Agencies",
    href: "/solutions/services",
    description: "Projects, utilization, delivery, and billing connected in one operating picture.",
    icon: "wrench",
    group: "industry",
  },
  {
    id: "manufacturing",
    name: "Manufacturing & Trade",
    href: "/solutions/manufacturing",
    description: "Orders, shipments, exceptions, and customer commitments connected end to end.",
    icon: "package",
    group: "industry",
  },
  {
    id: "retail",
    name: "Retail & Ecommerce",
    href: "/solutions/retail",
    description: "Inventory, orders, returns, and support signals in one governed workspace.",
    icon: "shopping-cart",
    group: "industry",
  },
  {
    id: "professional-services",
    name: "Professional Services",
    href: "/solutions/professional-services",
    description: "Engagements, scope, relationships, time, and billing with shared context.",
    icon: "briefcase",
    group: "industry",
  },
  {
    id: "finance-industry",
    name: "Finance",
    href: "/solutions/finance",
    description: "Revenue, risk, collections, and cash with traceable source context.",
    icon: "trending-up",
    group: "industry",
  },
  {
    id: "founders",
    name: "Founders & CXOs",
    href: "/solutions/founders",
    description: "A grounded operating brief for priorities, risk, decisions, and outcomes.",
    icon: "telescope",
    group: "role",
    workspaceAssociations: ["founder"],
  },
  {
    id: "revops",
    name: "Revenue Operations",
    href: "/solutions/revops",
    description: "Pipeline, forecast, handoffs, and data quality with source-level traceability.",
    icon: "settings",
    group: "role",
    workspaceAssociations: ["revops"],
  },
  {
    id: "operations",
    name: "Operations & Delivery",
    href: "/solutions/operations",
    description: "Capacity, delivery, exceptions, and service risk before they become escalations.",
    icon: "truck",
    group: "role",
    workspaceAssociations: ["operations", "ops"],
  },
  {
    id: "finance-leaders",
    name: "Finance Leaders",
    href: "/solutions/finance-leaders",
    description: "Cash, revenue exposure, collections, and audit context ready for decisions.",
    icon: "dollar",
    group: "role",
  },
] as const satisfies readonly PublicSolution[];

export const SOLUTION_GROUPS = [
  { id: "function", label: "By Function" },
  { id: "industry", label: "By Industry" },
  { id: "role", label: "By Role" },
] as const satisfies readonly { id: SolutionGroupId; label: string }[];

export const LEGACY_MARKETING_REDIRECTS = {
  "/account-success": "/solutions/customer-success",
  "/business-ops": "/solutions/finance",
} as const;

/**
 * Public landing aliases. Each host renders its named solution at `/` while
 * preserving the canonical apex solution URL for search and sharing.
 *
 * Do not add operational projection identities here. In particular,
 * `brandstore`, `book-of-records`, and `orgmemory` remain internal-only.
 */
export const MARKETING_LANDING_HOSTS = [
  { hostname: "sales.integratewise.ai", destination: "/solutions/sales" },
  { hostname: "marketing.integratewise.ai", destination: "/solutions/marketing" },
  { hostname: "cs.integratewise.ai", destination: "/solutions/customer-success" },
  { hostname: "customer-success.integratewise.ai", destination: "/solutions/customer-success" },
  {
    hostname: "technical-account-success.integratewise.ai",
    destination: "/solutions/technical-account-success",
  },
  { hostname: "finance.integratewise.ai", destination: "/solutions/finance" },
  {
    hostname: "product-engineering.integratewise.ai",
    destination: "/solutions/product-engineering",
  },
  { hostname: "memoryandknowledge.integratewise.ai", destination: "/solutions/memoryandknowledge" },
  { hostname: "customer-support.integratewise.ai", destination: "/solutions/customer-support" },
  { hostname: "individual.integratewise.ai", destination: "/solutions/individual" },
  { hostname: "saas.integratewise.ai", destination: "/solutions/saas" },
  { hostname: "services.integratewise.ai", destination: "/solutions/services" },
  { hostname: "manufacturing.integratewise.ai", destination: "/solutions/manufacturing" },
  { hostname: "retail.integratewise.ai", destination: "/solutions/retail" },
  {
    hostname: "professional-services.integratewise.ai",
    destination: "/solutions/professional-services",
  },
  { hostname: "founders.integratewise.ai", destination: "/solutions/founders" },
  { hostname: "revops.integratewise.ai", destination: "/solutions/revops" },
  { hostname: "operations.integratewise.ai", destination: "/solutions/operations" },
  { hostname: "finance-leaders.integratewise.ai", destination: "/solutions/finance-leaders" },
] as const satisfies readonly MarketingLandingHost[];

export const PUBLIC_SITEMAP_EXCLUSIONS = new Set<string>(Object.keys(LEGACY_MARKETING_REDIRECTS));

export function getSolutionsByGroup(group: SolutionGroupId): PublicSolution[] {
  return PUBLIC_SOLUTIONS.filter((solution) => solution.group === group);
}
