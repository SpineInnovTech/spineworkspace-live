#!/usr/bin/env node
/**
 * Lightweight local gateway mock for Cloud Agent development.
 * Mirrors projection profile/compose routes used by apps/web without wrangler.
 * Agentic Skills/Agents/Workflows are projected from `.cursor/agentic-bindings.json`
 * (extracted from apps/web projection-registry work manifests).
 */
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fixtureIdentity, updateFixtureProfile } from "./mock-workspace-identity.mjs";
import { handlePlatformConsoleRoute } from "./mock-platform-console.mjs";
import { handleConfigurationLifecycleRoute } from "./mock-configuration-lifecycle.mjs";

const PORT = Number(process.env.IW_MOCK_GATEWAY_PORT ?? 8786);
const HOST = process.env.IW_MOCK_GATEWAY_HOST ?? "127.0.0.1";
const HERE = dirname(fileURLToPath(import.meta.url));

/** @type {Record<string, { skills?: any[]; agents?: any[]; workflows?: any[] }>} */
let AGENTIC_BY_PROJECTION = {};
try {
  AGENTIC_BY_PROJECTION = JSON.parse(
    readFileSync(join(HERE, "agentic-bindings.json"), "utf8")
  );
} catch {
  AGENTIC_BY_PROJECTION = {};
}

/** @type {Map<string, { capabilityId: string, status: string, projectionId?: string, label?: string }>} */
const CAPABILITY_PLANS = new Map();

/** @type {{ capabilityId: string, planId: string, projectionId: string, reconciledAt: string }[]} */
const RECONCILED_CLOSURES = [];

const GOVERNED_PROXY_BASE = (
  process.env.IW_GOVERNED_GATEWAY_URL ||
  process.env.GOVERNED_PLAYWRIGHT_GATEWAY_URL ||
  ""
).replace(/\/$/, "");
const GOVERNED_SALESFORCE_CAPABILITY = "salesforce.account.update";

/** @type {boolean | null} */
let governedProxyHealthy = null;
let governedProxyCheckedAt = 0;

async function governedGatewayReachable() {
  if (!GOVERNED_PROXY_BASE) return false;
  const now = Date.now();
  if (governedProxyHealthy !== null && now - governedProxyCheckedAt < 5_000) {
    return governedProxyHealthy;
  }
  try {
    const response = await fetch(`${GOVERNED_PROXY_BASE}/health`, {
      signal: AbortSignal.timeout(800),
    });
    governedProxyHealthy = response.ok;
  } catch {
    governedProxyHealthy = false;
  }
  governedProxyCheckedAt = now;
  return governedProxyHealthy;
}

async function shouldProxySalesforceWorkbench(capabilityId) {
  return capabilityId === GOVERNED_SALESFORCE_CAPABILITY && (await governedGatewayReachable());
}

/**
 * @param {import("node:http").IncomingMessage} req
 * @param {import("node:http").ServerResponse} res
 * @param {string} pathname
 * @param {string} search
 * @param {string} bodyText
 */
async function forwardWorkbenchToGovernedGateway(req, res, pathname, search, bodyText) {
  const target = `${GOVERNED_PROXY_BASE}${pathname}${search}`;
  const headers = {
    "Content-Type": req.headers["content-type"] ?? "application/json",
  };
  if (req.headers.authorization) {
    headers.Authorization = req.headers.authorization;
  }
  const response = await fetch(target, {
    method: req.method,
    headers,
    body: bodyText || undefined,
    signal: AbortSignal.timeout(30_000),
  });
  const text = await response.text();
  let payload = {};
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = { message: text };
    }
  }
  json(res, response.status, payload);
  return payload;
}

const DEFAULT_TWIN_CONTROLS = [
  { id: "ask-twin", label: "Ask your Twin", visible: true, enabled: true },
  { id: "assign-twin", label: "Assign your Twin", visible: true, enabled: true },
  { id: "approve-twin-action", label: "Approve Twin's Action", visible: true, enabled: true },
];

function agenticFor(projectionId) {
  const hit =
    AGENTIC_BY_PROJECTION[projectionId] ??
    AGENTIC_BY_PROJECTION[projectionId?.replace(/-/g, "")] ??
    {};
  return {
    skills: hit.skills ?? [],
    agents: hit.agents ?? [],
    workflows: hit.workflows ?? [],
  };
}

const VIEW_PROFILES = {
  "account-360": {
    projectionId: "account-success", department: "account-success", domain: "ACCOUNT_SUCCESS",
    view: { id: "account-360", label: "Account 360", path: "account-360", kind: "canvas", entity: "account", description: "Authorized account context" },
  },
  leads: {
    projectionId: "sales", department: "sales", domain: "REVENUE",
    view: { id: "leads", label: "Leads", path: "leads", kind: "table", entity: "lead", description: "Authorized Sales leads" },
  },
  tickets: {
    projectionId: "support",
    department: "support",
    domain: "SERVICE",
    view: {
      id: "tickets",
      label: "Tickets",
      path: "tickets",
      kind: "table",
      entity: "ticket",
      description: "Support tickets",
    },
  },
  dashboard: {
    projectionId: "sales",
    department: "sales",
    domain: "REVENUE",
    view: {
      id: "dashboard",
      label: "Dashboard",
      path: "dashboard",
      kind: "dashboard",
      entity: "deal",
      description: "Sales dashboard",
    },
  },
  // Focus Work L1 surfaces (content + TAS) for Cloud Agent visual/guidelines QA.
  articles: {
    projectionId: "content",
    department: "content",
    domain: "REVENUE",
    view: {
      id: "articles",
      label: "Articles",
      path: "articles",
      kind: "table",
      entity: "content_asset",
      description: "Content articles library",
    },
  },
  calendar: {
    projectionId: "content",
    department: "content",
    domain: "REVENUE",
    view: {
      id: "calendar",
      label: "Content calendar",
      path: "calendar",
      kind: "calendar",
      entity: "content_asset",
      description: "Content publish calendar",
    },
  },
  accounts: {
    projectionId: "technical-account-success",
    department: "technical-account-success",
    domain: "ACCOUNT_SUCCESS",
    view: {
      id: "accounts",
      label: "Accounts",
      path: "accounts",
      kind: "table",
      entity: "account",
      description: "Technical account portfolio",
    },
  },
  "integration-health": {
    projectionId: "technical-account-success",
    department: "technical-account-success",
    domain: "ACCOUNT_SUCCESS",
    view: {
      id: "integration-health",
      label: "Integration health",
      path: "integration-health",
      kind: "table",
      entity: "account",
      description: "Technical integration health",
    },
  },
  escalations: {
    projectionId: "technical-account-success",
    department: "technical-account-success",
    domain: "ACCOUNT_SUCCESS",
    view: {
      id: "escalations",
      label: "Technical escalations",
      path: "escalations",
      kind: "table",
      entity: "account",
      description: "Technical escalations",
    },
  },
  "cs-accounts-hub": {
    projectionId: "account-success",
    department: "account-success",
    domain: "ACCOUNT_SUCCESS",
    view: {
      id: "cs-accounts-hub",
      label: "CS Accounts Hub",
      path: "cs-accounts-hub",
      kind: "table",
      entity: "account",
      description: "CS portfolio hub",
    },
  },
  cockpit: {
    projectionId: "bizops",
    department: "bizops",
    domain: "OPERATIONS",
    view: {
      id: "cockpit",
      label: "Operations Cockpit",
      path: "cockpit",
      kind: "dashboard",
      entity: "company",
      description: "BizOps executive cockpit",
    },
  },
};

function corsHeaders() {
  return {
    "access-control-allow-origin": "*",
    "access-control-allow-methods": "GET,POST,PUT,PATCH,OPTIONS",
    "access-control-allow-headers": "authorization,content-type,x-correlation-id",
  };
}

function json(res, status, body) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(payload),
    ...corsHeaders(),
  });
  res.end(payload);
}

function profileForView(viewPath, projectionOverride = null, identity = null) {
  const entry = VIEW_PROFILES[viewPath] ?? {
    projectionId: projectionOverride ?? "support",
    department: projectionOverride ?? "support",
    domain: "WORK",
    view: {
      id: viewPath,
      label: viewPath,
      path: viewPath,
      kind: "dashboard",
      entity: "account",
      description: `${viewPath} work view`,
    },
  };
  const projectionId = projectionOverride ?? entry.projectionId;
  const agentic = agenticFor(projectionId);
  const stamp = new Date().toISOString();
  const view =
    projectionOverride && projectionOverride !== entry.projectionId
      ? {
          ...entry.view,
          // Keep requested view path; department/domain follow the compose host.
        }
      : entry.view;
  const demoNorthwindId = "demo-uat-acme-acct-northwind";
  // The governed harness owns a different focused account than the general demo.
  const governedIdentity = identity?.tenant_id === "tenant-a" && identity?.user.id === "act_rep";
  const activeEntityId =
    projectionId === "account-success" && view.entity === "account"
      ? governedIdentity ? "spine-acme" : demoNorthwindId
      : null;
  return {
    status: "configured",
    projectionId,
    dimensions: {
      tenantId: identity?.tenant_id ?? "tenant-demo",
      workspaceId: identity?.workspace_id ?? "workspace-tenant-demo",
      principalId: identity?.user.id ?? "principal-demo",
      hostname: `${projectionId}.spineworkspace.com`,
      roleIds: [projectionId, "support-agent"],
      departmentIds: [projectionId, entry.department],
      industryId: "saas",
      activeEntityId,
      activeWorkId: activeEntityId && !governedIdentity ? "demo-uat-acme-work-renewal-save" : null,
      policySnapshotId: "policy-demo",
    },
    navigation: {
      common: [],
      work: [view],
      ecosystem: [],
      platform: [
        {
          id: "memory-continuity",
          label: "Memory & Continuity",
          href: "/platform/memory-continuity",
          group: "platform",
        },
      ],
    },
    selectedView: view,
    fieldVisibility: [],
    contextLimits: {
      maxEntities: 10,
      maxRelationships: 10,
      relationshipDepth: 1,
      maxFields: 20,
      maxContextBytes: 131072,
    },
    capabilities: ["*"],
    skills: agentic.skills,
    agents: agentic.agents,
    workflows: agentic.workflows,
    pipelines: [],
    interactionPolicy: {
      placement: "contextual",
      globalSticky: false,
      twinState: agentic.skills.length > 0 ? "silent" : "silent",
      controls: DEFAULT_TWIN_CONTROLS,
    },
    _mock: {
      composedAt: stamp,
      department: projectionId,
      domain: entry.domain,
      agentic_source: "agentic-bindings.json",
    },
  };
}

/** Canonical-shaped rows for local Customer Zero spine reads (not production truth). */
const MOCK_SPINE_SEED = {
  tenant_id: "tenant-demo",
  kpis: [
    {
      kpi_id: "kpi-mock-1",
      metric_name: "Net revenue retention",
      metric_key: "nrr",
      domain: "Sales",
      value: 108,
      unit: "percent",
      direction: "higher_is_better",
      status: "on_track",
      updated_at: new Date().toISOString(),
    },
  ],
  signals: [
    {
      signal_id: "sig-mock-1",
      signal_type: "renewal_risk",
      severity: "high",
      status: "active",
      domain: "Sales",
      metadata: { title: "Renewal attention needed" },
      last_seen_at: new Date().toISOString(),
    },
  ],
  work: [
    {
      work_id: "work-mock-task-1",
      title: "Confirm renewal owner",
      status: "in_progress",
      work_type: "task",
      priority: "urgent",
      objective: "Owner must be named before the renewal moves.",
      due_at: "2026-10-03T00:00:00.000Z",
      owner_id: "principal-demo",
      next_action: "Ask the account owner.",
      department: "Sales",
      updated_at: new Date().toISOString(),
    },
    {
      work_id: "work-mock-queue-1",
      title: "Waiting on legal review",
      status: "waiting_approval",
      work_type: "work",
      priority: "medium",
      objective: "Contract redlines pending legal.",
      owner_id: "principal-demo",
      department: "Legal",
      updated_at: new Date().toISOString(),
    },
  ],
};

/** Mutable in-memory store — PATCH /api/v1/spine/work/:id updates survive reload reads. */
const MOCK_SPINE = structuredClone(MOCK_SPINE_SEED);

function patchSpineWork(workId, patchBody, authHeader) {
  if (authHeader === "Bearer denied-token") {
    return { status: 403, body: { error: "projection_not_authorized" } };
  }
  const item = MOCK_SPINE.work.find((w) => w.work_id === workId);
  if (!item) {
    return { status: 404, body: { error: "work_not_found", work_id: workId } };
  }
  if (patchBody?.status && typeof patchBody.status === "string") {
    item.status = patchBody.status;
    item.updated_at = new Date().toISOString();
  }
  return {
    status: 200,
    body: { success: true, tenant_id: MOCK_SPINE.tenant_id, work: { ...item } },
  };
}

/** Demo goals slice — mirrors scripts/uat/seed-demo-tenant.ts fixture labels (local spine fabric). */
function mockGoalsContextPayload(tenantId, accountId) {
  const stamp = new Date().toISOString();
  const northwindId = "demo-uat-acme-acct-northwind";
  const evaluations = [
    {
      evaluation_id: "demo-uat-acme-eval-grr",
      goal_id: "demo-uat-acme-goal-grr",
      goal_title: "Hold gross revenue retention at 92%+ this half (DEMO)",
      account_id: northwindId,
      result: "at_risk",
      progress: 0.875,
      explanation: "GRR at 87.5% vs 92% target — seeded demo fixture.",
      evaluated_at: stamp,
    },
  ];
  const filtered =
    accountId && accountId !== northwindId
      ? evaluations.filter((e) => e.account_id === accountId)
      : evaluations;
  return {
    tenant_id: tenantId,
    operating_profile_ref: {
      profile_id: `opp_${tenantId}_v1`,
      version: 1,
      primary_category: "product",
      active_categories: ["product"],
    },
    evaluations: filtered,
    coverage_note:
      filtered.length === 0
        ? "No goal evaluations for this account in the mock demo fixture."
        : "Mock gateway demo spine — not production truth.",
  };
}

function mockOrganizationProfilePayload(tenantId) {
  return {
    tenant_id: tenantId,
    profile: {
      profile_id: `opp_${tenantId}_v1`,
      tenant_id: tenantId,
      version: 1,
      primary_category: "product",
      active_categories: ["product"],
      industry: "saas",
      offering_label: "SpineWorkspace (demo)",
      lifecycle_state: "active",
    },
  };
}

function mockGoalsCanvasSlice() {
  const stamp = new Date().toISOString();
  return {
    contract_version: "goals-canvas.v1",
    operating_profile_ref: {
      profile_id: "opp_tenant-demo_v1",
      version: 1,
      primary_category: "product",
      active_categories: ["product"],
    },
    evaluations: [
      {
        evaluation_id: "demo-uat-acme-eval-grr",
        goal_id: "demo-uat-acme-goal-grr",
        goal_title: "Hold gross revenue retention at 92%+ this half (DEMO)",
        account_id: "demo-uat-acme-acct-northwind",
        result: "at_risk",
        progress: 0.875,
        explanation: "GRR at 87.5% vs 92% target — seeded demo fixture.",
        evaluated_at: stamp,
      },
    ],
    coverage_explanation: "Mock gateway demo spine — not production truth.",
  };
}

/** Minimal ActiveContextBundle for parseActiveContextBundle (apps/web). */
function mockActiveContextBundle({ entityId, entityType, projectionId, viewId, route, identity }) {
  const stamp = new Date().toISOString();
  const uncertainty = {
    code: "demo_fixture",
    summary: "Mock context assembly for local first-host run.",
    sourceRefs: ["uat_seed:demo-uat-acme"],
  };
  const anchor = {
    canonicalId: entityId,
    canonicalType: entityType,
    lifecycleState: "active",
    externalIdentities: [{ source: "uat_seed", externalId: entityId }],
    provenance: [{ sourceRef: `uat_seed:${entityId}`, observedAt: stamp }],
    freshness: 0.9,
    evidence: [
      {
        sourceRef: `uat_seed:${entityId}`,
        observedAt: stamp,
        summary: "Seeded account-success demo row.",
      },
    ],
    knownRelationships: [],
    unresolvedLinks: [],
    uncertainties: [uncertainty],
  };
  return {
    contextId: `context-${entityId}`,
    tenantId: identity.tenant_id,
    principal: {
      principalId: identity.user.id,
      sessionId: "mock-session",
      workspaceId: identity.workspace_id,
      roles: ["account-success"],
      permissions: ["context:read"],
    },
    projection: {
      projectionId,
      viewId,
      requestedScopes: ["entity", "evidence", "capabilities"],
      relationshipTraversal: { requested: 1, applied: 1, maximum: 2 },
    },
    selection: { entityId, entityType, fields: {} },
    entityContext: {
      anchor,
      resolvedRelatedEntities: [],
      coverage: 0.75,
      freshness: 0.9,
      confidence: 0.85,
      evidence: anchor.evidence,
      provenance: anchor.provenance,
      knownRelationships: [],
      unresolvedLinks: [],
      uncertainties: [uncertainty],
    },
    entity360: null,
    formation: {
      state: "partial",
      anchorEntityId: entityId,
      resolvedRelatedEntityCount: 0,
      requiredRelationshipGroups: [],
      satisfiedRelationshipGroups: [],
      missingRelationshipGroups: [],
      requiredRelationshipClasses: [],
      satisfiedRelationshipClasses: [],
      missingRelationshipClasses: [],
      unresolvedLinks: [],
      uncertainties: [uncertainty],
      coverage: 0.75,
      freshness: 0.9,
      confidence: 0.85,
      evidenceCount: 1,
      evaluatedAt: stamp,
      policyVersion: "formation.v1",
    },
    knowledge: { items: [], completeness: "partial", missingSources: [] },
    memory: { session: [], user: [], work: [], entity: [], organization: [] },
    evidence: {
      items: [
        {
          evidenceId: "evidence-demo-1",
          sourceRef: `uat_seed:${entityId}`,
          observedAt: stamp,
          freshness: "recent",
          authority: "canonical",
          summary: "Demo evidence artifact (R2 stub — local mock).",
          redacted: false,
        },
      ],
      aiOutputs: [],
    },
    capabilities: [
      {
        capabilityId: "crm.account.read",
        allowed: true,
        reason: "Demo host capability.",
        requiresApproval: false,
      },
    ],
    policy: {
      policyId: "policy-demo",
      version: "1",
      evaluatedAt: stamp,
      maximumRelationshipDepth: 2,
      redactedFields: [],
      allowDegradedEntity360: true,
      allowedScopes: ["entity", "evidence", "capabilities"],
    },
    freshness: {
      status: "recent",
      sources: [{ sourceRef: `uat_seed:${entityId}`, observedAt: stamp, status: "recent" }],
    },
    uncertainty: { items: [uncertainty], unresolvedLinkCount: 0 },
    returnState: {
      route,
      projectionId,
      selectionId: entityId,
      owner: { kind: "record", id: entityId },
    },
    assemblyIntent: { purpose: "workbench_view" },
    receipt: {
      configSha: null,
      configAuthority: "unknown",
      policyId: "policy-demo",
      policyVersion: "1",
      assembledAt: stamp,
      sourceRefs: [`uat_seed:${entityId}`],
    },
    goalsContext: mockGoalsCanvasSlice(),
    expiresAt: new Date(Date.now() + 3_600_000).toISOString(),
    composedAt: stamp,
  };
}

function mockCapabilityStatusLayers() {
  const layer = (extra = {}) => ({
    configured: true,
    healthy: true,
    latencyMs: 1,
    ...extra,
  });
  return {
    checkedAt: new Date().toISOString(),
    tenantId: "tenant-demo",
    layers: {
      spinePostgres: layer({ detail: { via: "mock-hyperdrive", tenantEntityCount: 3 } }),
      d1: layer(),
      kv: layer(),
      workersAi: layer({ detail: { model: "@cf/baai/bge-small-en-v1.5", dimensions: 384 } }),
      aiGateway: layer({ detail: { gatewayId: "mock-ai-gateway" } }),
      r2: layer({
        detail: {
          bucket: "integratewise-files-demo",
          note: "Mock local — simulates R2 enabled for first-host Account Success run.",
        },
      }),
    },
  };
}

function spineRows(pathname, searchParams, authHeader) {
  if (authHeader === "Bearer denied-token") {
    return { status: 403, body: { error: "projection_not_authorized" } };
  }
  const limit = Math.min(Number(searchParams.get("limit") ?? 50) || 50, 100);
  if (pathname === "/api/v1/spine/goals/context") {
    const tenantId = MOCK_SPINE.tenant_id;
    const accountId = searchParams.get("account_id")?.trim() || undefined;
    return { status: 200, body: mockGoalsContextPayload(tenantId, accountId) };
  }
  if (pathname === "/api/v1/spine/organization/profile") {
    return { status: 200, body: mockOrganizationProfilePayload(MOCK_SPINE.tenant_id) };
  }
  if (pathname === "/api/v1/spine/kpis") {
    const data = MOCK_SPINE.kpis.slice(0, limit);
    return { status: 200, body: { data, tenant_id: MOCK_SPINE.tenant_id, count: data.length } };
  }
  if (pathname === "/api/v1/spine/signals") {
    const data = MOCK_SPINE.signals.slice(0, limit);
    return { status: 200, body: { data, tenant_id: MOCK_SPINE.tenant_id, count: data.length } };
  }
  if (pathname === "/api/v1/spine/work") {
    const mine = searchParams.get("mine") === "true";
    let data = MOCK_SPINE.work;
    if (mine) {
      data = data.filter((w) => w.owner_id === "principal-demo");
    }
    data = data.slice(0, limit);
    return { status: 200, body: { data, tenant_id: MOCK_SPINE.tenant_id, count: data.length, mine } };
  }
  return null;
}

/** Matches apps/web `parseAuthorizedProjectionPayload` entity contract. */
function authorizedEntity(tenantId, partial) {
  const stamp = new Date().toISOString();
  const id = partial.id ?? `mock-${partial.entity_type ?? "entity"}-1`;
  return {
    id,
    entity_type: partial.entity_type ?? "account",
    name: partial.name ?? "Mock entity",
    status: partial.status ?? "active",
    metadata: partial.metadata ?? {},
    source_tool: partial.source_tool ?? "mock-gateway",
    source_id: partial.source_id ?? id,
    tenant_id: tenantId,
    created_at: partial.created_at ?? stamp,
    updated_at: partial.updated_at ?? stamp,
    ...partial,
  };
}

function mapAuthorizedEntities(tenantId, entityType, rows) {
  return rows.map((row) =>
    authorizedEntity(tenantId, {
      entity_type: entityType,
      ...row,
    })
  );
}

/** Authorized-shaped entity seeds per projection (mock gateway only — not production truth). */
function seedEntitiesForProfile(profile, { accountId = null } = {}) {
  const seedEntityType =
    profile.selectedView?.entity ||
    profile.work?.[0]?.entity ||
    "work_item";
  const projectionId = profile.projectionId;
  const tenantId = profile.dimensions?.tenantId ?? "tenant-demo";
  const seedId = accountId ?? `mock-${projectionId}-1`;

  if (
    (projectionId === "account-success" || projectionId === "technical-account-success") &&
    seedEntityType === "account"
  ) {
    const northwindId = "demo-uat-acme-acct-northwind";
    const focusId = accountId ?? profile.dimensions?.activeEntityId ?? northwindId;
    const focusName = focusId === "spine-acme" ? "Acme Corp" : "Northwind Logistics (DEMO)";
    return {
      account: mapAuthorizedEntities(tenantId, "account", [
        {
          id: focusId,
          account_id: focusId,
          account_name: focusName,
          name: focusName,
          segment: "Enterprise",
          industry: "SaaS",
          csm: "Demo CSM",
          arr: 184_000,
          health_score: 38,
          health_score_change: -4,
          industry_vertical: "SaaS",
          contract_type: "Annual",
          days_to_renewal: 21,
          status: "at_risk",
          renewal_date: new Date(Date.now() + 21 * 86_400_000).toISOString().slice(0, 10),
          last_touch: new Date().toISOString(),
          load_phase: "creamy",
          metadata: { is_demo: true, source: "uat_seed", risk: "high", load_phase: "creamy" },
        },
        {
          id: "demo-uat-acme-acct-globex",
          account_id: "demo-uat-acme-acct-globex",
          account_name: "Globex Retail (DEMO)",
          name: "Globex Retail (DEMO)",
          segment: "Mid-Market",
          industry: "Retail",
          arr: 92_000,
          health_score: 64,
          health_score_change: 2,
          industry_vertical: "Retail",
          contract_type: "Annual",
          days_to_renewal: 45,
          status: "watch",
          load_phase: "creamy",
          metadata: { is_demo: true, source: "uat_seed", load_phase: "creamy" },
        },
        {
          id: "demo-uat-acme-acct-initech",
          account_id: "demo-uat-acme-acct-initech",
          account_name: "Initech Health (DEMO)",
          name: "Initech Health (DEMO)",
          segment: "Enterprise",
          industry: "Healthcare",
          arr: 128_000,
          health_score: 86,
          health_score_change: 6,
          industry_vertical: "Healthcare",
          contract_type: "Annual",
          days_to_renewal: 90,
          status: "healthy",
          load_phase: "creamy",
          metadata: { is_demo: true, source: "uat_seed", load_phase: "creamy" },
        },
      ]),
    };
  }

  if (projectionId === "bizops" && profile.selectedView?.id === "cockpit") {
    return {
      company: mapAuthorizedEntities(tenantId, "company", [
        {
          id: seedId,
          name: "SpineWorkspace Customer Zero",
        },
      ]),
    };
  }

  const entities = {
    [seedEntityType]: mapAuthorizedEntities(tenantId, seedEntityType, [
      {
        id: seedId,
        name: accountId
          ? `Account ${accountId}`
          : `${profile.projectionId} focus entity`,
        metadata: {
          description: `Mock-authorized ${seedEntityType} for ${profile.projectionId} Canvas hydration`,
        },
      },
    ]),
  };
  if (accountId && seedEntityType !== "account") {
    entities.account = mapAuthorizedEntities(tenantId, "account", [
      {
        id: accountId,
        name: `Account ${accountId}`,
      },
    ]);
  }
  return entities;
}

function composePayload(profile, { workId = null, accountId = null } = {}) {
  const stamp = new Date().toISOString();
  const provenance = {
    spine_read_at: stamp,
    knowledge_read_at: stamp,
    signals_read_at: stamp,
    composed_at: stamp,
    projection_version: "1",
    source_tenants: [profile.dimensions.tenantId],
    entity_counts: accountId ? { account: 1 } : {},
    signal_counts: {},
    knowledge_topics: 0,
    compose_duration_ms: 1,
    cache_hits: [],
    cache_misses: [],
  };
  const knowledge = {
    topic_summaries: [],
    learnings: [],
    recent_conversations: [],
    embeddings_available: false,
  };
  // Cap-First Customer Zero: when live work/account ids are supplied, surface them
  // in twin context without authorized-integration-fixture synthesis.
  // Keep tenant/workspace identical to the profile response — authorityMatches
  // rejects compose envelopes that drift those dimensions.
  const tenantId = profile.dimensions?.tenantId ?? "tenant-demo";
  const liveEntities = accountId
    ? mapAuthorizedEntities(tenantId, "account", [
        {
          id: accountId,
          name: `Account ${accountId}`,
          source_tool: "managed:pipedrive-openapi",
          metadata: { ownership: "managed", fixture_used: false },
        },
      ])
    : [];
  if (profile.dimensions) {
    profile.dimensions.activeWorkId = workId ?? profile.dimensions.activeWorkId;
  }
  const entities = seedEntitiesForProfile(profile, { accountId });
  const seedEntityType =
    profile.selectedView?.entity ||
    profile.work?.[0]?.entity ||
    "work_item";
  const relationships = [];
  const reconciliationMemory = RECONCILED_CLOSURES.filter(
    (entry) => entry.projectionId === profile.projectionId
  ).map((entry) => ({
    id: `reconcile-${entry.planId}`,
    memory_type: "organization",
    content: `Governed capability reconciled: ${entry.capabilityId} (plan ${entry.planId})`,
    timestamp: entry.reconciledAt,
  }));
  return {
    workbench: {
      workspace_id: profile.dimensions.workspaceId,
      tenant_id: profile.dimensions.tenantId,
      projection_id: profile.projectionId,
      department: profile._mock.department,
      domain: profile._mock.domain,
      profile,
      entities,
      relationships,
      timeline: [],
      memory: [
        {
          id: `org-continuity-${profile.projectionId}`,
          memory_type: "organization",
          content: `Governed continuity for ${profile.projectionId}: keep Work + Canvas + Memory on one host.`,
          timestamp: stamp,
        },
        {
          id: `work-continuity-${profile.projectionId}`,
          memory_type: "work",
          content: workId
            ? `Active Work ${workId} is in the agentic sweep for this projection.`
            : `No active Work id — open a View to attach Work continuity.`,
          timestamp: stamp,
        },
        ...reconciliationMemory,
      ],
      knowledge,
      signals: [],
      capabilities: [],
      governance: [],
      actions: [],
      twinContext: {
        department: profile._mock.department,
        domain: profile._mock.domain,
        work_id: workId,
        account_id: accountId,
        entities: liveEntities,
        relationships: [],
        signals: [],
        memory: [],
        knowledge,
        recent_proposals: [],
        active_capabilities: [],
        governance_summary: [],
        capability_first: true,
        fixture_used: false,
      },
      readiness: {
        department: profile._mock.department,
        overall_score: 0,
        overall_state: "off",
        buckets: [],
        calculated_at: stamp,
      },
      provenance,
      composed_at: stamp,
      composed_by: "mock-gateway",
      projection_version: "1",
    },
    metadata: provenance,
  };
}

const server = createServer(async (req, res) => {
  let governedToken = null;
  if (GOVERNED_PROXY_BASE) {
    try { governedToken = readFileSync(join(HERE, ".governed-e2e-jwt"), "utf8").trim(); } catch { /* harness not ready */ }
  }
  const identity = fixtureIdentity(req.headers.authorization, governedToken);
  const url = new URL(req.url ?? "/", `http://${req.headers.host ?? "localhost"}`);

  if (req.method === "OPTIONS") {
    res.writeHead(204, corsHeaders());
    res.end();
    return;
  }

  if (url.pathname === "/health") {
    json(res, 200, { ok: true, service: "mock-gateway", port: PORT });
    return;
  }

  if (url.pathname === "/api/v1/projections/profile" && req.method === "GET") {
    const view = url.searchParams.get("view") ?? "tickets";
    const projectionHint = url.searchParams.get("projection");
    if (!identity?.tenant_id) { json(res, 401, { error: "authentication_required" }); return; }
    if (projectionHint && !identity.allowed_domains.includes(projectionHint)) { json(res, 403, { error: "projection_not_authorized" }); return; }
    if (!projectionHint && !VIEW_PROFILES[view]) {
      // The profile endpoint exists; its resolver returns invalid_view/200 for
      // an unknown view in a known projection (an upstream route404 is an outage).
      json(res, 200, { profile: { status: "invalid_view", projectionId: identity.work_profile?.projectionId ?? null, selectedView: null } }); return;
    }
    json(res, 200, { profile: profileForView(view, projectionHint, identity) });
    return;
  }

  const composeMatch = url.pathname.match(/^\/api\/v1\/projections\/compose\/([^/]+)$/);
  if (composeMatch && req.method === "GET") {
    const view = url.searchParams.get("view") ?? "dashboard";
    const projectionId = decodeURIComponent(composeMatch[1]);
    if (!identity?.tenant_id) { json(res, 401, { error: "authentication_required" }); return; }
    if (!identity.allowed_domains.includes(projectionId)) { json(res, 403, { error: "projection_not_authorized" }); return; }
    const profile = profileForView(view, projectionId, identity);
    json(
      res,
      200,
      composePayload(profile, {
        workId: url.searchParams.get("work_id"),
        accountId: url.searchParams.get("account_id"),
      })
    );
    return;
  }

  // Capability schemas/target are resolved by the actual governed harness.
  // Never invent an activated capability when that harness is unavailable.
  if (url.pathname === "/api/v1/workbench/capability-plans" && req.method === "GET") {
    if (!identity?.tenant_id || !identity.workspace_id) {
      json(res, 401, { error: "authentication_required" });
      return;
    }
    const capabilityId = url.searchParams.get("capabilityId");
    const viewId = url.searchParams.get("viewId");
    if (!capabilityId || !viewId || [...url.searchParams.keys()].some((key) =>
      !["capabilityId", "viewId", "entityId", "cursor"].includes(key) || url.searchParams.getAll(key).length !== 1)) {
      json(res, 400, { error: "invalid_request" });
      return;
    }
    // Only the actual governed fixture identity can read its signed D1 ledger.
    // Synthetic browser sessions never acquire authority by using this endpoint.
    if (identity.tenant_id === "tenant-a" && capabilityId === GOVERNED_SALESFORCE_CAPABILITY) {
      if (await governedGatewayReachable()) {
        await forwardWorkbenchToGovernedGateway(req, res, url.pathname, url.search, "");
      } else {
        json(res, 503, { error: "capability_authority_unavailable" });
      }
      return;
    }
    // Descriptor-only browser fixtures have no persisted execution authority.
    // Do not erase a previously staged legacy mock plan by claiming empty history.
    if ([...CAPABILITY_PLANS.values()].some((plan) => plan.capabilityId === capabilityId)) {
      json(res, 409, { error: "fixture_plan_history_unavailable" });
      return;
    }
    json(res, 200, {
      scope: { tenantId: identity.tenant_id, workspaceId: identity.workspace_id, principalId: identity.user.id },
      activeContext: { viewId, ...(url.searchParams.has("entityId") ? { entityId: url.searchParams.get("entityId") } : {}) },
      plans: [], truncated: false, nextCursor: null, fixture: true,
    });
    return;
  }

  if (url.pathname === "/api/v1/workbench/capabilities/resolve" && req.method === "POST") {
    if (!identity?.tenant_id) { json(res, 401, { error: "authentication_required" }); return; }
    let body = "";
    for await (const chunk of req) body += chunk;
    if (await governedGatewayReachable()) {
      await forwardWorkbenchToGovernedGateway(req, res, url.pathname, url.search, body);
      return;
    }
    json(res, 503, { error: "capability_authority_unavailable" });
    return;
  }

  // Governed propose path used by WorkRegionSlots BindingSlot (pending_approval).
  const invokeMatch = url.pathname.match(
    /^\/api\/v1\/workbench\/capabilities\/([^/]+)\/invoke$/
  );
  if (invokeMatch && req.method === "POST") {
    const authHeader = req.headers.authorization ?? "";
    if (authHeader === "Bearer denied-token") {
      json(res, 403, { error: "projection_not_authorized" });
      return;
    }
    let body = "";
    for await (const chunk of req) body += chunk;
    let parsed = {};
    try {
      parsed = JSON.parse(body || "{}");
    } catch {
      /* ignore */
    }
    const capabilityId = decodeURIComponent(invokeMatch[1]);
    if (await shouldProxySalesforceWorkbench(capabilityId)) {
      await forwardWorkbenchToGovernedGateway(
        req,
        res,
        url.pathname,
        url.search,
        body
      );
      return;
    }
    const planId = `wcp-mock-${Date.now()}`;
    const projectionHint =
      typeof parsed.input === "object" && parsed.input && "projectionId" in parsed.input
        ? String(parsed.input.projectionId)
        : "account-success";
    CAPABILITY_PLANS.set(planId, {
      capabilityId,
      status: "pending_approval",
      projectionId: projectionHint,
      label: capabilityId,
    });
    json(res, 201, {
      status: "pending_approval",
      capability_id: capabilityId,
      plan: {
        id: planId,
        capability_id: capabilityId,
        status: "pending_approval",
      },
      input: parsed.input ?? {},
      message: "Mock gateway — capability plan staged for governance approval",
    });
    return;
  }

  const approveMatch = url.pathname.match(
    /^\/api\/v1\/workbench\/capability-plans\/([^/]+)\/approve$/
  );
  if (approveMatch && req.method === "POST") {
    const authHeader = req.headers.authorization ?? "";
    if (authHeader === "Bearer denied-token") {
      json(res, 403, { error: "projection_not_authorized" });
      return;
    }
    let body = "";
    for await (const chunk of req) body += chunk;
    const planId = decodeURIComponent(approveMatch[1]);
    const plan = CAPABILITY_PLANS.get(planId);
    if (!plan && (await governedGatewayReachable())) {
      const payload = await forwardWorkbenchToGovernedGateway(
        req,
        res,
        url.pathname,
        url.search,
        body
      );
      if (
        payload &&
        (payload.reconciled === true ||
          payload.status === "reconciled" ||
          payload.verification?.state === "reconciled")
      ) {
        RECONCILED_CLOSURES.push({
          capabilityId: GOVERNED_SALESFORCE_CAPABILITY,
          planId,
          projectionId: "account-success",
          reconciledAt: new Date().toISOString(),
        });
      }
      return;
    }
    if (!plan) {
      json(res, 404, { error: "plan_not_found", plan_id: planId });
      return;
    }
    plan.status = "reconciled";
    const reconciledAt = new Date().toISOString();
    RECONCILED_CLOSURES.push({
      capabilityId: plan.capabilityId,
      planId,
      projectionId: plan.projectionId ?? "account-success",
      reconciledAt,
    });
    json(res, 200, {
      status: "reconciled",
      reconciled: true,
      plan_id: planId,
      verification: { state: "reconciled" },
      projection_invalidation: true,
      reconciled_at: reconciledAt,
    });
    return;
  }

  // Continuity return probe for C14 — same work_id across host/web surfaces
  if (url.pathname === "/api/v1/continuity/return" && req.method === "GET") {
    const workId = url.searchParams.get("work_id");
    const threadId = url.searchParams.get("continuity_thread_id");
    json(res, 200, {
      ok: Boolean(workId && threadId),
      tenant_id: "iw-customer-zero",
      work_id: workId,
      continuity_thread_id: threadId,
      host_web_match: Boolean(workId && threadId),
      fixture_used: false,
      checked_at: new Date().toISOString(),
    });
    return;
  }

  if (url.pathname === "/api/v1/tenants" && req.method === "POST") {
    json(res, 201, { id: "tenant-demo", slug: "tenant-demo", status: "active" });
    return;
  }

  if (url.pathname.startsWith("/api/v1/tenants/") && req.method === "PUT") {
    json(res, 200, { ok: true });
    return;
  }

  if (url.pathname === "/api/v1/connectors/catalog" && req.method === "GET") {
    json(res, 200, {
      connectors: [
        {
          id: "gmail",
          name: "Gmail",
          category: "comms",
          flowType: "oauth",
          connectionMethod: "nango",
          status: "available",
        },
        {
          id: "pipedrive-openapi",
          name: "Pipedrive",
          category: "crm",
          flowType: "oauth",
          connectionMethod: "nango",
          status: "available",
        },
      ],
      total: 2,
    });
    return;
  }

  if (url.pathname === "/api/v1/integrations/host-estate" && req.method === "GET") {
    // Capability-First: estate is authoritative only when hosts self-report.
    // Mock returns known adapters as not_reported — never synthesizes connectors.
    json(res, 200, {
      tenant_id: "iw-customer-zero",
      hosts: [
        { id: "chatgpt", kind: "llm_host", state: "not_reported" },
        { id: "claude", kind: "llm_host", state: "not_reported" },
        { id: "cursor", kind: "ide_host", state: "not_reported" },
        { id: "devin", kind: "agent_host", state: "not_reported" },
      ],
      note: "Mock gateway — submit host-estate-report/1 to mark hosts reported",
    });
    return;
  }

  if (url.pathname === "/api/v1/pipeline/v1/spine/signal/canonical" && req.method === "POST") {
    const authHeader = req.headers.authorization ?? "";
    if (authHeader === "Bearer denied-token") {
      json(res, 403, { error: "projection_not_authorized" });
      return;
    }
    let body = {};
    try {
      let raw = "";
      for await (const chunk of req) raw += chunk;
      body = raw ? JSON.parse(raw) : {};
    } catch {
      json(res, 400, { error: "invalid_json" });
      return;
    }
    const signal = body.signal;
    if (!signal?.signal_id || !signal?.signal_type || !signal?.severity) {
      json(res, 400, { error: "signal with signal_id, signal_type and severity required" });
      return;
    }
    const idx = MOCK_SPINE.signals.findIndex((s) => s.signal_id === signal.signal_id);
    const stamp = new Date().toISOString();
    const merged = {
      ...(idx >= 0 ? MOCK_SPINE.signals[idx] : {}),
      signal_id: signal.signal_id,
      signal_type: signal.signal_type,
      severity: signal.severity,
      domain: signal.domain ?? "Sales",
      status: signal.status ?? "active",
      metadata: signal.metadata ?? { title: "Signal" },
      last_seen_at: stamp,
    };
    if (idx >= 0) {
      MOCK_SPINE.signals[idx] = merged;
    } else {
      MOCK_SPINE.signals.push(merged);
    }
    json(res, 200, {
      success: true,
      signal_id: signal.signal_id,
      via: "signal-canonical-writer",
      tenant_id: MOCK_SPINE.tenant_id,
    });
    return;
  }

  if (url.pathname === "/api/v1/pipeline/v1/spine/work" && req.method === "POST") {
    const authHeader = req.headers.authorization ?? "";
    if (authHeader === "Bearer denied-token") {
      json(res, 403, { error: "projection_not_authorized" });
      return;
    }
    let body = {};
    try {
      let raw = "";
      for await (const chunk of req) raw += chunk;
      body = raw ? JSON.parse(raw) : {};
    } catch {
      json(res, 400, { error: "invalid_json" });
      return;
    }
    const work = body.work;
    if (!work?.work_id || !work?.work_type) {
      json(res, 400, { error: "work with work_id and work_type required" });
      return;
    }
    const idx = MOCK_SPINE.work.findIndex((w) => w.work_id === work.work_id);
    const stamp = new Date().toISOString();
    const merged = {
      ...(idx >= 0 ? MOCK_SPINE.work[idx] : {}),
      work_id: work.work_id,
      title: work.title ?? "Work",
      objective: work.objective ?? work.title ?? "",
      work_type: work.work_type,
      status: work.status ?? "ready",
      priority: work.priority ?? "medium",
      owner_id: work.owner_id ?? "principal-demo",
      department: work.context_contract?.department ?? work.department,
      updated_at: stamp,
    };
    if (idx >= 0) {
      MOCK_SPINE.work[idx] = merged;
    } else {
      MOCK_SPINE.work.push(merged);
    }
    json(res, 200, {
      success: true,
      work_id: work.work_id,
      chain_linked: false,
      tenant_id: MOCK_SPINE.tenant_id,
    });
    return;
  }

  const spineWorkPatch = url.pathname.match(/^\/api\/v1\/spine\/work\/([^/]+)$/);
  if (spineWorkPatch && req.method === "PATCH") {
    const authHeader = req.headers.authorization ?? "";
    let body = {};
    try {
      let raw = "";
      for await (const chunk of req) raw += chunk;
      body = raw ? JSON.parse(raw) : {};
    } catch {
      json(res, 400, { error: "invalid_json" });
      return;
    }
    const hit = patchSpineWork(decodeURIComponent(spineWorkPatch[1]), body, authHeader);
    json(res, hit.status, hit.body);
    return;
  }

  if (
    (url.pathname === "/api/v1/spine/kpis" ||
      url.pathname === "/api/v1/spine/signals" ||
      url.pathname === "/api/v1/spine/work" ||
      url.pathname === "/api/v1/spine/goals/context" ||
      url.pathname === "/api/v1/spine/organization/profile") &&
    req.method === "GET"
  ) {
    const authHeader = req.headers.authorization ?? "";
    const hit = spineRows(url.pathname, url.searchParams, authHeader);
    if (hit) {
      json(res, hit.status, hit.body);
      return;
    }
  }

  if (url.pathname === "/api/v1/spine/organization/profile" && req.method === "POST") {
    const authHeader = req.headers.authorization ?? "";
    if (authHeader === "Bearer denied-token") {
      json(res, 403, { error: "projection_not_authorized" });
      return;
    }
    json(res, 200, { profile_id: `opp_${MOCK_SPINE.tenant_id}_v1`, version: 1 });
    return;
  }

  const pipelineEntityPatch = url.pathname.match(/^\/api\/v1\/pipeline\/entity\/([^/]+)$/);
  if (pipelineEntityPatch && req.method === "PATCH") {
    let body = "";
    for await (const chunk of req) body += chunk;
    json(res, 200, {
      ok: true,
      id: decodeURIComponent(pipelineEntityPatch[1]),
      patched: true,
      received: body ? JSON.parse(body) : {},
    });
    return;
  }

  if (url.pathname === "/api/v1/pipeline/entities" && req.method === "GET") {
    const authHeader = req.headers.authorization ?? "";
    if (authHeader === "Bearer denied-token") {
      json(res, 403, { error: "projection_not_authorized" });
      return;
    }
    const entityType = url.searchParams.get("type") ?? undefined;
    const limit = Math.min(Number(url.searchParams.get("limit") || "50") || 50, 500);
    const stamp = "2026-10-03T08:00:00.000Z";

    const ticketEntities = [
      {
        id: "ticket-cz-001",
        type: "ticket",
        name: "Renewal API latency regression",
        metadata: {
          ticket_number: "SUP-1042",
          subject: "Renewal API latency regression",
          description:
            "Customer Zero reports elevated p95 on renewal API endpoints during peak load.",
          status: "OPEN",
          priority: "HIGH",
          severity: "high",
          account_id: "00000000-0000-4000-8000-0000000000a1",
          account_name: "Customer Zero Renewal Co.",
          assigned_to: null,
          sla_breached: true,
          sentiment: null,
          created_at: "2026-10-01T12:00:00.000Z",
          updated_at: stamp,
        },
        updatedAt: stamp,
      },
      {
        id: "ticket-cz-002",
        type: "ticket",
        name: "SSO callback mismatch in staging",
        metadata: {
          ticket_number: "SUP-1043",
          subject: "SSO callback mismatch in staging",
          description: "Descope redirect URI drift blocked internal QA sign-in.",
          status: "NEW",
          priority: "URGENT",
          severity: "medium",
          account_id: "00000000-0000-4000-8000-0000000000a1",
          account_name: "Customer Zero Renewal Co.",
          assigned_to: null,
          sla_breached: false,
          sentiment: null,
          created_at: "2026-10-02T09:30:00.000Z",
          updated_at: stamp,
        },
        updatedAt: stamp,
      },
    ];

    /** Customer Zero marketing leads — sanitized; no legacy fixture brands. */
    const leadEntities = [
      {
        id: "lead-cz-001",
        type: "lead",
        name: "Jordan Kim",
        metadata: {
          email: "jordan.kim@customerzero.example",
          company: "Customer Zero Renewal Co.",
          source: "inbound",
          stage: "qualified",
          score: 78,
          value: 52000,
          assignedTo: "principal-demo",
          createdAt: "2026-09-28T10:00:00.000Z",
          lastActivity: stamp,
          activities: [],
        },
        updatedAt: stamp,
      },
    ];

    let entities = [];
    if (entityType === "lead") {
      entities = leadEntities;
    } else if (entityType === "ticket" || entityType === undefined) {
      entities = ticketEntities;
    }
    entities = entities.slice(0, limit);

    json(res, 200, {
      entities,
      total: entities.length,
      creamy: false,
      limit,
    });
    return;
  }

  // Signup projects the creamy account slice immediately. Full sync stays due
  // 12 hours later. These rows are the local creamy layer, not a host OAuth sync.
  if (url.pathname === "/api/v1/workspace/initial-data" && ["GET", "POST"].includes(req.method)) {
    if (!identity?.tenant_id || identity.needsTenantSelection) {
      json(res, identity ? 403 : 401, { error: "membership_required" }); return;
    }
    const creamyStartedAt = new Date().toISOString();
    json(res, 200, {
      providers: [
        {
          provider: "spine",
          state: "healthy",
          phase: "creamy",
          lastCreamyAt: creamyStartedAt,
          coverage: "bounded",
        },
      ],
      dataLoad: {
        phase: "creamy",
        creamyStartedAt,
        fullSyncDelayHours: 12,
        fullSyncDueAt: new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString(),
      },
    });
    return;
  }

  if (url.pathname === "/api/v1/auth/me" && req.method === "GET") {
    json(res, identity ? 200 : 401, identity ?? { error: "authentication_required" });
    return;
  }

  if (url.pathname === "/api/v1/auth/update" && req.method === "PATCH") {
    let body;
    try {
      let raw = "";
      for await (const chunk of req) raw += chunk;
      body = JSON.parse(raw);
    } catch { json(res, 400, { error: "invalid_json" }); return; }
    const result = updateFixtureProfile(identity, body);
    json(res, result.status, result.body);
    return;
  }

  if (url.pathname === "/api/v1/workbench/actor" && req.method === "GET") {
    if (!identity?.tenant_id || identity.needsTenantSelection) {
      json(res, identity ? 403 : 401, { error: "membership_required" });
      return;
    }
    json(res, 200, {
      actor_id: identity.user.id,
      actor_type: "human",
      tenant_id: identity.tenant_id,
      workspace_id: identity.workspace_id,
      roles: [identity.user.role],
      permissions: ["*"],
      accessible_domains: identity.allowed_domains,
    });
    return;
  }

  const attentionMatch = url.pathname.match(/^\/api\/v1\/spine\/accounts\/([^/]+)\/attention$/);
  if (attentionMatch && req.method === "GET") {
    const accountId = decodeURIComponent(attentionMatch[1]);
    json(res, 200, {
      tenant_id: "tenant-demo",
      account_found: true,
      account: {
        canonical_id: accountId,
        entity_type: "account",
        name:
          accountId === "demo-uat-acme-acct-northwind"
            ? "Northwind Logistics (DEMO)"
            : "Customer Zero Renewal Co.",
        domain: "customerzero.example",
        status: accountId === "demo-uat-acme-acct-northwind" ? "at_risk" : "active",
        health_score: accountId === "demo-uat-acme-acct-northwind" ? 38 : 88,
        arr_usd: accountId === "demo-uat-acme-acct-northwind" ? 184000 : 120000,
        open_deals_count: 2,
        open_deals_pipeline_usd: 45000,
        pending_invoices_count: 0,
        pending_invoices_due_usd: 0,
        open_tasks_count: 3,
        last_interaction_at: new Date().toISOString(),
      },
      signals: [
        {
          signal_id: "sig-attn-001",
          kpi_id: "kpi-nrr",
          condition: "renewal_approaching_healthy",
          severity: "low",
          lifecycle: "active",
          observed_value: "88",
          explanation: "Healthy usage patterns and executive sponsor active.",
          work: {
            work_id: "work-attn-001",
            title: "Executive sponsor sync",
            status: "ready",
            priority: "medium",
          },
        },
      ],
      generated_at: new Date().toISOString(),
    });
    return;
  }


  if (url.pathname === "/api/v1/workbench/connected-ecosystem" && req.method === "GET") {
    const stamp = new Date().toISOString();
    json(res, 200, {
      version: "connected-ecosystem-evidence.v1",
      generatedAt: stamp,
      activation: { source: "bootstrap", configVersion: "mock", routeCount: 1 },
      routes: [
        {
          capabilityId: "crm.account.read",
          provider: "demo",
          contribution: "read",
          capabilities: ["crm.account.read"],
          path: ["host", "gateway"],
          health: { state: "active", source: "tenant_integration_registry" },
        },
      ],
      integrations: [
        {
          provider: "slack",
          activatedCapabilityIds: ["messaging.send"],
          health: "active",
        },
      ],
      activeWorkContext: { state: "none" },
    });
    return;
  }

  if (url.pathname === "/api/v1/workbench/mcp-pool" && req.method === "GET") {
    json(res, 200, {
      version: "workbench-mcp-pool-evidence.v1",
      generatedAt: new Date().toISOString(),
      poolHealthy: true,
      services: [{ id: "iw-spine", name: "Spine MCP", healthy: true }],
      capabilities: [{ capability: "spine.entity.get", serviceId: "iw-spine" }],
      discoveredEnvironments: [
        { id: "fixture-chatgpt", provider: "ChatGPT (Host 1)", status: "discovered", category: "AI Host Runtime" },
        { id: "fixture-claude", provider: "Claude Code", status: "discovered", category: "AI Host Runtime" },
        { id: "fixture-cursor", provider: "Cursor IDE", status: "discovered", category: "Developer Environment" },
      ],
    });
    return;
  }

  if (url.pathname === "/api/v1/capabilities/status" && req.method === "GET") {
    json(res, 200, mockCapabilityStatusLayers());
    return;
  }

  if (url.pathname === "/api/v1/context:fetch" && req.method === "POST") {
    if (!identity?.tenant_id) { json(res, 401, { error: "authentication_required" }); return; }
    const authHeader = req.headers.authorization ?? "";
    if (authHeader === "Bearer denied-token") {
      json(res, 403, { error: "projection_not_authorized" });
      return;
    }
    let body = {};
    try {
      let raw = "";
      for await (const chunk of req) raw += chunk;
      body = raw ? JSON.parse(raw) : {};
    } catch {
      json(res, 400, { error: "invalid_json" });
      return;
    }
    const selection = body.selection ?? {};
    const projection = body.projection ?? {};
    const entityId = selection.entityId ?? "demo-uat-acme-acct-northwind";
    const entityType = selection.entityType ?? "account";
    const projectionId = projection.projectionId ?? "account-success";
    const viewId = projection.viewId ?? "cs-accounts-hub";
    if (!identity.allowed_domains.includes(projectionId)) { json(res, 403, { error: "projection_not_authorized" }); return; }
    const route =
      body.returnState?.route ?? `/workspace/work/${projectionId}/${viewId}`;
    json(
      res,
      200,
      mockActiveContextBundle({ entityId, entityType, projectionId, viewId, route, identity })
    );
    return;
  }

  if (url.pathname === "/api/v1/files/presign" && req.method === "POST") {
    json(res, 200, {
      url: "https://mock-r2.local/demo/evidence/northwind-renewal-brief.pdf",
      method: "PUT",
      headers: { "x-amz-meta-tenant": "tenant-demo" },
      expires_at: new Date(Date.now() + 900_000).toISOString(),
      bucket: "integratewise-files-demo",
      r2: true,
    });
    return;
  }

  if (url.pathname === "/api/v1/workbench/mock/reset" && req.method === "POST") {
    RECONCILED_CLOSURES.length = 0;
    json(res, 200, { ok: true, reset: true });
    return;
  }

  {
    const configuration = handleConfigurationLifecycleRoute({
      pathname: url.pathname,
      method: req.method ?? "GET",
      headers: req.headers,
      identity,
      search: url.search,
    });
    if (configuration.handled) {
      json(res, configuration.status, configuration.body);
      return;
    }
  }

  {
    const platform = handlePlatformConsoleRoute({
      pathname: url.pathname,
      method: req.method ?? "GET",
      headers: req.headers,
      identity,
      search: url.search,
    });
    if (platform.handled) {
      json(res, platform.status, platform.body);
      return;
    }
  }

  if (url.pathname === "/api/v1/workspace/connectors/nango-session" && req.method === "POST") {
    let body = "";
    for await (const chunk of req) body += chunk;
    let connectorId = "gmail";
    try {
      connectorId = JSON.parse(body || "{}").connector_id ?? connectorId;
    } catch {
      /* ignore */
    }
    const integrationMap = {
      gmail: "google-mail",
      "pipedrive-openapi": "pipedrive",
    };
    json(res, 200, {
      session_token: `mock-nango-session-${connectorId}`,
      integration_id: integrationMap[connectorId] ?? connectorId,
      expires_at: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
    });
    return;
  }

  json(res, 404, { error: "not_found", path: url.pathname });
});

server.listen(PORT, HOST, () => {
  console.log(`mock gateway listening on http://${HOST}:${PORT}`);
});
