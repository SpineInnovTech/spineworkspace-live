/**
 * Lightweight domain/view id index for shell navigation — no dynamic() loaders.
 * Full components live in domain-view-runtime-registry.tsx.
 */

import {
  CANONICAL_DOMAIN_SHELL_IDS,
  DOMAIN_SHELL_WORK_MENUS,
  type CanonicalDomainShellId,
} from "@spineworkspace/workbench-config";

/** Projection ID → internal domain ID (mirrors registry). */
export const PROJECTION_TO_DOMAIN: Record<string, string> = {
  sales: "salesops",
  salesops: "sales",
  cs: "account-success",
  "customer-success": "account-success",
  "account-success": "account-success",
  "technical-account-success": "technical-account-success",
  tas: "technical-account-success",
  tam: "technical-account-success",
  "technical-success": "technical-account-success",
  operations: "bizops",
  businessops: "bizops",
  bizops: "bizops",
  productengineering: "product-engineering",
  product: "product-engineering",
  engineering: "product-engineering",
  "product-engineering": "product-engineering",
  support: "service",
  service: "service",
  founder: "founderops",
  founderops: "founderops",
  "business-intelligence": "business-intelligence",
  campaigns: "campaigns",
  "knowledge-management": "knowledge-management",
  humanresources: "humanresources",
  hr: "humanresources",
  people: "humanresources",
  legal: "legal",
  contracts: "legal",
  compliance: "legal",
  counsel: "legal",
  ops: "ops",
  content: "content",
  editorial: "content",
  marketing: "marketing",
  demand: "marketing",
  growth: "marketing",
  finance: "finance",
  finops: "finance",
  fpna: "finance",
  accounting: "finance",
  orgmemory: "book-of-records",
  brandstore: "brandstore",
  personal: "personal",
  revops: "revops",
  "revenue-ops": "revops",
};

export const DOMAIN_ID_ALIASES: Record<string, string> = {
  founder: "founderops",
  product: "product-engineering",
  engineering: "product-engineering",
  productengineering: "product-engineering",
  salesops: "sales",
  operations: "bizops",
  businessops: "bizops",
  cs: "account-success",
  "customer-success": "account-success",
  tas: "technical-account-success",
  tam: "technical-account-success",
  "technical-success": "technical-account-success",
  hr: "humanresources",
  people: "humanresources",
  contracts: "legal",
  compliance: "legal",
  counsel: "legal",
  finops: "finance",
  fpna: "finance",
  accounting: "finance",
  demand: "marketing",
  growth: "marketing",
  editorial: "content",
  "revenue-ops": "revops",
};

export const VIEW_ALIASES: Record<string, Record<string, string>> = {
  ops: {
    security: "vulnerabilities",
    devices: "systems",
    network: "data-flow",
    software: "licenses",
    access: "admin",
    vendors: "systems",
    requests: "incidents",
    runbooks: "settings",
    "on-call": "incidents",
    audits: "settings",
    analytics: "dashboard",
  },
  salesops: {
    "sales-today": "dashboard",
    accounts: "clients",
    leads: "contacts",
    forecast: "analytics",
    opportunities: "pipeline",
  },
  finance: {
    "banking-and-cash": "banking",
    "invoice-approvals": "invoices",
    budgets: "budget",
    subscriptions: "revenue",
    payroll: "expenses",
    banking: "reports",
    tax: "reports",
    compliance: "reports",
  },
  service: {
    "knowledge-base": "knowledge",
    "ticket-queue": "tickets",
    customers: "customers",
    sla: "sla-dashboard",
    "sla-tracker": "sla-dashboard",
    satisfaction: "satisfaction",
    csat: "satisfaction",
    queue: "tickets",
    cases: "tickets",
    escalations: "escalations",
  },
  founderops: {
    "strategy-and-leadership": "strategy-leadership",
    "company-overview": "founder-ops",
    "strategic-hub": "strategy-leadership",
    "strategic-priorities": "strategy-leadership",
    revenue: "ceo",
    "pipeline-overview": "ceo",
    "command-center": "dashboard",
    metrics: "ceo",
    analytics: "coo",
    "agent-activity": "founder-ops",
  },
  "product-engineering": {
    deployments: "releases",
    "code-reviews": "architecture",
    adoption: "analytics",
  },
  "account-success": {
    accounts: "cs-accounts-hub",
    "cs-accounts-hub": "cs-accounts-hub",
    "csm-accounts-hub": "csm-accounts-hub",
    renewals: "success-plans",
    "risk-matrix": "risk-register",
    expansion: "company-growth",
    "at-risk": "account-health",
  },
  bizops: {
    "strategy-and-leadership": "strategy-leadership",
    projects: "operations-center",
    utilization: "metrics",
    sla: "operations-center",
    exceptions: "operations-center",
    velocity: "metrics",
    resources: "operations-center",
    schedule: "calendar",
    work: "operations-center",
    "command-center": "command-center",
  },
  personal: {
    "founder-today": "founder-today",
    "founder-projects": "founder-projects",
    "founder-decisions": "founder-decisions",
  },
  marketing: {
    "product-launches": "launches",
    "email-studio": "email-studio",
    audiences: "audiences",
    "marketing-calendar": "marketing-calendar",
    launches: "launches",
  },
  campaigns: {
    "active-campaigns": "campaigns",
    "campaign-builder": "campaigns",
    "content-library": "content",
    audience: "forms",
    performance: "attribution",
  },
  "business-intelligence": {
    dashboards: "dashboard",
    reports: "analytics",
    "data-explorer": "data-sources",
  },
  "knowledge-management": {
    "knowledge-hub": "knowledge-management",
    articles: "knowledge",
    documents: "knowledge",
    policies: "knowledge-management",
    procedures: "knowledge-management",
    taxonomy: "knowledge-management",
  },
  "technical-account-success": {
    // Legacy route — "Integration health" renamed to "Platform Health".
    "integration-health": "platform-health",
  },
  "book-of-records": {
    entities: "dashboard",
    projects: "episodes",
    "audit-trail": "lineage",
    reconciliation: "compliance",
  },
};

function extractCanonicalViews(domainId: CanonicalDomainShellId): string[] {
  const menu = DOMAIN_SHELL_WORK_MENUS[domainId];
  if (!menu) return [];
  const views = new Set<string>();
  for (const v of menu.myWork) {
    views.add(v.id);
  }
  for (const v of menu.myTeam) {
    views.add(v.id);
    views.add(`team/${v.id}`);
  }
  views.add("team");
  for (const v of menu.myOrganization) {
    views.add(v.id);
    views.add(`organization/${v.id}`);
  }
  views.add("organization");
  return Array.from(views);
}

function buildKeySetsWithCanonical(source: Record<string, string[]>): Record<string, ReadonlySet<string>> {
  const merged: Record<string, Set<string>> = {};

  for (const [domain, keys] of Object.entries(source)) {
    merged[domain] = new Set(keys);
  }

  for (const domainId of CANONICAL_DOMAIN_SHELL_IDS) {
    const canonicalViews = extractCanonicalViews(domainId);
    if (!merged[domainId]) {
      merged[domainId] = new Set();
    }
    for (const v of canonicalViews) {
      merged[domainId].add(v);
    }

    const menu = DOMAIN_SHELL_WORK_MENUS[domainId];
    if (menu) {
      for (const alias of menu.aliases) {
        if (!merged[alias]) {
          merged[alias] = new Set();
        }
        for (const v of canonicalViews) {
          merged[alias].add(v);
        }
      }
    }
  }

  const aliasSync: Record<string, string[]> = {
    "product-engineering": ["productengineering"],
    productengineering: ["product-engineering"],
    salesops: ["sales"],
    sales: ["salesops"],
    service: ["support"],
    support: ["service"],
    founderops: ["founder"],
    founder: ["founderops"],
  };

  for (const [target, sources] of Object.entries(aliasSync)) {
    if (!merged[target]) {
      merged[target] = new Set();
    }
    for (const src of sources) {
      if (merged[src]) {
        for (const v of merged[src]) {
          merged[target].add(v);
        }
      }
    }
  }

  return Object.fromEntries(
    Object.entries(merged).map(([domain, set]) => [domain, set as ReadonlySet<string>])
  );
}

export const L1_VIEW_KEYS: Record<string, ReadonlySet<string>> = buildKeySetsWithCanonical({
  "account-success": [
    "dashboard",
    "contacts",
    "meetings",
    "projects",
    "tasks",
    "documents",
    "calendar",
    "account-master",
    "account-health",
    "account-team",
    "people-team",
    "business-context",
    "strategic-objectives",
    "stakeholder-outcomes",
    "initiatives",
    "success-plans",
    "risk-register",
    "engagement-log",
    "task-manager",
    "capabilities",
    "platform-health",
    "value-streams",
    "insights",
    "company-growth",
    "cs-accounts-hub",
    "cs-account-detail",
    "cs-contacts",
    "cs-meetings",
    "intelligence-center",
    "strategic-account-success",
    "account-360",
    "cs-today",
    "csm-accounts-hub",
    "accounts",
    "renewals",
    "risk-matrix",
    "at-risk",
  ],
  bizops: [
    "strategic-hub",
    "sales-hub",
    "crm",
    "clients",
    "calendar",
    "documents",
    "metrics",
    "analytics",
    "operations-center",
    "strategy-leadership",
    "ceo",
    "coo",
    "cio-cto",
    "knowledge-management",
    "governance",
    "cockpit",
    "data-sources",
    "integrations",
    "iq-hub",
    "command-center",
    "accounts",
    "tasks",
    "workflows",
    "dashboard",
  ],
  finance: ["dashboard", "revenue", "expenses", "invoices", "reports", "forecasting", "budget"],
  "it-admin": [
    "dashboard",
    "systems",
    "incidents",
    "vulnerabilities",
    "certificates",
    "licenses",
    "admin",
    "settings",
    "data-flow",
  ],
  marketing: [
    "dashboard",
    "campaigns",
    "leads",
    "email",
    "social",
    "blog",
    "website",
    "content",
    "forms",
    "attribution",
    "analytics",
    "calendar",
  ],
  personal: [
    "focus",
    "knowledge",
    "bookmarks",
    "home",
    "today",
    "brainstorming",
    "profile",
    "insights",
    "dashboard",
    "tasks",
    "notes",
    "founder-today",
    "founder-projects",
    "founder-decisions",
    "wealth",
    "wellness",
    "learning",
    "relationships",
    "whats-new",
  ],
  procurement: [
    "dashboard",
    "vendors",
    "orders",
    "contracts",
    "spend",
    "savings",
    "spend-insights",
  ],
  "product-engineering": [
    "dashboard",
    "roadmap",
    "features",
    "bugs",
    "sprints",
    "tasks",
    "releases",
    "feedback",
    "analytics",
    "architecture",
    "data-flow",
    "projects",
    "incidents",
    "connections",
    "capabilities",
    "runs",
    "logs",
    "incident-queue",
    "deployments",
    "code-reviews",
  ],
  revops: [
    "dashboard",
    "pipeline",
    "forecast",
    "quota",
    "cohorts",
    "team",
    "metrics",
    "analytics",
    "territories",
    "handoff",
    "health",
  ],
  salesops: [
    "dashboard",
    "pipeline",
    "deals",
    "contacts",
    "activities",
    "sequences",
    "analytics",
    "sales-hub",
    "clients",
    "client-detail",
  ],
  service: [
    "dashboard",
    "customers",
    "csat",
    "satisfaction",
    "analytics",
    "knowledge",
    "tickets",
    "sla-dashboard",
    "escalations",
    "sessions",
  ],
  "student-teacher": ["dashboard", "students", "courses", "assignments", "gradebook", "at-risk"],
  leads: ["dashboard"],
  support: ["dashboard", "tickets"],
  content: ["dashboard", "articles", "calendar"],
  brandstore: [
    "dashboard",
    "assets",
    "guidelines",
    "templates",
    "content-library",
    "design-system",
    "media",
    "campaigns",
    "reviews",
  ],
  humanresources: ["dashboard", "human-resources", "people", "employees", "positions"],
  legal: ["dashboard", "legal-compliance", "contracts", "compliance", "risk", "regulatory"],
  ops: [
    "dashboard",
    "systems",
    "incidents",
    "vulnerabilities",
    "certificates",
    "licenses",
    "admin",
    "settings",
    "data-flow",
  ],
  founderops: ["dashboard", "founder-ops", "ceo", "coo", "strategy-leadership"],
  "business-intelligence": [
    "dashboard",
    "business-intelligence",
    "metrics",
    "data-sources",
    "analytics",
  ],
  campaigns: ["dashboard", "campaigns", "email", "social", "forms", "attribution", "content"],
  "knowledge-management": ["dashboard", "knowledge-management", "knowledge"],
  "technical-account-success": [
    "dashboard",
    "accounts",
    "account-master",
    "account-team",
    "business-context",
    "strategic-objectives",
    "capability-assessment",
    "value-streams",
    "api-portfolio",
    "platform-health",
    "initiatives",
    "risk-register",
    "escalations",
    "stakeholder-outcomes",
    "engagement-log",
    "success-plans",
    "tasks",
    "insights",
    "integration-health",
  ],
  "book-of-records": [
    "dashboard",
    "projects",
    "entities",
    "decisions",
    "audit-trail",
    "episodes",
    "learnings",
    "reconciliation",
    "lineage",
    "snapshots",
    "compliance",
  ],
});

export const SSOT_VIEW_KEYS: Record<string, ReadonlySet<string>> = buildKeySetsWithCanonical({
  "account-success": [
    "account-360",
    "account-health",
    "account-master",
    "account-team",
    "api-portfolio",
    "at-risk",
    "business-context",
    "capabilities",
    "company-growth",
    "cs-account-detail",
    "cs-accounts",
    "cs-contacts",
    "cs-decision-log",
    "cs-meetings",
    "cs-today",
    "csm-accounts-hub",
    "engagement-log",
    "initiatives",
    "insights",
    "intelligence-center",
    "people-team",
    "platform-health",
    "product-client",
    "product-views",
    "risk-register",
    "stakeholder-outcomes",
    "strategic-account-success",
    "strategic-objectives",
    "success-plans",
    "task-manager",
    "tasks-cards",
    "value-streams",
  ],
  bizops: [
    "bizops-today",
    "business-intelligence",
    "ceo",
    "cio-cto",
    "cockpit",
    "coo",
    "data-sources",
    "founder-ops",
    "governance",
    "human-resources",
    "integrations",
    "iq-hub",
    "knowledge-management",
    "legal-compliance",
    "metrics",
    "operations-center",
    "partnerships",
    "product-views",
    "strategic-hub",
    "strategy-leadership",
  ],
  finance: [
    "banking",
    "budgets",
    "compliance",
    "dashboard",
    "expenses",
    "forecasting",
    "investments",
    "invoice-approvals",
    "invoices",
    "payroll",
    "reports",
    "revenue",
    "subscriptions",
    "tax",
  ],
  "it-admin": [
    "access",
    "admin",
    "audits",
    "dashboard",
    "data-flow",
    "devices",
    "incidents",
    "inventory",
    "licensing",
    "network",
    "policies",
    "requests",
    "security",
    "settings",
    "software",
    "vendors",
  ],
  marketing: [
    "analytics",
    "attribution",
    "audiences",
    "blog",
    "campaigns",
    "content",
    "dashboard",
    "email",
    "email-studio",
    "forms",
    "launches",
    "leads",
    "marketing-calendar",
    "social",
    "website",
  ],
  personal: ["brainstorming", "home", "insights", "profile", "today"],
  procurement: [
    "approvals",
    "catalog",
    "compliance",
    "contracts",
    "dashboard",
    "pos",
    "renewals",
    "requests",
    "spend",
    "spend-insights",
    "vendors",
  ],
  "product-engineering": [
    "analytics",
    "architecture",
    "bugs",
    "code-reviews",
    "dashboard",
    "data-flow",
    "deployments",
    "fabric-admin",
    "features",
    "feedback",
    "incident-queue",
    "projects",
    "releases",
    "roadmap",
    "settings",
    "sprints",
    "tasks",
  ],
  revops: [
    "capacity",
    "commissions",
    "dashboard",
    "deals",
    "decision-log",
    "forecasting",
    "pending-review",
    "pipeline",
    "quotas",
    "territories",
  ],
  salesops: [
    "accounts",
    "activities",
    "client-detail",
    "clients",
    "contacts",
    "contracts",
    "dashboard",
    "deals",
    "enablement",
    "performance",
    "pipeline",
    "quotes",
    "sales-hub",
  ],
  service: [
    "analytics",
    "customers",
    "dashboard",
    "escalations",
    "fabric-admin",
    "knowledge",
    "satisfaction",
    "sessions",
    "sla-dashboard",
    "tickets",
  ],
});

function buildKeySets(source: Record<string, string[]>): Record<string, ReadonlySet<string>> {
  return Object.fromEntries(
    Object.entries(source).map(([domain, keys]) => [domain, new Set(keys)])
  );
}

function viewKeyCandidates(viewId: string): string[] {
  const trimmed = viewId.trim().replace(/^\/+|\/+$/g, "");
  if (!trimmed) return [];
  const candidates = new Set<string>();
  candidates.add(trimmed);
  if (trimmed.includes("workspace/work/")) {
    const stripped = trimmed.replace(/^.*workspace\/work\/[^/]+\//, "");
    if (stripped) {
      candidates.add(stripped);
      if (stripped.includes("/")) {
        const last = stripped.split("/").pop()!;
        candidates.add(last);
      }
    }
  }
  if (trimmed.includes("/")) {
    const base = trimmed.split("/").pop()!;
    candidates.add(base);
  }
  return Array.from(candidates);
}

function domainHasView(domain: string, view: string): boolean {
  if (L1_VIEW_KEYS[domain]?.has(view)) return true;
  if (SSOT_VIEW_KEYS[domain]?.has(view)) return true;
  const alias = VIEW_ALIASES[domain]?.[view];
  if (alias) {
    return Boolean(L1_VIEW_KEYS[domain]?.has(alias) || SSOT_VIEW_KEYS[domain]?.has(alias));
  }
  return false;
}

export function hasRuntimeDomainView(domainId: string, viewId: string): boolean {
  const domains = [domainId, DOMAIN_ID_ALIASES[domainId], PROJECTION_TO_DOMAIN[domainId]].filter(
    (value, index, all): value is string => Boolean(value) && all.indexOf(value) === index
  );
  const views = viewKeyCandidates(viewId);
  for (const domain of domains) {
    for (const view of views) {
      if (domainHasView(domain, view)) return true;
    }
  }
  return false;
}
