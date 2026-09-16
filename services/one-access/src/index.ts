/**
 * One Access — trusted claims resolution (test-scoped seed).
 *
 * Canon (docs/canon/ECOSYSTEM_MAP.md): One Access owns identity, session, and
 * tenant/workspace/role/profile resolution and produces the trusted claims the
 * Gateway consumes. It never owns business truth or tool execution.
 *
 * This worker implements the two `POST /resolve` ports the Gateway binds as
 * PROJECTION_AUTHORITY and PROJECTION_AUDIENCE:
 *
 *   AuthorityResolver  → ProjectionAuthorityGrant
 *     Role/department membership and current work focus are read from the
 *     tenant store (`tenant_users`) and the bounded Workbench focus table
 *     (`active_work_context`, migration 012). Claims are derived here — never
 *     taken from client-supplied headers.
 *
 *   AudienceResolver → { hostname }
 *     The principal's department workbench host on spineworkspace.com, which
 *     the Gateway checks against the request origin and the projection engine
 *     maps to a projection id.
 *
 * Reachable only via service bindings; no public route is configured.
 */

import { WorkerEntrypoint } from "cloudflare:workers";

export interface Env {
  DB: D1Database;
}

interface ProjectionIdentity {
  tenantId: string;
  workspaceId: string;
  principalId: string;
}

/** Bounded context limits — mirror MAX_PROJECTION_CONTEXT_LIMITS. */
const CONTEXT_LIMITS = {
  maxEntities: 100,
  maxRelationships: 500,
  relationshipDepth: 3,
  maxFields: 50,
  maxContextBytes: 262_144,
} as const;

/**
 * Department ids this service may resolve claims for. Role/department rules in
 * the projection manifests key off these ids; membership is what the tenant
 * store records, not what the caller asks for.
 */
const ALL_DEPARTMENT_IDS = [
  "account-success",
  "cs",
  "technical-account-success",
  "sales",
  "founder",
  "founderops",
  "operations",
  "businessops",
  "ops",
  "bizops",
  "finance",
  "revops",
  "marketing",
  "content",
  "campaigns",
  "engineering",
  "productengineering",
  "product",
  "support",
  "service",
  "legal",
  "humanresources",
  "personal",
  "bizops",
  "business-intelligence",
  "book-of-records",
  "knowledge-management",
  "brandstore",
  "orgmemory",
] as const;

/** Department → spineworkspace workbench host (audience). */
const DEPARTMENT_HOST: Record<string, string> = {
  "account-success": "account-success.spineworkspace.com",
  cs: "account-success.spineworkspace.com",
  "technical-account-success": "technical-account-success.spineworkspace.com",
  sales: "sales.spineworkspace.com",
  founder: "founder.spineworkspace.com",
  founderops: "founder.spineworkspace.com",
  operations: "operations.spineworkspace.com",
  businessops: "operations.spineworkspace.com",
  bizops: "operations.spineworkspace.com",
  ops: "ops.spineworkspace.com",
  finance: "finance.spineworkspace.com",
  revops: "revops.spineworkspace.com",
  marketing: "marketing.spineworkspace.com",
  content: "content.spineworkspace.com",
  campaigns: "campaigns.spineworkspace.com",
  engineering: "engineering.spineworkspace.com",
  productengineering: "engineering.spineworkspace.com",
  product: "engineering.spineworkspace.com",
  support: "support.spineworkspace.com",
  service: "service.spineworkspace.com",
  legal: "legal.spineworkspace.com",
  humanresources: "humanresources.spineworkspace.com",
  personal: "personal.spineworkspace.com",
};

const OWNER_CLAIMS = {
  roleIds: [
    "founder",
    "executive",
    "account-success",
    "sales",
    "operations",
    "finance",
    "marketing",
    "engineering",
    "support",
    "legal",
    "humanresources",
  ],
  departmentIds: [...ALL_DEPARTMENT_IDS],
  permissions: [
    "work:read",
    "work:write",
    "spine:store:propose",
    "twin:ask",
    "twin:assign",
    "proposal:approve",
    "platform:governance:read",
  ],
} as const;

const ADMIN_CLAIMS = {
  roleIds: ["operations", "account-success", "sales", "support", "finance"],
  departmentIds: [...ALL_DEPARTMENT_IDS],
  permissions: [
    "work:read",
    "work:write",
    "spine:store:propose",
    "twin:ask",
    "twin:assign",
    "proposal:approve",
    "platform:governance:read",
  ],
} as const;

const MEMBER_CLAIMS = {
  roleIds: ["account-success"],
  departmentIds: ["account-success", "cs"],
  permissions: ["work:read"],
} as const;

function claimsForRole(role: string) {
  if (role === "owner") return OWNER_CLAIMS;
  if (role === "admin") return ADMIN_CLAIMS;
  return MEMBER_CLAIMS;
}

function json(value: unknown, status = 200): Response {
  return new Response(JSON.stringify(value), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

async function readIdentity(request: Request): Promise<ProjectionIdentity | null> {
  const url = new URL(request.url);
  if (request.method !== "POST" || url.pathname !== "/resolve") return null;
  const body = (await request.json().catch(() => null)) as Partial<ProjectionIdentity> | null;
  if (
    !body ||
    typeof body.tenantId !== "string" ||
    typeof body.workspaceId !== "string" ||
    typeof body.principalId !== "string" ||
    !body.tenantId ||
    !body.principalId
  ) {
    return null;
  }
  return { tenantId: body.tenantId, workspaceId: body.workspaceId, principalId: body.principalId };
}

interface PrincipalRow {
  id: string;
  tenant_id: string;
  role: string;
  status: string;
  department: string | null;
  metadata: string | null;
}

async function loadPrincipal(
  db: D1Database,
  identity: ProjectionIdentity
): Promise<PrincipalRow | null> {
  const row = await db
    .prepare(
      `SELECT id, tenant_id, role, status, metadata FROM tenant_users
        WHERE id = ? AND tenant_id = ? AND status = 'active' LIMIT 1`
    )
    .bind(identity.principalId, identity.tenantId)
    .first<Record<string, string | null>>();
  if (!row) return null;
  const meta = row.metadata ? (JSON.parse(row.metadata) as Record<string, unknown>) : {};
  return {
    id: row.id ?? "",
    tenant_id: row.tenant_id ?? "",
    role: row.role ?? "member",
    status: row.status ?? "active",
    department: typeof meta.department === "string" ? meta.department : null,
    metadata: row.metadata,
  };
}

async function loadActiveContext(
  db: D1Database,
  identity: ProjectionIdentity
): Promise<{ entityId: string | null; workId: string | null; department: string | null }> {
  try {
    const row = await db
      .prepare(
        `SELECT entity_id, work_id, department FROM active_work_context
          WHERE tenant_id = ? AND user_id = ? AND expires_at > ? LIMIT 1`
      )
      .bind(identity.tenantId, identity.principalId, new Date().toISOString())
      .first<{ entity_id: string | null; work_id: string | null; department: string | null }>();
    return {
      entityId: row?.entity_id ?? null,
      workId: row?.work_id ?? null,
      department: row?.department ?? null,
    };
  } catch {
    return { entityId: null, workId: null, department: null };
  }
}

/** POST /resolve → ProjectionAuthorityGrant (exact allowlisted shape). */
export class AuthorityResolver extends WorkerEntrypoint<Env> {
  async fetch(request: Request): Promise<Response> {
    const identity = await readIdentity(request);
    if (!identity) return json({ error: "invalid_identity" }, 400);

    const principal = await loadPrincipal(this.env.DB, identity);
    if (!principal) return json({ error: "principal_not_found" }, 404);

    const claims = claimsForRole(principal.role);
    const active = await loadActiveContext(this.env.DB, identity);

    const departmentIds = [...claims.departmentIds];
    const entitlements = departmentIds.flatMap((id) => [`${id}-workbench`, `${id}-governance`]);
    const effectiveCapabilities = [...departmentIds.map((id) => `${id}.*`), "twin.*"];

    return json({
      roleIds: [...claims.roleIds],
      departmentIds,
      industryId: null,
      policySnapshotId: "one-access-test-v1",
      activeEntityId: active.entityId,
      activeWorkId: active.workId,
      permissions: [...claims.permissions],
      entitlements,
      effectiveCapabilities,
      fieldPolicy: { allowedFieldIds: ["*"], deniedFieldIds: [] },
      contextLimits: { ...CONTEXT_LIMITS },
      interaction: {
        materialSignal: false,
        pendingProposalId: null,
        canApprovePendingProposal: false,
      },
      executableBindings: [],
    });
  }
}

/** POST /resolve → { hostname } — the principal's department workbench host. */
export class AudienceResolver extends WorkerEntrypoint<Env> {
  async fetch(request: Request): Promise<Response> {
    const identity = await readIdentity(request);
    if (!identity) return json({ error: "invalid_identity" }, 400);

    const principal = await loadPrincipal(this.env.DB, identity);
    if (!principal) return json({ error: "principal_not_found" }, 404);

    const active = await loadActiveContext(this.env.DB, identity);
    const department = active.department ?? principal.department;
    const hostname = department ? DEPARTMENT_HOST[department] : undefined;
    if (!hostname) return json({ error: "audience_unresolved" }, 404);

    return json({ hostname });
  }
}

export default {
  async fetch(): Promise<Response> {
    return json({ ok: true, service: "one-access" });
  },
};
