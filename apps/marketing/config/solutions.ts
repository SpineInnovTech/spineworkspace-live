/**
 * Solutions configuration for marketing site.
 * 
 * This file centralizes all solution metadata used across the marketing application.
 * It serves as a single source of truth for solution definitions.
 */

import type { SiteConfig } from "./sites";

/**
 * Solution category types.
 */
export type SolutionCategory = "function" | "industry" | "role";

/**
 * Solution configuration interface.
 */
export interface SolutionConfig {
  /** Unique solution identifier */
  id: string;
  /** Display name */
  name: string;
  /** Short description for cards and listings */
  description: string;
  /** Long description for detail pages */
  longDescription?: string;
  /** Category grouping */
  category: SolutionCategory;
  /** Icon identifier for UI display */
  icon: string;
  /** Color accent for branding */
  color?: string;
  /** Priority/order for sorting */
  priority: number;
  /** Whether this solution is featured */
  featured?: boolean;
  /** Tags for filtering */
  tags: string[];
  /** Related solutions */
  relatedSolutionIds?: string[];
  /** The domain-specific workbench URL for direct login */
  workbenchUrl: string;
  /** The hostname that serves as the dedicated landing page */
  hostname?: string;
  /** SEO-specific metadata */
  seo?: {
    title?: string;
    description?: string;
    keywords?: string[];
  };
  /** Hero section configuration for solution landing page */
  hero?: {
    headline: string;
    subheadline: string;
    image?: string;
  };
  /** Problem statements for this solution */
  problems?: {
    headline: string;
    items: {
      icon: string;
      title: string;
      description: string;
    }[];
  };
  /** Capabilities for this solution */
  capabilities?: {
    headline: string;
    items: {
      icon: string;
      title: string;
      description: string;
    }[];
  };
  /** Outcomes for this solution */
  outcomes?: {
    headline: string;
    items: {
      icon: string;
      title: string;
      description: string;
    }[];
  };
}

/**
 * All available solution configurations.
 */
export const solutions: Record<string, SolutionConfig> = {
  "customer-success": {
    id: "customer-success",
    name: "Customer Success & TAMs",
    description: "Account health, renewal context, support signals, and governed follow-through.",
    longDescription:
      "Give your Customer Success team a single workbench where they can see account health scores, upcoming renewals, support tickets, and all customer interactions in one place. No more switching between CRM, support, and billing systems.",
    category: "function",
    icon: "user-check",
    color: "#7a9e8b",
    priority: 1,
    featured: true,
    tags: ["customer", "success", "renewals", "health", "tam"],
    workbenchUrl: "https://cs.spineworkspace.com",
    hostname: "cs.spineworkspace.com",
    seo: {
      title: "Customer Success Workbench | Spine Workspace",
      description:
        "One workbench for Customer Success teams. See account health, renewals, support signals, and all customer context in one place.",
      keywords: ["customer success", "account management", "renewals", "workbench"],
    },
    hero: {
      headline: "One workbench for Customer Success.",
      subheadline:
        "Account health, renewal context, support signals, and governed follow-through. All in one place.",
    },
    problems: {
      headline: "The Customer Success Challenge",
      items: [
        {
          icon: "search",
          title: "Fragmented Account View",
          description: "Customer data is scattered across CRM, support, billing, and usage systems.",
        },
        {
          icon: "clock",
          title: "Time-Consuming Context Hunting",
          description: "TAMs spend hours each day gathering information from multiple tools.",
        },
        {
          icon: "alert",
          title: "Missed Renewal Signals",
          description: "Critical renewal indicators get lost in the noise of daily operations.",
        },
      ],
    },
    capabilities: {
      headline: "What You Can Do",
      items: [
        {
          icon: "chart",
          title: "See Account Health",
          description: "Aggregated health scores based on usage, support, and engagement metrics.",
        },
        {
          icon: "bell",
          title: "Get Renewal Alerts",
          description: "Automated notifications for upcoming renewals and at-risk accounts.",
        },
        {
          icon: "users",
          title: "Manage TAM Workload",
          description: "Distribute accounts and track TAM capacity and performance.",
        },
      ],
    },
    outcomes: {
      headline: "The Results",
      items: [
        {
          icon: "trending-up",
          title: "Higher Renewal Rates",
          description: "Proactive management leads to better retention and expansion.",
        },
        {
          icon: "clock",
          title: "Time Savings",
          description: "Reduce context-switching time by 70% or more.",
        },
        {
          icon: "heart",
          title: "Happier Customers",
          description: "Faster response times and more proactive engagement.",
        },
      ],
    },
  },

  "finance": {
    id: "finance",
    name: "Finance & Business Ops",
    description: "Revenue, risk, collections, and operating context in one traceable view.",
    longDescription:
      "Finance teams need a comprehensive view of revenue, risk, collections, and operating metrics. Spine Workspace brings all financial data together in one traceable, auditable workbench.",
    category: "function",
    icon: "chart",
    color: "#8ec7e8",
    priority: 2,
    featured: true,
    tags: ["finance", "revenue", "risk", "collections", "operations"],
    workbenchUrl: "https://finance.spineworkspace.com",
    hostname: "finance.spineworkspace.com",
    seo: {
      title: "Finance Workbench | Spine Workspace",
      description:
        "One workbench for Finance teams. Revenue, risk, collections, and operating context in one traceable view.",
      keywords: ["finance", "revenue", "risk management", "collections", "workbench"],
    },
    hero: {
      headline: "One workbench for Finance.",
      subheadline: "Revenue, risk, collections, and operating context in one traceable view.",
    },
  },

  "product-engineering": {
    id: "product-engineering",
    name: "Product & Engineering",
    description: "Roadmap, delivery, customer evidence, and engineering risk without status hunting.",
    longDescription:
      "Product and Engineering teams need visibility into roadmaps, delivery status, customer feedback, and technical risk. Spine Workspace provides a unified view without the need to hunt for status across multiple systems.",
    category: "function",
    icon: "code",
    color: "#d4a574",
    priority: 3,
    featured: true,
    tags: ["product", "engineering", "roadmap", "delivery", "risk"],
    workbenchUrl: "https://engineering.spineworkspace.com",
    hostname: "engineering.spineworkspace.com",
    seo: {
      title: "Product & Engineering Workbench | Spine Workspace",
      description:
        "One workbench for Product & Engineering. Roadmap, delivery, customer evidence, and engineering risk without status hunting.",
      keywords: ["product", "engineering", "roadmap", "delivery", "workbench"],
    },
    hero: {
      headline: "One workbench for Product & Engineering.",
      subheadline:
        "Roadmap, delivery, customer evidence, and engineering risk without status hunting.",
    },
  },

  "memory-and-knowledge": {
    id: "memory-and-knowledge",
    name: "Memory & Knowledge",
    description: "Grounded organizational context with provenance, freshness, and governed promotion.",
    longDescription:
      "Organizational knowledge is often fragmented across documents, conversations, and databases. Spine Workspace provides grounded context with clear provenance, ensuring information is fresh and properly governed.",
    category: "function",
    icon: "book-open",
    color: "#a89f91",
    priority: 4,
    featured: true,
    tags: ["knowledge", "memory", "documentation", "context", "governance"],
    workbenchUrl: "https://knowledge-management.spineworkspace.com",
    hostname: "knowledge-management.spineworkspace.com",
    seo: {
      title: "Knowledge Management Workbench | Spine Workspace",
      description:
        "One workbench for Knowledge Management. Grounded organizational context with provenance, freshness, and governed promotion.",
      keywords: ["knowledge", "memory", "documentation", "context", "workbench"],
    },
    hero: {
      headline: "One workbench for Knowledge.",
      subheadline:
        "Grounded organizational context with provenance, freshness, and governed promotion.",
    },
  },

  "customer-support": {
    id: "customer-support",
    name: "Customer Support",
    description: "Cases, customer context, known issues, and approved resolution workflows together.",
    longDescription:
      "Support teams need quick access to cases, customer history, known issues, and resolution workflows. Spine Workspace brings all support context together in one workbench.",
    category: "function",
    icon: "headphones",
    color: "#7a9e8b",
    priority: 5,
    featured: true,
    tags: ["support", "cases", "tickets", "resolution", "workflows"],
    workbenchUrl: "https://support.spineworkspace.com",
    hostname: "support.spineworkspace.com",
    seo: {
      title: "Customer Support Workbench | Spine Workspace",
      description:
        "One workbench for Customer Support. Cases, customer context, known issues, and approved resolution workflows together.",
      keywords: ["support", "cases", "tickets", "resolution", "workbench"],
    },
    hero: {
      headline: "One workbench for Customer Support.",
      subheadline:
        "Cases, customer context, known issues, and approved resolution workflows together.",
    },
  },

  "individual": {
    id: "individual",
    name: "Individual Professionals",
    description: "A focused view of priorities, meetings, commitments, and relevant context.",
    longDescription:
      "Individual professionals need a focused view of their priorities, upcoming meetings, commitments, and relevant context. Spine Workspace provides a personal workbench tailored to individual needs.",
    category: "function",
    icon: "user",
    color: "#8ec7e8",
    priority: 6,
    featured: false,
    tags: ["individual", "personal", "productivity", "priorities", "meetings"],
    workbenchUrl: "https://personal.spineworkspace.com",
    hostname: "personal.spineworkspace.com",
    seo: {
      title: "Individual Professional Workbench | Spine Workspace",
      description:
        "One workbench for Individual Professionals. A focused view of priorities, meetings, commitments, and relevant context.",
      keywords: ["individual", "personal", "productivity", "workbench"],
    },
    hero: {
      headline: "One workbench for Individuals.",
      subheadline:
        "A focused view of priorities, meetings, commitments, and relevant context.",
    },
  },

  "saas": {
    id: "saas",
    name: "SaaS",
    description: "Renewals, expansion, adoption, and customer risk connected across systems.",
    longDescription:
      "SaaS companies need to connect renewals, expansion opportunities, adoption metrics, and customer risk indicators across multiple systems. Spine Workspace provides a unified view for SaaS operations.",
    category: "industry",
    icon: "cloud",
    color: "#d4a574",
    priority: 1,
    featured: true,
    tags: ["saas", "renewals", "expansion", "adoption", "risk"],
    workbenchUrl: "https://saas.spineworkspace.com",
    hostname: "saas.spineworkspace.com",
    seo: {
      title: "SaaS Workbench | Spine Workspace",
      description:
        "One workbench for SaaS companies. Renewals, expansion, adoption, and customer risk connected across systems.",
      keywords: ["saas", "renewals", "expansion", "adoption", "workbench"],
    },
    hero: {
      headline: "One workbench for SaaS.",
      subheadline:
        "Renewals, expansion, adoption, and customer risk connected across systems.",
    },
  },

  "services": {
    id: "services",
    name: "Services & Agencies",
    description: "Projects, utilization, delivery, and billing connected in one operating picture.",
    longDescription:
      "Services and agencies need to connect projects, resource utilization, delivery status, and billing information in one operating picture. Spine Workspace provides a unified view for services operations.",
    category: "industry",
    icon: "wrench",
    color: "#8ec7e8",
    priority: 2,
    featured: true,
    tags: ["services", "agencies", "projects", "utilization", "billing"],
    workbenchUrl: "https://services.spineworkspace.com",
    hostname: "services.spineworkspace.com",
    seo: {
      title: "Services & Agencies Workbench | Spine Workspace",
      description:
        "One workbench for Services & Agencies. Projects, utilization, delivery, and billing connected in one operating picture.",
      keywords: ["services", "agencies", "projects", "utilization", "workbench"],
    },
    hero: {
      headline: "One workbench for Services & Agencies.",
      subheadline:
        "Projects, utilization, delivery, and billing connected in one operating picture.",
    },
  },

  "manufacturing": {
    id: "manufacturing",
    name: "Manufacturing & Trade",
    description: "Orders, shipments, exceptions, and customer commitments connected end to end.",
    longDescription:
      "Manufacturing and trade companies need to connect orders, shipments, exceptions, and customer commitments end-to-end. Spine Workspace provides a unified view for manufacturing operations.",
    category: "industry",
    icon: "package",
    color: "#7a9e8b",
    priority: 3,
    featured: true,
    tags: ["manufacturing", "trade", "orders", "shipments", "commitments"],
    workbenchUrl: "https://manufacturing.spineworkspace.com",
    hostname: "manufacturing.spineworkspace.com",
    seo: {
      title: "Manufacturing & Trade Workbench | Spine Workspace",
      description:
        "One workbench for Manufacturing & Trade. Orders, shipments, exceptions, and customer commitments connected end to end.",
      keywords: ["manufacturing", "trade", "orders", "shipments", "workbench"],
    },
    hero: {
      headline: "One workbench for Manufacturing & Trade.",
      subheadline:
        "Orders, shipments, exceptions, and customer commitments connected end to end.",
    },
  },

  "retail": {
    id: "retail",
    name: "Retail & Ecommerce",
    description: "Inventory, orders, returns, and support signals in one governed workspace.",
    longDescription:
      "Retail and ecommerce companies need to manage inventory, orders, returns, and support signals in one governed workspace. Spine Workspace provides a unified view for retail operations.",
    category: "industry",
    icon: "shopping-cart",
    color: "#d4a574",
    priority: 4,
    featured: true,
    tags: ["retail", "ecommerce", "inventory", "orders", "returns"],
    workbenchUrl: "https://retail.spineworkspace.com",
    hostname: "retail.spineworkspace.com",
    seo: {
      title: "Retail & Ecommerce Workbench | Spine Workspace",
      description:
        "One workbench for Retail & Ecommerce. Inventory, orders, returns, and support signals in one governed workspace.",
      keywords: ["retail", "ecommerce", "inventory", "orders", "workbench"],
    },
    hero: {
      headline: "One workbench for Retail & Ecommerce.",
      subheadline:
        "Inventory, orders, returns, and support signals in one governed workspace.",
    },
  },

  "professional-services": {
    id: "professional-services",
    name: "Professional Services",
    description: "Engagements, scope, relationships, time, and billing with shared context.",
    longDescription:
      "Professional services organizations need to manage engagements, scope, client relationships, time tracking, and billing with shared context. Spine Workspace provides a unified view for professional services operations.",
    category: "industry",
    icon: "briefcase",
    color: "#a89f91",
    priority: 5,
    featured: false,
    tags: ["professional services", "engagements", "scope", "relationships", "billing"],
    workbenchUrl: "https://professional-services.spineworkspace.com",
    hostname: "professional-services.spineworkspace.com",
    seo: {
      title: "Professional Services Workbench | Spine Workspace",
      description:
        "One workbench for Professional Services. Engagements, scope, relationships, time, and billing with shared context.",
      keywords: ["professional services", "engagements", "scope", "workbench"],
    },
    hero: {
      headline: "One workbench for Professional Services.",
      subheadline:
        "Engagements, scope, relationships, time, and billing with shared context.",
    },
  },

  "founders": {
    id: "founders",
    name: "Founders & CXOs",
    description: "A grounded operating brief for priorities, risk, decisions, and outcomes.",
    longDescription:
      "Founders and CXOs need a grounded operating brief that surfaces priorities, risks, decisions, and outcomes. Spine Workspace provides an executive-level view of the entire organization.",
    category: "role",
    icon: "telescope",
    color: "#d4a574",
    priority: 1,
    featured: true,
    tags: ["founders", "cxos", "executives", "priorities", "risk", "decisions"],
    workbenchUrl: "https://founder.spineworkspace.com",
    hostname: "founder.spineworkspace.com",
    seo: {
      title: "Founders & CXOs Workbench | Spine Workspace",
      description:
        "One workbench for Founders & CXOs. A grounded operating brief for priorities, risk, decisions, and outcomes.",
      keywords: ["founders", "cxos", "executives", "operating brief", "workbench"],
    },
    hero: {
      headline: "One workbench for Founders & CXOs.",
      subheadline:
        "A grounded operating brief for priorities, risk, decisions, and outcomes.",
    },
  },

  "revops": {
    id: "revops",
    name: "Revenue Operations",
    description: "Pipeline, forecast, handoffs, and data quality with source-level traceability.",
    longDescription:
      "Revenue Operations teams need visibility into pipeline, forecast accuracy, handoffs between teams, and data quality with source-level traceability. Spine Workspace provides a unified view for RevOps.",
    category: "role",
    icon: "settings",
    color: "#7a9e8b",
    priority: 2,
    featured: true,
    tags: ["revops", "revenue operations", "pipeline", "forecast", "data quality"],
    workbenchUrl: "https://revops.spineworkspace.com",
    hostname: "revops.spineworkspace.com",
    seo: {
      title: "Revenue Operations Workbench | Spine Workspace",
      description:
        "One workbench for Revenue Operations. Pipeline, forecast, handoffs, and data quality with source-level traceability.",
      keywords: ["revops", "revenue operations", "pipeline", "forecast", "workbench"],
    },
    hero: {
      headline: "One workbench for Revenue Operations.",
      subheadline:
        "Pipeline, forecast, handoffs, and data quality with source-level traceability.",
    },
  },

  "operations": {
    id: "operations",
    name: "Operations & Delivery",
    description: "Capacity, delivery, exceptions, and service risk before they become escalations.",
    longDescription:
      "Operations and Delivery teams need to monitor capacity, delivery status, exceptions, and service risk before they become escalations. Spine Workspace provides a unified view for operations.",
    category: "role",
    icon: "truck",
    color: "#8ec7e8",
    priority: 3,
    featured: true,
    tags: ["operations", "delivery", "capacity", "exceptions", "risk"],
    workbenchUrl: "https://ops.spineworkspace.com",
    hostname: "ops.spineworkspace.com",
    seo: {
      title: "Operations & Delivery Workbench | Spine Workspace",
      description:
        "One workbench for Operations & Delivery. Capacity, delivery, exceptions, and service risk before they become escalations.",
      keywords: ["operations", "delivery", "capacity", "exceptions", "workbench"],
    },
    hero: {
      headline: "One workbench for Operations & Delivery.",
      subheadline:
        "Capacity, delivery, exceptions, and service risk before they become escalations.",
    },
  },

  "finance-leaders": {
    id: "finance-leaders",
    name: "Finance Leaders",
    description: "Cash, revenue exposure, collections, and audit context ready for decisions.",
    longDescription:
      "Finance Leaders need visibility into cash flow, revenue exposure, collections, and audit context ready for decisions. Spine Workspace provides an executive-level financial view.",
    category: "role",
    icon: "dollar",
    color: "#a89f91",
    priority: 4,
    featured: false,
    tags: ["finance", "leaders", "cash", "revenue", "audit"],
    workbenchUrl: "https://finance-leaders.spineworkspace.com",
    hostname: "finance-leaders.spineworkspace.com",
    seo: {
      title: "Finance Leaders Workbench | Spine Workspace",
      description:
        "One workbench for Finance Leaders. Cash, revenue exposure, collections, and audit context ready for decisions.",
      keywords: ["finance", "leaders", "cash", "revenue", "workbench"],
    },
    hero: {
      headline: "One workbench for Finance Leaders.",
      subheadline:
        "Cash, revenue exposure, collections, and audit context ready for decisions.",
    },
  },

  "sales": {
    id: "sales",
    name: "Sales",
    description: "Pipeline, deals, customer context, and next best actions assembled for you.",
    longDescription:
      "Sales teams need visibility into pipeline, deals, customer context, and next best actions. Spine Workspace brings all sales data together in one workbench.",
    category: "function",
    icon: "trending-up",
    color: "#d4a574",
    priority: 1,
    featured: true,
    tags: ["sales", "pipeline", "deals", "customer context", "next best action"],
    workbenchUrl: "https://sales.spineworkspace.com",
    hostname: "sales.spineworkspace.com",
    seo: {
      title: "Sales Workbench | Spine Workspace",
      description:
        "One workbench for Sales. Pipeline, deals, customer context, and next best actions assembled for you.",
      keywords: ["sales", "pipeline", "deals", "workbench"],
    },
    hero: {
      headline: "One workbench for Sales.",
      subheadline:
        "Pipeline, deals, customer context, and next best actions assembled for you.",
    },
  },

  "marketing": {
    id: "marketing",
    name: "Marketing",
    description: "Campaigns, leads, attribution, and ROI with traceable source data.",
    longDescription:
      "Marketing teams need visibility into campaigns, leads, attribution, and ROI with traceable source data. Spine Workspace provides a unified view for marketing operations.",
    category: "function",
    icon: "sparkles",
    color: "#8ec7e8",
    priority: 2,
    featured: true,
    tags: ["marketing", "campaigns", "leads", "attribution", "ROI"],
    workbenchUrl: "https://marketing.spineworkspace.com",
    hostname: "marketing.spineworkspace.com",
    seo: {
      title: "Marketing Workbench | Spine Workspace",
      description:
        "One workbench for Marketing. Campaigns, leads, attribution, and ROI with traceable source data.",
      keywords: ["marketing", "campaigns", "leads", "workbench"],
    },
    hero: {
      headline: "One workbench for Marketing.",
      subheadline:
        "Campaigns, leads, attribution, and ROI with traceable source data.",
    },
  },

  "technical-account-success": {
    id: "technical-account-success",
    name: "Technical Account Success",
    description: "Technical health, adoption, integration, and escalation prevention for strategic accounts.",
    longDescription:
      "Technical Account Success teams need visibility into technical health, adoption metrics, integration status, and escalation prevention for strategic accounts. Spine Workspace provides a unified technical view.",
    category: "function",
    icon: "user-check",
    color: "#7a9e8b",
    priority: 3,
    featured: true,
    tags: ["technical account", "success", "adoption", "integration", "escalation"],
    workbenchUrl: "https://technical-account-success.spineworkspace.com",
    hostname: "technical-account-success.spineworkspace.com",
    seo: {
      title: "Technical Account Success Workbench | Spine Workspace",
      description:
        "One workbench for Technical Account Success. Technical health, adoption, integration, and escalation prevention for strategic accounts.",
      keywords: ["technical account", "success", "adoption", "workbench"],
    },
    hero: {
      headline: "One workbench for Technical Account Success.",
      subheadline:
        "Technical health, adoption, integration, and escalation prevention for strategic accounts.",
    },
  },

  "finance-industry": {
    id: "finance-industry",
    name: "Finance Industry",
    description: "Revenue, risk, collections, and cash with traceable source context.",
    longDescription:
      "Finance industry companies need visibility into revenue, risk, collections, and cash with traceable source context. Spine Workspace provides a finance-specific workbench.",
    category: "industry",
    icon: "trending-up",
    color: "#a89f91",
    priority: 5,
    featured: false,
    tags: ["finance", "industry", "revenue", "risk", "collections"],
    workbenchUrl: "https://finance-industry.spineworkspace.com",
    hostname: "finance-industry.spineworkspace.com",
    seo: {
      title: "Finance Industry Workbench | Spine Workspace",
      description:
        "One workbench for Finance Industry. Revenue, risk, collections, and cash with traceable source context.",
      keywords: ["finance", "industry", "revenue", "risk", "workbench"],
    },
    hero: {
      headline: "One workbench for Finance Industry.",
      subheadline:
        "Revenue, risk, collections, and cash with traceable source context.",
    },
  },
};

/**
 * Get a solution by ID.
 */
export function getSolution(solutionId: string): SolutionConfig | undefined {
  return solutions[solutionId];
}

/**
 * Get all solutions as an array.
 */
export function getAllSolutions(): SolutionConfig[] {
  return Object.values(solutions);
}

/**
 * Get solutions filtered by category.
 */
export function getSolutionsByCategory(category: SolutionCategory): SolutionConfig[] {
  return Object.values(solutions).filter((s) => s.category === category);
}

/**
 * Get featured solutions.
 */
export function getFeaturedSolutions(): SolutionConfig[] {
  return Object.values(solutions).filter((s) => s.featured);
}

/**
 * Get solutions sorted by priority.
 */
export function getSolutionsSorted(): SolutionConfig[] {
  return Object.values(solutions).sort((a, b) => a.priority - b.priority);
}

/**
 * Get related solutions for a given solution.
 */
export function getRelatedSolutions(solutionId: string, limit: number = 4): SolutionConfig[] {
  const solution = solutions[solutionId];
  if (!solution) return [];

  const relatedIds = solution.relatedSolutionIds || [];
  const related = relatedIds
    .map((id) => solutions[id])
    .filter(Boolean) as SolutionConfig[];

  // If no explicit related solutions, find by category
  if (related.length === 0) {
    return getSolutionsByCategory(solution.category)
      .filter((s) => s.id !== solutionId)
      .slice(0, limit);
  }

  return related.slice(0, limit);
}

/**
 * Get solution by hostname.
 */
export function getSolutionByHostname(hostname: string): SolutionConfig | undefined {
  const normalizedHost = hostname.toLowerCase().replace(/^www\./, "");
  
  for (const solution of Object.values(solutions)) {
    if (solution.hostname?.toLowerCase() === normalizedHost) {
      return solution;
    }
  }
  
  return undefined;
}

/**
 * Get all solution hostnames.
 */
export function getSolutionHostnames(): string[] {
  return Object.values(solutions)
    .map((s) => s.hostname)
    .filter(Boolean) as string[];
}
