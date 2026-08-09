/**
 * Projection Endpoints — authenticated Gateway boundary.
 *
 * Browser input selects a requested view only. Identity, hostname, membership,
 * policy and authority are supplied explicitly by the verified Gateway session.
 * ProjectionEngine remains the sole SharedWorkbench/profile composer.
 */

import {
  ProjectionCompositionError,
  ProjectionEngine,
  type ProjectionRequest,
} from "@integratewise/projection-engine";
import type {
  ProjectionContextLimits,
  ProjectionManifestSource,
  ProjectionProfileFieldPolicy,
  ProjectionSourceManifest,
} from "@integratewise/workbench-config";
import { MAX_PROJECTION_CONTEXT_LIMITS } from "@integratewise/workbench-config";

import {
  HOST_TO_PROJECTION,
  PROJECTION_REGISTRY,
  getProjectionOrNull,
  type ProjectionManifest,
} from "../../../apps/web/lib/projection-registry/registry";
import type { Env } from "./index";

export interface AuthenticatedProjectionContext {
  tenantId: string;
  workspaceId: string;
  principalId: string;
  hostname: string;
  roleIds: string[];
  departmentIds: string[];
  industryId: string | null;
  policySnapshotId: string;
  activeEntityId?: string | null;
  activeWorkId?: string | null;
  permissions: string[];
  entitlements: string[];
  effectiveCapabilities: string[];
  fieldPolicy: ProjectionProfileFieldPolicy;
  contextLimits: ProjectionContextLimits;
  interaction: {
    materialSignal: boolean;
    pendingProposalId: string | null;
    canApprovePendingProposal: boolean;
  };
  executableBindings: string[];
}

export type ProjectionAuthorityGrant = Omit<
  AuthenticatedProjectionContext,
  "tenantId" | "workspaceId" | "principalId" | "hostname"
>;

export interface ProjectionAuthorityPorts {
  authority: {
    resolve(identity: ProjectionIdentity): Promise<ProjectionAuthorityGrant | null>;
  };
  audience: {
    resolve(identity: ProjectionIdentity): Promise<{ hostname: string } | null>;
  };
}

export interface ProjectionIdentity {
  tenantId: string;
  workspaceId: string;
  principalId: string;
}

export type ProjectionContextResolution =
  | { status: "ok"; context: AuthenticatedProjectionContext }
  | { status: "forbidden" }
  | { status: "unavailable" };

export interface ProjectionViewPolicy {
  requiredPermissions: string[];
  requiredEntitlements: string[];
  requiredCapabilities: string[];
  roleRules: string[];
  departmentRules: string[];
  industryScope: "all_authenticated";
  contextRequirement: "none" | "active_entity" | "active_work";
}

export interface ProjectionPolicyOverlay {
  views: Record<string, ProjectionViewPolicy>;
}

export async function resolveAuthenticatedProjectionContext(
  identity: ProjectionIdentity,
  requestOrigin: string,
  ports: ProjectionAuthorityPorts
): Promise<ProjectionContextResolution> {
  let authority: ProjectionAuthorityGrant | null;
  let audience: { hostname: string } | null;
  try {
    [authority, audience] = await Promise.all([
      ports.authority.resolve(identity),
      ports.audience.resolve(identity),
    ]);
  } catch {
    return { status: "unavailable" };
  }
  if (!authority || !audience || !audience.hostname) return { status: "unavailable" };

  const hostname = audience.hostname.trim().toLowerCase().replace(/:\d+$/, "");
  if (requestOrigin) {
    try {
      if (new URL(requestOrigin).hostname.toLowerCase() !== hostname)
        return { status: "forbidden" };
    } catch {
      return { status: "forbidden" };
    }
  }
  return { status: "ok", context: { ...authority, ...identity, hostname } };
}

export function parseProjectionAuthorityGrant(value: unknown): ProjectionAuthorityGrant | null {
  if (
    !isExactObject(value, [
      "roleIds",
      "departmentIds",
      "industryId",
      "policySnapshotId",
      "activeEntityId",
      "activeWorkId",
      "permissions",
      "entitlements",
      "effectiveCapabilities",
      "fieldPolicy",
      "contextLimits",
      "interaction",
      "executableBindings",
    ])
  )
    return null;

  const candidate = value as Record<string, unknown>;
  const arrayKeys = [
    "roleIds",
    "departmentIds",
    "permissions",
    "entitlements",
    "effectiveCapabilities",
    "executableBindings",
  ];
  if (!arrayKeys.every((key) => isStringArray(candidate[key]))) return null;
  if (
    !isNullableString(candidate.industryId) ||
    !isNullableString(candidate.activeEntityId) ||
    !isNullableString(candidate.activeWorkId)
  )
    return null;
  if (typeof candidate.policySnapshotId !== "string" || !candidate.policySnapshotId) return null;
  if (!isExactObject(candidate.fieldPolicy, ["allowedFieldIds", "deniedFieldIds"])) return null;
  const fieldPolicy = candidate.fieldPolicy as Record<string, unknown>;
  if (!isStringArray(fieldPolicy.allowedFieldIds) || !isStringArray(fieldPolicy.deniedFieldIds))
    return null;
  if (
    !isExactObject(candidate.contextLimits, [
      "maxEntities",
      "maxRelationships",
      "relationshipDepth",
      "maxFields",
      "maxContextBytes",
    ])
  )
    return null;
  const contextLimits = candidate.contextLimits as Record<string, unknown>;
  for (const [key, maximum] of Object.entries(MAX_PROJECTION_CONTEXT_LIMITS)) {
    const limit = contextLimits[key];
    if (
      typeof limit !== "number" ||
      !Number.isFinite(limit) ||
      !Number.isInteger(limit) ||
      limit < 0 ||
      limit > maximum
    )
      return null;
  }
  if (
    !isExactObject(candidate.interaction, [
      "materialSignal",
      "pendingProposalId",
      "canApprovePendingProposal",
    ])
  )
    return null;
  const interaction = candidate.interaction as Record<string, unknown>;
  if (
    typeof interaction.materialSignal !== "boolean" ||
    !isNullableString(interaction.pendingProposalId) ||
    typeof interaction.canApprovePendingProposal !== "boolean"
  )
    return null;

  return {
    roleIds: [...(candidate.roleIds as string[])],
    departmentIds: [...(candidate.departmentIds as string[])],
    industryId: candidate.industryId as string | null,
    policySnapshotId: candidate.policySnapshotId,
    activeEntityId: candidate.activeEntityId as string | null,
    activeWorkId: candidate.activeWorkId as string | null,
    permissions: [...(candidate.permissions as string[])],
    entitlements: [...(candidate.entitlements as string[])],
    effectiveCapabilities: [...(candidate.effectiveCapabilities as string[])],
    fieldPolicy: {
      allowedFieldIds: [...(fieldPolicy.allowedFieldIds as string[])],
      deniedFieldIds: [...(fieldPolicy.deniedFieldIds as string[])],
    },
    contextLimits: {
      maxEntities: contextLimits.maxEntities as number,
      maxRelationships: contextLimits.maxRelationships as number,
      relationshipDepth: contextLimits.relationshipDepth as number,
      maxFields: contextLimits.maxFields as number,
      maxContextBytes: contextLimits.maxContextBytes as number,
    },
    interaction: {
      materialSignal: interaction.materialSignal,
      pendingProposalId: interaction.pendingProposalId as string | null,
      canApprovePendingProposal: interaction.canApprovePendingProposal,
    },
    executableBindings: [...(candidate.executableBindings as string[])],
  };
}

function isExactObject(value: unknown, keys: readonly string[]): value is Record<string, unknown> {
  return (
    !!value &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    JSON.stringify(Object.keys(value).sort()) === JSON.stringify([...keys].sort())
  );
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function isNullableString(value: unknown): value is string | null {
  return value === null || typeof value === "string";
}

export function createExplicitProjectionPolicyOverlay(
  manifest: ProjectionManifest
): ProjectionPolicyOverlay {
  return {
    views: Object.fromEntries(
      EXPLICIT_PROJECTION_POLICY_VIEW_IDS[manifest.id].map((viewId) => [
        viewId,
        {
          requiredPermissions: ["work:read"],
          requiredEntitlements: [`${manifest.id}-workbench`],
          requiredCapabilities: [`${manifest.id}.*`],
          roleRules: [...EXPLICIT_PROJECTION_ROLE_RULES[manifest.id]],
          departmentRules: [manifest.id],
          industryScope: "all_authenticated" as const,
          contextRequirement: "none" as const,
        },
      ])
    ),
  };
}

export const EXPLICIT_PROJECTION_POLICY_VIEW_IDS = {
  founder: [
    "company-overview",
    "founder-ops",
    "strategic-hub",
    "strategy-leadership",
    "strategic-priorities",
    "revenue",
    "pipeline-overview",
    "command-center",
    "metrics",
    "analytics",
    "agent-activity",
    "cockpit",
    "business-intelligence",
    "operations-center",
    "company-health",
    "decisions",
    "commitments",
    "risks",
    "initiatives",
  ],
  sales: [
    "dashboard",
    "pipeline",
    "deals",
    "accounts",
    "contacts",
    "leads",
    "activities",
    "sequences",
    "forecast",
    "opportunities",
    "playbooks",
    "analytics",
    "sales-hub",
    "clients",
    "client-detail",
  ],
  cs: [
    "dashboard",
    "csm-accounts-hub",
    "intelligence-center",
    "portfolio",
    "account-health",
    "at-risk",
    "contacts",
    "renewals",
    "success-plans",
    "risk-matrix",
    "engagement-log",
    "meetings",
    "onboarding",
    "stakeholder-outcomes",
    "value-streams",
    "expansion",
    "satisfaction",
    "analytics",
    "account-360",
    "health",
    "qbrs",
    "accounts",
    "risk-register",
    "insights",
  ],
  marketing: [
    "dashboard",
    "campaigns",
    "leads",
    "email-studio",
    "social",
    "content",
    "website",
    "forms",
    "attribution",
    "audiences",
    "marketing-calendar",
    "launches",
    "analytics",
    "email",
    "blog",
  ],
  finance: [
    "dashboard",
    "revenue",
    "expenses",
    "invoices",
    "invoice-approvals",
    "budgets",
    "forecasting",
    "subscriptions",
    "payroll",
    "banking",
    "tax",
    "compliance",
    "reports",
    "budget",
  ],
  operations: [
    "dashboard",
    "operations-center",
    "command-center",
    "queues",
    "projects",
    "tasks",
    "workflows",
    "accounts",
    "clients",
    "crm",
    "calendar",
    "documents",
    "incidents",
    "integrations",
    "processes",
    "metrics",
    "analytics",
    "bizops-today",
    "governance",
    "data-sources",
  ],
  product: [
    "dashboard",
    "roadmap",
    "features",
    "feedback",
    "releases",
    "decisions",
    "analytics",
    "projects",
    "sprints",
    "tasks",
    "experiments",
  ],
  engineering: [
    "dashboard",
    "sprints",
    "tasks",
    "bugs",
    "incidents",
    "code-reviews",
    "deployments",
    "architecture",
    "projects",
    "connections",
    "capabilities",
    "data-flow",
    "runs",
    "logs",
    "analytics",
    "releases",
    "platform-health",
  ],
  "account-success": [
    "dashboard",
    "cs-today",
    "csm-accounts-hub",
    "intelligence-center",
    "accounts",
    "account-master",
    "account-health",
    "at-risk",
    "contacts",
    "account-team",
    "renewals",
    "success-plans",
    "risk-matrix",
    "risk-register",
    "engagement-log",
    "meetings",
    "initiatives",
    "strategic-objectives",
    "stakeholder-outcomes",
    "business-context",
    "projects",
    "tasks",
    "documents",
    "capabilities",
    "platform-health",
    "value-streams",
    "insights",
    "company-growth",
    "expansion",
    "calendar",
    "cs-accounts-hub",
    "cs-account-detail",
    "cs-contacts",
    "cs-meetings",
    "people-team",
    "task-manager",
    "strategic-account-success",
  ],
  "technical-account-success": [
    "dashboard",
    "accounts",
    "implementations",
    "integration-health",
    "api-portfolio",
    "technical-reviews",
    "escalations",
    "connectors",
    "inbox",
    "tasks",
    "memory",
    "account-detail",
    "implementation-health",
    "risks",
    "adoption",
    "milestones",
    "architecture",
    "success-plan",
  ],
  "business-intelligence": [
    "dashboard",
    "dashboards",
    "reports",
    "data-explorer",
    "data-sources",
    "metrics",
    "analytics",
    "command-center",
    "iq-hub",
    "forecast",
    "benchmarks",
    "insights",
    "cohorts",
    "executive-summary",
    "signal-explorer",
  ],
  campaigns: [
    "dashboard",
    "active-campaigns",
    "campaign-builder",
    "content-library",
    "email",
    "social",
    "audience",
    "forms",
    "attribution",
    "performance",
    "campaigns",
    "content",
    "audiences",
    "experiments",
    "analytics",
    "calendar",
    "assets",
    "approvals",
  ],
  "knowledge-management": [
    "dashboard",
    "knowledge-hub",
    "articles",
    "documents",
    "policies",
    "procedures",
    "taxonomy",
    "knowledge-home",
    "knowledge-base",
    "book-of-projects",
    "episodes",
    "decisions",
    "commitments",
    "learnings",
    "facts",
    "doctrine",
    "search",
    "triage",
    "activity",
  ],
  revops: [
    "dashboard",
    "pipeline",
    "forecast",
    "quota",
    "cohorts",
    "deals",
    "territories",
    "commissions",
    "capacity",
    "team",
    "metrics",
    "analytics",
    "pending-review",
    "decision-log",
    "funnel",
  ],
  support: [
    "dashboard",
    "tickets",
    "customers",
    "knowledge",
    "sla-tracker",
    "satisfaction",
    "escalations",
    "analytics",
    "csat",
    "sla",
    "sessions",
  ],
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
    "brand-home",
    "brand-system",
    "logo-system",
    "colors",
    "typography",
    "asset-library",
    "requests",
    "approvals",
    "usage",
  ],
  "book-of-records": [
    "dashboard",
    "entities",
    "projects",
    "episodes",
    "decisions",
    "learnings",
    "audit-trail",
    "lineage",
    "snapshots",
    "reconciliation",
    "compliance",
    "overview",
    "commitments",
    "facts",
    "doctrines",
    "patterns",
    "evolution",
    "triage",
    "entity-links",
    "governance",
  ],
  ops: [
    "dashboard",
    "systems",
    "incidents",
    "security",
    "devices",
    "network",
    "certificates",
    "licenses",
    "software",
    "access",
    "vendors",
    "requests",
    "runbooks",
    "on-call",
    "audits",
    "data-flow",
    "analytics",
    "command-center",
    "platform-health",
    "vulnerabilities",
    "admin",
    "settings",
    "deployments",
    "observability",
    "changes",
    "release-control",
  ],
} as const;

const EXPLICIT_PROJECTION_ROLE_RULES = {
  founder: ["founder", "executive", "ceo", "coo"],
  sales: ["sales", "ae", "sdr", "sales-manager", "vp-sales"],
  cs: ["cs", "csm", "cs-manager", "vp-cs"],
  marketing: ["marketing", "content", "demand-gen", "vp-marketing", "cmo"],
  finance: ["finance", "controller", "cfo", "accounting"],
  operations: ["operations", "ops-manager", "project-manager", "coo"],
  product: ["product", "pm", "vp-product", "cpo"],
  engineering: ["engineering", "developer", "sre", "vp-engineering", "cto"],
  "account-success": ["account-success", "csm", "strategic-csm", "cs-manager", "vp-cs"],
  "technical-account-success": ["technical-account-success", "tam", "solutions-engineer"],
  "business-intelligence": ["bi", "data-analyst", "data-engineer"],
  campaigns: ["campaigns", "demand-gen", "marketing"],
  "knowledge-management": ["knowledge-management", "technical-writer", "documentation"],
  revops: ["revops", "sales-ops", "revenue-ops"],
  support: ["support", "support-agent", "support-manager"],
  brandstore: ["brand", "marketing", "design", "creative"],
  "book-of-records": ["admin", "data-steward", "compliance", "governance"],
  ops: ["ops", "sre", "devops", "infrastructure", "it-admin"],
} as const;

/**
 * Adapter over the existing PR #128/#130 inventory. It validates the shape and
 * passes the original view/binding arrays through; it does not maintain a
 * second host or view catalogue.
 */
const projectionManifestSource: ProjectionManifestSource = {
  resolveProjectionId(hostname) {
    if (!hostname.endsWith(".spineworkspace.com")) return null;
    const subdomain = hostname.slice(0, -".spineworkspace.com".length);
    if (!subdomain || subdomain.includes(".")) return null;
    return HOST_TO_PROJECTION[subdomain] ?? null;
  },
  getProjection(projectionId) {
    return adaptRegistryProjection(
      projectionId,
      PROJECTION_REGISTRY,
      EXPLICIT_PROJECTION_POLICY_VIEW_IDS
    );
  },
};

export function adaptRegistryProjection(
  projectionId: string,
  registry: Record<string, ProjectionManifest>,
  coverage: Record<string, readonly string[]>
): ProjectionSourceManifest | null {
  const registryIds = Object.keys(registry).sort();
  const policyIds = Object.keys(coverage).sort();
  if (JSON.stringify(registryIds) !== JSON.stringify(policyIds)) return null;
  for (const id of registryIds) {
    const live = registry[id].views.map((view) => view.id).sort();
    const explicit = [...(coverage[id] ?? [])].sort();
    if (
      new Set(explicit).size !== explicit.length ||
      JSON.stringify(live) !== JSON.stringify(explicit)
    ) {
      return null;
    }
  }
  const manifest = registry[projectionId] ?? null;
  return manifest
    ? adaptProjectionManifest(manifest, createExplicitProjectionPolicyOverlay(manifest))
    : null;
}

function getEngine(env: Env): ProjectionEngine {
  return new ProjectionEngine(env, projectionManifestSource);
}

/** Route /api/v1/projections/* after Gateway authentication has completed. */
export async function routeProjectionRequest(
  request: Request,
  env: Env,
  authenticated?: AuthenticatedProjectionContext
): Promise<Response> {
  if (!authenticated) {
    return json({ error: "AUTHENTICATED_CONTEXT_REQUIRED" }, 401);
  }

  const url = new URL(request.url);
  const path = url.pathname.replace("/api/v1/projections", "");
  const requestedViewPath = url.searchParams.get("view") ?? "";
  const projectionRequest = buildProjectionRequest(authenticated, requestedViewPath);
  const authority = toProfileAuthority(authenticated);
  const engine = getEngine(env);

  try {
    if (path === "/profile" || path === "/profile/") {
      const profile = engine.resolveProfile(projectionRequest, authority);
      return json({ profile }, profile.status === "unconfigured" ? 404 : 200);
    }

    if (path === "/morning-context" || path === "/morning-context/") {
      const result = await engine.morningContext(projectionRequest);
      return json(result);
    }

    if (path.startsWith("/entity360/")) {
      const entityId = path.replace("/entity360/", "").replace(/\/$/, "");
      if (!entityId) return json({ error: "Missing entity ID" }, 400);
      const result = await engine.entity360({ ...projectionRequest, entityId });
      return json(result);
    }

    if (path === "/inbox" || path === "/inbox/") {
      const result = await engine.inbox(projectionRequest);
      return json(result);
    }

    if (path.startsWith("/compose/") || path.startsWith("/department/")) {
      const requestedDepartment = path.replace(/^\/(compose|department)\//, "").replace(/\/$/, "");
      if (!requestedDepartment) return json({ error: "Missing department" }, 400);
      if (!matchesTrustedDepartment(requestedDepartment, authenticated.departmentIds)) {
        return json({ error: "DEPARTMENT_NOT_PERMITTED" }, 403);
      }
      const result = await engine.compose(projectionRequest, authority);
      return json(result);
    }

    if (path === "/governance/board" || path === "/governance/board/") {
      const result = await engine.compose(projectionRequest, authority);
      return json({
        governance: result.workbench.governance,
        capabilities: result.workbench.capabilities,
        readiness: result.workbench.readiness,
        profile: result.workbench.profile,
        generatedAt: new Date().toISOString(),
      });
    }

    return json({ error: "Unknown projection" }, 404);
  } catch (error) {
    if (error instanceof ProjectionCompositionError) {
      return projectionCompositionErrorResponse(error);
    }
    console.error(`[projections] Engine error on ${path}:`, error);
    return json({ error: "Projection failed", detail: String(error) }, 500);
  }
}

function projectionCompositionErrorResponse(error: ProjectionCompositionError): Response {
  const statusByCode: Record<ProjectionCompositionError["code"], number> = {
    PROJECTION_AUTHORITY_REQUIRED: 401,
    PROJECTION_UNCONFIGURED: 404,
    PROJECTION_SHARED_SURFACE: 404,
    PROJECTION_INVALID_VIEW: 400,
    PROJECTION_FORBIDDEN_VIEW: 403,
    PROJECTION_CONTEXT_BUDGET_EXCEEDED: 413,
  };
  return json(
    {
      error: error.code,
      ...(error.profile && error.code !== "PROJECTION_CONTEXT_BUDGET_EXCEEDED"
        ? { profile: error.profile }
        : {}),
    },
    statusByCode[error.code]
  );
}

function buildProjectionRequest(
  authenticated: AuthenticatedProjectionContext,
  requestedViewPath: string
): ProjectionRequest {
  return {
    tenantId: authenticated.tenantId,
    workspaceId: authenticated.workspaceId,
    principalId: authenticated.principalId,
    hostname: authenticated.hostname,
    roleIds: [...authenticated.roleIds],
    departmentIds: [...authenticated.departmentIds],
    industryId: authenticated.industryId,
    activeEntityId: authenticated.activeEntityId ?? null,
    activeWorkId: authenticated.activeWorkId ?? null,
    policySnapshotId: authenticated.policySnapshotId,
    requestedViewPath,
  };
}

function toProfileAuthority(authenticated: AuthenticatedProjectionContext) {
  return {
    permissions: [...authenticated.permissions],
    entitlements: [...authenticated.entitlements],
    effectiveCapabilities: [...authenticated.effectiveCapabilities],
    fieldPolicy: {
      allowedFieldIds: [...authenticated.fieldPolicy.allowedFieldIds],
      deniedFieldIds: [...authenticated.fieldPolicy.deniedFieldIds],
    },
    contextLimits: { ...authenticated.contextLimits },
    interaction: { ...authenticated.interaction },
    executableBindings: [...authenticated.executableBindings],
  };
}

export function adaptProjectionManifest(
  manifest: ProjectionManifest | null,
  overlay?: ProjectionPolicyOverlay
): ProjectionSourceManifest | null {
  if (!manifest || !overlay || !Array.isArray(manifest.views)) return null;
  if (manifest.views.some((view) => !view.id || !view.path || !view.kind || !view.entity)) {
    return null;
  }
  if (manifest.views.some((view) => !overlay.views[view.id])) return null;
  if (manifest.views.some((view) => !isProjectionViewPolicy(overlay.views[view.id]))) return null;
  return {
    ...manifest,
    views: manifest.views.map((view) => {
      const policy = overlay.views[view.id];
      return {
        ...view,
        requiredPermissions: [...policy.requiredPermissions],
        requiredEntitlements: [...policy.requiredEntitlements],
        requiredCapabilities: [...policy.requiredCapabilities],
        roleRules: [...policy.roleRules],
        departmentRules: [...policy.departmentRules],
        industryRules: [],
        contextRequirement: policy.contextRequirement,
      };
    }),
  } as ProjectionSourceManifest;
}

function isProjectionViewPolicy(value: unknown): value is ProjectionViewPolicy {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const candidate = value as Record<string, unknown>;
  if (
    !isExactObject(candidate, [
      "requiredPermissions",
      "requiredEntitlements",
      "requiredCapabilities",
      "roleRules",
      "departmentRules",
      "industryScope",
      "contextRequirement",
    ])
  )
    return false;
  for (const key of [
    "requiredPermissions",
    "requiredEntitlements",
    "requiredCapabilities",
    "roleRules",
    "departmentRules",
  ]) {
    if (!isStringArray(candidate[key]) || (candidate[key] as string[]).length === 0) return false;
  }
  return (
    candidate.industryScope === "all_authenticated" &&
    ["none", "active_entity", "active_work"].includes(candidate.contextRequirement as string)
  );
}

function matchesTrustedDepartment(requested: string, trusted: readonly string[]): boolean {
  const normalized = requested.trim().toLowerCase().replaceAll("_", "-");
  return trusted.some(
    (department) => department.trim().toLowerCase().replaceAll("_", "-") === normalized
  );
}

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, x-correlation-id",
    },
  });
}
