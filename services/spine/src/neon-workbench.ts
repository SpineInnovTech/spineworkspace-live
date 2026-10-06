/**
 * Canonical Neon Workbench boundary. The browser reaches this only through the
 * Gateway, which supplies trusted tenant and actor headers.
 */

import { neon } from "@neondatabase/serverless";
import postgres from "postgres";
import type { Hono } from "hono";
import type { ContentfulStatusCode } from "hono/utils/http-status";
import { z } from "zod";

export interface NeonWorkbenchBindings {
  DATABASE_URL?: string;
  HYPERDRIVE?: { connectionString: string };
}

interface DiscoveryPrincipal {
  userId: string;
  displayName: string;
  roles: string[];
  permissions: string[];
}

interface DiscoveryWorkspace {
  tenantId: string;
  workspaceId: string;
  spineNetworkId: string;
  name: string;
  environment: "development" | "customer-zero" | "production";
}

interface DiscoveryNavigationItem {
  id: string;
  label: string;
  route: string;
  projectionId?: string;
  visibility: "visible" | "hidden" | "disabled";
  access: "read" | "operate" | "admin";
}

interface DiscoveryNavigationSection {
  id: string;
  label: string;
  items: DiscoveryNavigationItem[];
}

interface DiscoveryConnectorStatus {
  available: number;
  connected: number;
  degraded: number;
  syncRunning: number;
}

interface DiscoveryApprovalSummary {
  pending: number;
  urgent: number;
}

interface DiscoveryContinuityStatus {
  freshness: string;
  lastHydratedAt?: string;
  contextAvailable: boolean;
}

interface DiscoveryActivationStatus {
  complete: boolean;
  blockers: { code: string; message: string }[];
}

interface DiscoveryHealthStatuses {
  gateway: "healthy" | "degraded" | "unavailable";
  spine: "healthy" | "degraded" | "unavailable";
  integrations: "healthy" | "degraded" | "unavailable";
}

interface DiscoveryMarketplaceInstallation {
  installationId: string;
  packageKey: string;
  packageType: string;
  status: string;
  installedAt?: string;
}

interface WorkspaceDiscoveryResponse {
  contractVersion: string;
  traceId: string;
  generatedAt: string;
  state: "ready" | "partial" | "degraded" | "pending";
  principal: DiscoveryPrincipal;
  workspace: DiscoveryWorkspace;
  navigation: DiscoveryNavigationSection[];
  connectors: DiscoveryConnectorStatus;
  capabilities: Array<Record<string, unknown>>;
  approvals: DiscoveryApprovalSummary;
  continuity: DiscoveryContinuityStatus;
  activation: DiscoveryActivationStatus;
  health: DiscoveryHealthStatuses;
  marketplaceInstallations: DiscoveryMarketplaceInstallation[];
}

const CreateActivitySchema = z.object({
  title: z.string().trim().min(1).max(500),
  description: z.string().trim().max(10_000).optional(),
  priority: z.enum(["low", "medium", "high", "critical"]).default("medium"),
  dueAt: z.string().datetime({ offset: true }).optional(),
  relatedCanonicalId: z.string().trim().min(1).max(200).optional(),
  metadata: z.record(z.unknown()).optional(),
});

const UpdateActivitySchema = z
  .object({
    title: z.string().trim().min(1).max(500).optional(),
    description: z.string().trim().max(10_000).nullable().optional(),
    status: z.enum(["todo", "in_progress", "review", "done", "cancelled"]).optional(),
    priority: z.enum(["low", "medium", "high", "critical"]).optional(),
    dueAt: z.string().datetime({ offset: true }).nullable().optional(),
    assignedTo: z.string().trim().min(1).max(200).nullable().optional(),
    relatedCanonicalId: z.string().trim().min(1).max(200).nullable().optional(),
    metadata: z.record(z.unknown()).optional(),
  })
  .refine((patch) => Object.keys(patch).length > 0, "At least one field is required");

function boundedLimit(value: string | undefined, fallback = 25): number {
  const parsed = Number.parseInt(value || "", 10);
  return Number.isFinite(parsed) ? Math.max(1, Math.min(parsed, 100)) : fallback;
}

function serviceError(error: unknown): {
  status: ContentfulStatusCode;
  body: Record<string, string>;
} {
  if (error instanceof Error && error.message === "spine_database_unavailable") {
    return { status: 503, body: { error: "spine_database_unavailable" } };
  }
  if (error instanceof Error && error.message === "tenant_required") {
    return { status: 400, body: { error: "tenant_required" } };
  }
  if (error instanceof Error && error.message === "actor_required") {
    return { status: 401, body: { error: "actor_required" } };
  }
  if (error instanceof Error && error.message.includes("activity not found")) {
    return { status: 404, body: { error: "activity_not_found" } };
  }
  console.error("[spine] Neon workbench request failed", error);
  return { status: 500, body: { error: "spine_request_failed" } };
}

function requireTenant(request: Request): string {
  const tenantId = request.headers.get("x-tenant-id")?.trim();
  if (!tenantId) throw new Error("tenant_required");
  return tenantId;
}

function requireActor(request: Request): string {
  const actorId = request.headers.get("x-user-id")?.trim();
  if (!actorId) throw new Error("actor_required");
  return actorId;
}

function database(env: NeonWorkbenchBindings): postgres.Sql {
  // Hyperdrive connectionString speaks postgres wire protocol — use the
  // postgres.js driver (tagged-template compatible with the neon client).
  // env.DATABASE_URL (direct Neon serverless transport) remains the fallback.
  if (env.HYPERDRIVE?.connectionString) {
    return postgres(env.HYPERDRIVE.connectionString, { prepare: false });
  }
  if (!env.DATABASE_URL) throw new Error("spine_database_unavailable");
  return neon(env.DATABASE_URL) as unknown as postgres.Sql;
}

type NeonSql = ReturnType<typeof database>;

/* ── Projection authorization ───────────────────────────────────
 * Canonical read surfaces enforce effective domain grants server-side.
 * The actor (gateway-verified x-user-id, JIT-anchored into
 * platform.tenant_users) resolves through user_domain_access /
 * domain_role_access to the business domains they may read.
 *
 * Only unconditional full_read/write grants produce read authority —
 * a partial_read or conditional grant cannot be faithfully enforced
 * by these readers, so it excludes the domain rather than widening it.
 * Tenant-wide (unrestricted) reads require an unconditional grant on
 * EVERY active business domain — role category is never shorthand for
 * authority. Unknown or unauthorized parameters fail closed.
 */

/** Canonical KPI/Signal domains — the only valid `domain` values. */
const KPI_DOMAINS = [
  "Executive",
  "Sales",
  "RevOps",
  "CustomerSuccess",
  "Support",
  "Marketing",
  "Finance",
  "Operations",
  "Product",
  "Engineering",
  "People",
  "Legal",
  "Platform",
] as const;
type KpiDomain = (typeof KPI_DOMAINS)[number];

/**
 * platform.business_domains id → canonical KPIDomains a grant on that
 * business domain authorizes read access to. Mirrors the seeded
 * domain→app-category mapping (sql-migrations/083): Support sits under
 * Operations, Marketing/CS under Revenue, Engineering under Platform.
 */
const BUSINESS_DOMAIN_KPIS: Record<string, readonly KpiDomain[]> = {
  "domain-revenue": ["Sales", "RevOps", "CustomerSuccess", "Marketing"],
  "domain-operations": ["Operations", "Support"],
  "domain-finance": ["Finance"],
  "domain-legal": ["Legal"],
  "domain-people": ["People"],
  "domain-product": ["Product"],
  "domain-communications": [],
  "domain-knowledge": [],
  "domain-platform": ["Platform", "Engineering"],
};

/**
 * Canonical domain → context_contract.department slug candidates on Work
 * records. Work producers write free-form department slugs ("cs"), while
 * KPI/Signal carry canonical domains ("CustomerSuccess") — this map is
 * the single normalization point between the two vocabularies.
 */
const KPI_DOMAIN_DEPARTMENTS: Record<KpiDomain, readonly string[]> = {
  Executive: ["executive", "founder", "strategy"],
  Sales: ["sales"],
  RevOps: ["revops", "rev-ops", "revenue-operations"],
  CustomerSuccess: ["cs", "customer-success", "customersuccess", "account-success"],
  Support: ["support", "customer-support"],
  Marketing: ["marketing", "growth"],
  Finance: ["finance", "finops"],
  Operations: ["operations", "ops", "bizops", "businessops"],
  Product: ["product"],
  Engineering: ["engineering", "eng", "technology", "productengineering"],
  People: ["people", "hr", "human-resources"],
  Legal: ["legal"],
  Platform: ["platform", "admin", "administration", "it-admin", "it"],
};

/** department slug → owning canonical domain (reverse index). */
const DEPARTMENT_SLUG_DOMAIN = new Map<string, KpiDomain>(
  KPI_DOMAINS.flatMap((d) => KPI_DOMAIN_DEPARTMENTS[d].map((s) => [s, d] as const))
);

interface ProjectionScope {
  /**
   * Tenant-wide read authority — TRUE ONLY when the actor holds an
   * unconditional full_read/write grant on every active business domain
   * in the tenant. Role *category* alone is never authority: seeded
   * platform-category roles (e.g. role-viewer) carry only partial_read
   * grants and must not escape scoping.
   */
  unrestricted: boolean;
  /** authorized canonical domains (empty = no read authority) */
  domains: KpiDomain[];
  /** authorized Work department slugs, flattened from domains */
  departments: string[];
  /** canonical tenant_users.id for the actor, when provisioned */
  memberId?: string;
}

/**
 * Anchors the gateway-verified principal in canonical Neon authority.
 * The Gateway JIT-provisions membership into its D1 plane; the canonical
 * read plane resolves grants through platform.tenant_users in Neon —
 * without this bridge a valid new principal resolves to zero grants not
 * because access was denied but because no canonical row exists yet.
 * The verified One Access role is carried into a canonical org role and
 * the grant projection recomputed — authority still derives only from
 * seeded domain grants; an existing member's assignments are never
 * silently mutated by a JIT touch.
 */
const JIT_ORG_ROLE: Record<string, string> = {
  owner: "role-founder",
  admin: "role-platform-admin",
};
const JIT_DEFAULT_ROLE = "role-viewer";

/**
 * A tenant that was never registered in the canonical plane
 * (platform.tenants) has no canonical KPI/Signal/Work records by
 * construction — every canonical row FKs to platform.tenants. Such a
 * request is an honest empty projection, not an outage: JIT membership
 * would violate the FK and surface as a 500 ("read unavailable") for a
 * brand-new workspace. Nothing is provisioned and nothing is read.
 */
async function canonicalTenantRegistered(sql: NeonSql, tenantId: string): Promise<boolean> {
  const rows = (await sql`
    SELECT id FROM platform.tenants WHERE id = ${tenantId} LIMIT 1
  `) as { id?: string }[];
  return rows.length > 0;
}

function unregisteredTenantProjection(tenantId: string) {
  return { data: [], tenant_id: tenantId, count: 0, canonical_tenant: "unregistered" as const };
}

async function ensureCanonicalMembership(
  sql: NeonSql,
  tenantId: string,
  actorId: string,
  email?: string,
  roleHint?: string
): Promise<void> {
  // Without an email claim the NOT NULL + UNIQUE(tenant_id,email)
  // constraint can't be satisfied — record nothing rather than
  // fabricate an identity field. Grants then resolve empty (fail closed).
  if (!email) return;
  const orgRoleId = JIT_ORG_ROLE[(roleHint ?? "").toLowerCase()] ?? JIT_DEFAULT_ROLE;
  // Provision only on real change — RETURNING emits a row solely when a
  // new member was inserted (xmax = 0) or the identity link actually
  // changed. The three parallel canonical reads therefore serialize:
  // exactly one concurrent caller provisions, the others conflict-noop.
  // Recompute (DELETE+INSERT under unique constraint) runs only on
  // change, never per-request.
  const provisioned = (await sql`
    INSERT INTO platform.tenant_users (tenant_id, external_user_id, email, org_role_id, lifecycle_state)
    VALUES (${tenantId}, ${actorId}, ${email}, ${orgRoleId}, 'active')
    ON CONFLICT (tenant_id, email)
    DO UPDATE SET external_user_id = EXCLUDED.external_user_id
    WHERE platform.tenant_users.external_user_id IS DISTINCT FROM EXCLUDED.external_user_id
    RETURNING id, org_role_id
  `) as { id?: string; org_role_id?: string | null }[];
  const member = provisioned[0];
  if (!member?.id) return; // already provisioned — nothing to do
  const effectiveRole = member.org_role_id ?? orgRoleId;
  await sql`
    INSERT INTO platform.user_role_assignments (tenant_id, user_id, org_role_id, is_primary, granted_by)
    SELECT ${tenantId}, ${member.id}::uuid, ${effectiveRole}, true, 'jit'
    ON CONFLICT (tenant_id, user_id, org_role_id) DO NOTHING
  `;
  await sql`
    SELECT platform.recompute_user_domain_access(${tenantId}, ${member.id}::uuid)
  `;
}

async function resolveProjectionScope(
  sql: NeonSql,
  tenantId: string,
  actorId: string
): Promise<ProjectionScope> {
  // Effective authority = unconditional grants only. access_level must be
  // full_read or write, field_restrictions must be empty, and conditions
  // must be NULL — a partial/conditional grant can not be enforced by
  // these readers, so its domain is excluded rather than widened.
  const grantRows = (await sql`
    SELECT DISTINCT g.business_domain_id
    FROM (
      SELECT uda.business_domain_id
      FROM platform.user_domain_access uda
      JOIN platform.tenant_users tu ON tu.id = uda.user_id
      -- recompute_user_domain_access materializes access_level +
      -- field_restrictions but DROPS the source grant's conditions —
      -- join back to domain_role_access so a conditional grant can
      -- never surface here as an unconditional materialized row.
      JOIN platform.domain_role_access src
        ON src.org_role_id = uda.source_role_id
        AND src.business_domain_id = uda.business_domain_id
        AND src.conditions IS NULL
      WHERE uda.tenant_id = ${tenantId}
        AND tu.external_user_id = ${actorId}
        AND tu.lifecycle_state = 'active'
        AND uda.access_level IN ('full_read', 'write')
        AND uda.field_restrictions = '[]'::jsonb
      UNION
      SELECT dra.business_domain_id
      FROM platform.domain_role_access dra
      JOIN platform.tenant_users tu
        ON tu.tenant_id = ${tenantId}
        AND tu.external_user_id = ${actorId}
        AND tu.lifecycle_state = 'active'
        AND (
          tu.org_role_id = dra.org_role_id
          OR EXISTS (
            SELECT 1
            FROM platform.user_role_assignments ura
            WHERE ura.tenant_id = tu.tenant_id
              AND ura.user_id = tu.id
              AND ura.org_role_id = dra.org_role_id
              AND ura.revoked_at IS NULL
          )
        )
      WHERE dra.access_level IN ('full_read', 'write')
        AND dra.field_restrictions = '[]'::jsonb
        AND dra.conditions IS NULL
    ) g
  `) as { business_domain_id?: string }[];

  const memberRows = (await sql`
    SELECT id FROM platform.tenant_users
    WHERE tenant_id = ${tenantId}
      AND external_user_id = ${actorId}
      AND lifecycle_state = 'active'
    LIMIT 1
  `) as { id?: string }[];

  // Tenant-wide authority = unconditional grant on EVERY active business
  // domain the tenant has activated. tenant_business_domains is the
  // activation ledger; when it is unpopulated the seeded global domain
  // set is the coverage bar.
  const activeDomainRows = (await sql`
    SELECT business_domain_id FROM platform.tenant_business_domains
    WHERE tenant_id = ${tenantId} AND status = 'active'
  `) as { business_domain_id?: string }[];
  const coverage =
    activeDomainRows.length > 0
      ? activeDomainRows.map((r) => r.business_domain_id)
      : Object.keys(BUSINESS_DOMAIN_KPIS);
  const granted = new Set(grantRows.map((g) => g.business_domain_id));
  const unrestricted = coverage.every((d) => granted.has(d));

  const domainSet = new Set<KpiDomain>();
  for (const g of grantRows) {
    for (const d of BUSINESS_DOMAIN_KPIS[g.business_domain_id ?? ""] ?? []) domainSet.add(d);
  }
  if (unrestricted) domainSet.add("Executive");
  const domains = [...domainSet];
  const departments = [...new Set(domains.flatMap((d) => KPI_DOMAIN_DEPARTMENTS[d]))];
  return { unrestricted, domains, departments, memberId: memberRows[0]?.id };
}

type DomainParam =
  | { kind: "none" }
  | { kind: "domain"; domain: KpiDomain }
  | { kind: "invalid" };

/** Canonicalizes a `domain` filter; unknown values fail closed. */
function resolveDomainParam(raw: string | undefined): DomainParam {
  if (!raw) return { kind: "none" };
  const match = KPI_DOMAINS.find((d) => d.toLowerCase() === raw.toLowerCase());
  return match ? { kind: "domain", domain: match } : { kind: "invalid" };
}

/**
 * Canonicalizes a `department` filter. Accepts a canonical domain name
 * ("CustomerSuccess") or a department slug ("cs") and resolves to the
 * owning domain — the slug vocabulary is never matched raw against
 * Work rows when it maps to a canonical domain.
 */
function resolveDepartmentParam(raw: string | undefined): DomainParam {
  if (!raw) return { kind: "none" };
  const asDomain = KPI_DOMAINS.find((d) => d.toLowerCase() === raw.toLowerCase());
  if (asDomain) return { kind: "domain", domain: asDomain };
  const viaSlug = DEPARTMENT_SLUG_DOMAIN.get(raw.toLowerCase());
  return viaSlug ? { kind: "domain", domain: viaSlug } : { kind: "invalid" };
}

function activityResponse(row: Record<string, unknown>) {
  return {
    id: row.id,
    type: row.activity_type,
    title: row.title,
    description: row.description,
    status: row.status,
    priority: row.priority,
    dueAt: row.due_at,
    completedAt: row.completed_at,
    assignedTo: row.assigned_to,
    relatedCanonicalId: row.related_canonical_id,
    source: row.source_provider,
    syncState: row.sync_state,
    metadata: row.metadata,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function normalizeWorkspaceEnvironment(value: unknown): DiscoveryWorkspace["environment"] {
  return value === "customer-zero" || value === "production" ? value : "development";
}

/** Mounts canonical Neon Workbench routes inside the Spine worker. */
export function mountNeonWorkbenchRoutes(app: Hono) {
  app.get("/api/v1/spine/workbench", async (c) => {
    try {
      const tenantId = requireTenant(c.req.raw);
      const sql = database(c.env as NeonWorkbenchBindings);
      const [overview, definitions, activities, signals, knowledge, memories] = await Promise.all([
        sql`SELECT * FROM product.workbench_overview WHERE tenant_id = ${tenantId} LIMIT 1`,
        sql`SELECT workbench_key, role, department, modules, entity_types, capability_keys, kpi_definitions, field_visibility
            FROM product.workbench_definitions
            WHERE tenant_id = ${tenantId} AND status = 'active'
            ORDER BY workbench_key`,
        sql`SELECT id, activity_type, title, description, status, priority, due_at, completed_at,
                   assigned_to, related_canonical_id, source_provider, sync_state, metadata, created_at, updated_at
            FROM spine.activities
            WHERE tenant_id = ${tenantId}
            ORDER BY CASE status WHEN 'done' THEN 1 ELSE 0 END, due_at NULLS LAST, updated_at DESC
            LIMIT 50`,
        sql`SELECT canonical_id, name, domain, data, provenance, valid_from
            FROM spine.current_entities
            WHERE tenant_id = ${tenantId} AND entity_type = 'Signal' AND status = 'active'
            ORDER BY valid_from DESC LIMIT 12`,
        sql`SELECT id, canonical_id, title, document_type, source_provider, mime_type, metadata, updated_at
            FROM knowledge.documents
            WHERE tenant_id = ${tenantId} AND status = 'active'
            ORDER BY updated_at DESC LIMIT 12`,
        sql`SELECT id, canonical_id, memory_type, scope, lifecycle, content, confidence, relevance,
                   related_canonical_ids, evidence_ids, updated_at
            FROM continuity.memories
            WHERE tenant_id = ${tenantId} AND lifecycle IN ('triaged', 'promoted')
            ORDER BY relevance DESC, updated_at DESC LIMIT 12`,
      ]);

      return c.json({
        version: "workbench-projection.v1",
        tenantId,
        overview: overview[0] || null,
        workbenches: definitions,
        activities: activities.map(activityResponse),
        signals,
        knowledge,
        memories,
        provenance: {
          spine: "Neon PostgreSQL",
          readAt: new Date().toISOString(),
          authority: "gateway-authenticated",
        },
      });
    } catch (error) {
      const response = serviceError(error);
      return c.json(response.body, response.status);
    }
  });

  app.get("/api/v1/spine/activities", async (c) => {
    try {
      const tenantId = requireTenant(c.req.raw);
      const sql = database(c.env as NeonWorkbenchBindings);
      const limit = boundedLimit(c.req.query("limit"));
      const status = c.req.query("status");
      const rows = status
        ? await sql`SELECT id, activity_type, title, description, status, priority, due_at, completed_at,
                           assigned_to, related_canonical_id, source_provider, sync_state, metadata, created_at, updated_at
                    FROM spine.activities
                    WHERE tenant_id = ${tenantId} AND status = ${status}
                    ORDER BY due_at NULLS LAST, updated_at DESC LIMIT ${limit}`
        : await sql`SELECT id, activity_type, title, description, status, priority, due_at, completed_at,
                           assigned_to, related_canonical_id, source_provider, sync_state, metadata, created_at, updated_at
                    FROM spine.activities
                    WHERE tenant_id = ${tenantId}
                    ORDER BY CASE status WHEN 'done' THEN 1 ELSE 0 END, due_at NULLS LAST, updated_at DESC LIMIT ${limit}`;
      return c.json({ data: rows.map(activityResponse) });
    } catch (error) {
      const response = serviceError(error);
      return c.json(response.body, response.status);
    }
  });

  app.post("/api/v1/spine/activities", async (c) => {
    try {
      const tenantId = requireTenant(c.req.raw);
      const actorId = requireActor(c.req.raw);
      const parsed = CreateActivitySchema.safeParse(await c.req.json());
      if (!parsed.success)
        return c.json({ error: "invalid_activity", details: parsed.error.flatten() }, 400);

      const input = parsed.data;
      const sql = database(c.env as NeonWorkbenchBindings);
      const [activity] = await sql`
        INSERT INTO spine.activities (\n          tenant_id, activity_type, title, description, priority, due_at,\n          assigned_to, related_canonical_id, source_provider, metadata\n        ) VALUES (\n          ${tenantId}, 'task', ${input.title}, ${input.description || null}, ${input.priority},\n          ${input.dueAt || null}::timestamptz, ${actorId}, ${input.relatedCanonicalId || null},\n          'spineworkspace', ${JSON.stringify(input.metadata || {})}::jsonb\n        )\n        RETURNING id, activity_type, title, description, status, priority, due_at, completed_at,\n                  assigned_to, related_canonical_id, source_provider, sync_state, metadata, created_at, updated_at\n      `;
      await sql`SELECT spine.record_event(\n        ${tenantId}, 'activity', ${activity.id}::text, ${input.relatedCanonicalId || null}, 'created',\n        'user', ${actorId}, null, ${JSON.stringify({ title: input.title, priority: input.priority })}::jsonb\n      )`;
      return c.json({ data: activityResponse(activity) }, 201);
    } catch (error) {
      const response = serviceError(error);
      return c.json(response.body, response.status);
    }
  });

  app.patch("/api/v1/spine/activities/:id", async (c) => {
    try {
      const tenantId = requireTenant(c.req.raw);
      const actorId = requireActor(c.req.raw);
      const parsed = UpdateActivitySchema.safeParse(await c.req.json());
      if (!parsed.success)
        return c.json({ error: "invalid_activity_patch", details: parsed.error.flatten() }, 400);

      const input = parsed.data;
      const patch = {
        ...(input.title !== undefined ? { title: input.title } : {}),
        ...(input.description !== undefined ? { description: input.description } : {}),
        ...(input.status !== undefined ? { status: input.status } : {}),
        ...(input.priority !== undefined ? { priority: input.priority } : {}),
        ...(input.dueAt !== undefined ? { due_at: input.dueAt } : {}),
        ...(input.assignedTo !== undefined ? { assigned_to: input.assignedTo } : {}),
        ...(input.relatedCanonicalId !== undefined
          ? { related_canonical_id: input.relatedCanonicalId }
          : {}),
        ...(input.metadata !== undefined ? { metadata: input.metadata } : {}),
      };
      const sql = database(c.env as NeonWorkbenchBindings);
      const [activity] = await sql`
        SELECT * FROM spine.update_activity(\n          ${tenantId}::text,\n          ${c.req.param("id")}::uuid,\n          ${JSON.stringify(patch)}::jsonb,\n          ${actorId}::text\n        )\n      `;
      return c.json({ data: activityResponse(activity) });
    } catch (error) {
      const response = serviceError(error);
      return c.json(response.body, response.status);
    }
  });

  app.get("/api/v1/spine/entities", async (c) => {
    try {
      const tenantId = requireTenant(c.req.raw);
      const sql = database(c.env as NeonWorkbenchBindings);
      const limit = boundedLimit(c.req.query("limit"));
      const entityType = c.req.query("type");
      const rows = entityType
        ? await sql`SELECT canonical_id, entity_type, name, status, domain, industry, data, metadata, provenance, valid_from
                    FROM spine.current_entities
                    WHERE tenant_id = ${tenantId} AND entity_type = ${entityType}
                    ORDER BY valid_from DESC LIMIT ${limit}`
        : await sql`SELECT canonical_id, entity_type, name, status, domain, industry, data, metadata, provenance, valid_from
                    FROM spine.current_entities
                    WHERE tenant_id = ${tenantId}
                    ORDER BY valid_from DESC LIMIT ${limit}`;
      return c.json({ data: rows });
    } catch (error) {
      const response = serviceError(error);
      return c.json(response.body, response.status);
    }
  });

  /**
   * Canonical KPI records — authorized projection for the Business
   * Context surface. Reads spine.kpi_records (the canonical write plane
   * for KPICanonicalWriter). `domain` must be a canonical KPIDomain —
   * unknown values fail closed (400), unauthorized values deny (403),
   * and absent scope filters to the actor's granted domains.
   */
  app.get("/api/v1/spine/kpis", async (c) => {
    try {
      const tenantId = requireTenant(c.req.raw);
      const actorId = requireActor(c.req.raw);
      const sql = database(c.env as NeonWorkbenchBindings);
      if (resolveDomainParam(c.req.query("domain")?.trim()).kind === "invalid") {
        return c.json({ error: "unknown_projection_domain" }, 400);
      }
      if (!(await canonicalTenantRegistered(sql, tenantId))) {
        return c.json(unregisteredTenantProjection(tenantId));
      }
      await ensureCanonicalMembership(
        sql,
        tenantId,
        actorId,
        c.req.raw.headers.get("x-user-email") ?? undefined,
        c.req.raw.headers.get("x-user-role") ?? undefined
      );
      const scope = await resolveProjectionScope(sql, tenantId, actorId);
      const param = resolveDomainParam(c.req.query("domain")?.trim());
      if (param.kind === "invalid") {
        return c.json({ error: "unknown_projection_domain" }, 400);
      }
      const requested = param.kind === "domain" ? param.domain : undefined;
      // An explicit domain must be inside the granted set — even for
      // unrestricted actors, whose scope equals all *activated* domains
      // plus Executive, never arbitrary rows.
      if (requested && !scope.domains.includes(requested)) {
        return c.json({ error: "projection_not_authorized", domain: requested }, 403);
      }
      // Zero accepted grants is an explicit authorization state, not an
      // empty dataset — deny rather than return a misleading empty 200.
      // JIT least-privilege maps new members to role-viewer (partial_read),
      // so an ordinary member lands here until governance assigns an
      // accepted grant.
      if (scope.domains.length === 0) {
        return c.json({ error: "no_read_authority" }, 403);
      }
      const limit = boundedLimit(c.req.query("limit"), 50);
      // Stored domain values can arrive lowercase from producers — compare
      // canonicalized on both sides. The read is always bounded to the
      // granted set: "unrestricted" means all activated domains, not all
      // rows in the table.
      const granted = (requested ? [requested] : scope.domains).map((d) => d.toLowerCase());
      const rows = await sql`
        SELECT kpi_id, metric_name, metric_key, domain, value, normalized_value,
               unit, currency, target_value, target_type, previous_value, trend,
               direction, status, period, entity_type, entity_id, dimension_set,
               last_calculated_at, freshness_at, source_system, updated_at
        FROM spine.kpi_records
        WHERE tenant_id = ${tenantId}
          AND status_lifecycle = 'active'
          AND LOWER(domain) = ANY(${granted})
          -- Per-record governance: only tenant-wide records flow through
          -- this shared projection until record-level ACL exists.
          AND COALESCE(visibility_scope, 'tenant') = 'tenant'
          AND COALESCE(classification, 'internal') IN ('internal', 'public')
        ORDER BY updated_at DESC
        LIMIT ${limit}
      `;
      return c.json({ data: rows, tenant_id: tenantId, count: rows.length });
    } catch (error) {
      const response = serviceError(error);
      return c.json(response.body, response.status);
    }
  });

  /**
   * Canonical Work records — non-terminal Work for the Business Context
   * projection, ordered by canonical priority then due_at. `department`
   * accepts a canonical domain or a known department slug and resolves
   * to the owning domain; unknown values fail closed (400). Scoped reads
   * match context_contract.department slugs OR Work linked through the
   * canonical KPI→Signal→Work chain to an authorized-domain Signal —
   * signal-generated Work is not lost when its context contract lacks a
   * department.
   */
  app.get("/api/v1/spine/work", async (c) => {
    try {
      const tenantId = requireTenant(c.req.raw);
      const actorId = requireActor(c.req.raw);
      const sql = database(c.env as NeonWorkbenchBindings);
      if (resolveDepartmentParam(c.req.query("department")?.trim()).kind === "invalid") {
        return c.json({ error: "unknown_projection_department" }, 400);
      }
      if (!(await canonicalTenantRegistered(sql, tenantId))) {
        return c.json(unregisteredTenantProjection(tenantId));
      }
      await ensureCanonicalMembership(
        sql,
        tenantId,
        actorId,
        c.req.raw.headers.get("x-user-email") ?? undefined,
        c.req.raw.headers.get("x-user-role") ?? undefined
      );
      const scope = await resolveProjectionScope(sql, tenantId, actorId);
      const param = resolveDepartmentParam(c.req.query("department")?.trim());
      if (param.kind === "invalid") {
        return c.json({ error: "unknown_projection_department" }, 400);
      }
      const requested = param.kind === "domain" ? param.domain : undefined;
      if (requested && !scope.domains.includes(requested)) {
        return c.json({ error: "projection_not_authorized", domain: requested }, 403);
      }
      const mine = c.req.query("mine") === "true";
      // Domain-scoped Work requires at least one accepted grant; mine=true
      // is exempt — owner-scope is its own authority.
      if (!mine && scope.domains.length === 0) {
        return c.json({ error: "no_read_authority" }, 403);
      }
      const limit = boundedLimit(c.req.query("limit"), 50);
      const grantedDomains = (requested ? [requested] : scope.domains).map((d) =>
        d.toLowerCase()
      );
      const grantedDepartments = requested
        ? [...KPI_DOMAIN_DEPARTMENTS[requested]]
        : scope.departments;
      // owner_id may carry the actor's external id or the canonical
      // tenant_users.id — match both. Owner-scope is its own authority
      // (your own Work is always visible to you).
      const memberId = scope.memberId ?? actorId;
      const rows = mine
        ? await sql`
            SELECT w.work_id, w.work_type, w.title, w.objective, w.status, w.priority,
                   w.due_at, w.owner_id, w.current_holder, w.handoff_state, w.next_action,
                   w.verification_state, w.reconciliation_state, w.related_entity_ids,
                   w.context_contract ->> 'department' AS department, w.updated_at
            FROM spine.work_records w
            WHERE w.tenant_id = ${tenantId}
              AND w.status NOT IN ('completed', 'verified', 'cancelled')
              AND w.owner_id IN (${actorId}, ${memberId})
            ORDER BY CASE w.priority
                       WHEN 'urgent' THEN 0 WHEN 'high' THEN 1
                       WHEN 'medium' THEN 2 ELSE 3 END,
                     w.due_at ASC NULLS LAST
            LIMIT ${limit}
          `
        : await sql`
            SELECT w.work_id, w.work_type, w.title, w.objective, w.status, w.priority,
                   w.due_at, w.owner_id, w.current_holder, w.handoff_state, w.next_action,
                   w.verification_state, w.reconciliation_state, w.related_entity_ids,
                   w.context_contract ->> 'department' AS department, w.updated_at
            FROM spine.work_records w
            WHERE w.tenant_id = ${tenantId}
              AND w.status NOT IN ('completed', 'verified', 'cancelled')
              -- Per-record sensitivity in the context contract must not
              -- flow into shared projections until record ACL exists.
              AND (
                w.context_contract ->> 'sensitivity_level' IS NULL
                OR w.context_contract ->> 'sensitivity_level' IN ('internal', 'public', 'standard', 'normal')
              )
              AND (
                LOWER(w.context_contract ->> 'department') = ANY(${grantedDepartments})
                OR EXISTS (
                  SELECT 1
                  FROM spine.kpi_signal_links l
                  JOIN spine.signal_records s
                    ON s.signal_id = l.signal_id AND s.tenant_id = l.tenant_id
                  WHERE l.work_id = w.work_id
                    AND LOWER(s.domain) = ANY(${grantedDomains})
                )
              )
            ORDER BY CASE w.priority
                       WHEN 'urgent' THEN 0 WHEN 'high' THEN 1
                       WHEN 'medium' THEN 2 ELSE 3 END,
                     w.due_at ASC NULLS LAST
            LIMIT ${limit}
          `;
      return c.json({ data: rows, tenant_id: tenantId, count: rows.length });
    } catch (error) {
      const response = serviceError(error);
      return c.json(response.body, response.status);
    }
  });

  /**
   * Canonical Signal records — live-lifecycle Signals for the Business
   * Context projection (active / acknowledged / investigating /
   * work_created; resolved and dismissed are terminal and excluded).
   * Top-level severity is canonical — never buried in payload. Optional
   * domain scope matches signal_records.domain.
   */
  app.get("/api/v1/spine/signals", async (c) => {
    try {
      const tenantId = requireTenant(c.req.raw);
      const actorId = requireActor(c.req.raw);
      const sql = database(c.env as NeonWorkbenchBindings);
      if (resolveDomainParam(c.req.query("domain")?.trim()).kind === "invalid") {
        return c.json({ error: "unknown_projection_domain" }, 400);
      }
      if (!(await canonicalTenantRegistered(sql, tenantId))) {
        return c.json(unregisteredTenantProjection(tenantId));
      }
      await ensureCanonicalMembership(
        sql,
        tenantId,
        actorId,
        c.req.raw.headers.get("x-user-email") ?? undefined,
        c.req.raw.headers.get("x-user-role") ?? undefined
      );
      const scope = await resolveProjectionScope(sql, tenantId, actorId);
      const param = resolveDomainParam(c.req.query("domain")?.trim());
      if (param.kind === "invalid") {
        return c.json({ error: "unknown_projection_domain" }, 400);
      }
      const requested = param.kind === "domain" ? param.domain : undefined;
      if (requested && !scope.domains.includes(requested)) {
        return c.json({ error: "projection_not_authorized", domain: requested }, 403);
      }
      if (scope.domains.length === 0) {
        return c.json({ error: "no_read_authority" }, 403);
      }
      const limit = boundedLimit(c.req.query("limit"), 50);
      const granted = (requested ? [requested] : scope.domains).map((d) => d.toLowerCase());
      const rows = await sql`
        SELECT signal_id, signal_type, domain, severity, priority, status,
               direction, current_value, baseline_value, delta, delta_percent,
               entity_id, entity_type, impact, evidence, recommended_work,
               source_kpi_id, resolution, resolved_at, first_seen_at,
               last_seen_at, metadata, updated_at
        FROM spine.signal_records
        WHERE tenant_id = ${tenantId}
          -- Operational status AND lifecycle both gate a live projection:
          -- an archived/deleted record must not resurface as live.
          AND status IN ('active', 'acknowledged', 'investigating', 'work_created')
          AND COALESCE(status_lifecycle, 'active') = 'active'
          AND LOWER(domain) = ANY(${granted})
          AND COALESCE(visibility_scope, 'tenant') = 'tenant'
          AND COALESCE(classification, 'internal') IN ('internal', 'public')
        ORDER BY CASE severity
                   WHEN 'critical' THEN 0 WHEN 'high' THEN 1
                   WHEN 'medium' THEN 2 WHEN 'low' THEN 3 ELSE 4 END,
                 last_seen_at DESC NULLS LAST
        LIMIT ${limit}
      `;
      return c.json({ data: rows, tenant_id: tenantId, count: rows.length });
    } catch (error) {
      const response = serviceError(error);
      return c.json(response.body, response.status);
    }
  });

  /** Operational Views (projected typed fields for emails, chats, deals, invoices, meetings, accounts, tasks) */
  app.get("/api/v1/spine/operational/:view", async (c) => {
    try {
      const tenantId = requireTenant(c.req.raw);
      const sql = database(c.env as NeonWorkbenchBindings);
      const limit = boundedLimit(c.req.query("limit"), 50);
      const view = c.req.param("view").toLowerCase();

      let rows: Record<string, unknown>[] = [];
      switch (view) {
        case "emails":
          rows = await sql`
            SELECT id, canonical_id, account_id, sender_name, sender_email, recipient_emails,
                   cc_emails, subject, preview, body, attachments, has_attachments, thread_id,
                   received_at, source_provider, created_at, updated_at
            FROM spine.v_operational_emails
            WHERE tenant_id = ${tenantId}
            ORDER BY received_at DESC NULLS LAST, updated_at DESC
            LIMIT ${limit}
          `;
          break;
        case "chats":
          rows = await sql`
            SELECT id, canonical_id, channel_id, channel_name, user_name, user_email,
                   content, reactions, thread_ts, parent_ts, sent_at, source_provider, created_at
            FROM spine.v_operational_chats
            WHERE tenant_id = ${tenantId}
            ORDER BY sent_at DESC NULLS LAST, created_at DESC
            LIMIT ${limit}
          `;
          break;
        case "deals":
          rows = await sql`
            SELECT id, canonical_id, account_id, deal_name, amount, amount_usd, currency,
                   stage, probability, expected_close_date, actual_close_date, assigned_to,
                   status, source_provider, created_at, updated_at
            FROM spine.v_operational_deals
            WHERE tenant_id = ${tenantId}
            ORDER BY expected_close_date ASC NULLS LAST, updated_at DESC
            LIMIT ${limit}
          `;
          break;
        case "invoices":
          rows = await sql`
            SELECT id, canonical_id, account_id, invoice_number, amount, amount_cents, currency,
                   status, due_at, paid_at, line_items, source_provider, created_at, updated_at
            FROM spine.v_operational_invoices
            WHERE tenant_id = ${tenantId}
            ORDER BY due_at DESC NULLS LAST, updated_at DESC
            LIMIT ${limit}
          `;
          break;
        case "meetings":
          rows = await sql`
            SELECT id, canonical_id, account_id, title, organizer_name, organizer_email,
                   attendees, started_at, ended_at, transcript, summary, action_items,
                   source_provider, created_at
            FROM spine.v_operational_meetings
            WHERE tenant_id = ${tenantId}
            ORDER BY started_at DESC NULLS LAST, created_at DESC
            LIMIT ${limit}
          `;
          break;
        case "accounts":
          rows = await sql`
            SELECT id, canonical_id, account_name, domain, tier, arr_usd, health_score,
                   lifecycle_stage, csm_assigned, status, source_provider, created_at, updated_at
            FROM spine.v_operational_accounts
            WHERE tenant_id = ${tenantId}
            ORDER BY arr_usd DESC NULLS LAST, updated_at DESC
            LIMIT ${limit}
          `;
          break;
        case "tasks":
          rows = await sql`
            SELECT id, canonical_id, title, description, status, priority, due_at,
                   assigned_to, related_canonical_id, source_provider, created_at, updated_at
            FROM spine.v_operational_tasks
            WHERE tenant_id = ${tenantId}
            ORDER BY due_at ASC NULLS LAST, updated_at DESC
            LIMIT ${limit}
          `;
          break;
        default:
          return c.json({ error: "unknown_operational_view", view }, 404);
      }

      return c.json({ data: rows, view, tenant_id: tenantId, count: rows.length });
    } catch (error) {
      const response = serviceError(error);
      return c.json(response.body, response.status);
    }
  });

  /** Unified Entity 360 view for an account, showing cross-domain operational metrics and activities */
  app.get("/api/v1/spine/operational/entity360/:id", async (c) => {
    try {
      const tenantId = requireTenant(c.req.raw);
      const sql = database(c.env as NeonWorkbenchBindings);
      const id = c.req.param("id");

      const rows = await sql`
        SELECT canonical_id, entity_type, name, domain, status, health_score, arr_usd,
               open_deals_count, open_deals_pipeline_usd, pending_invoices_count,
               pending_invoices_due_usd, recent_emails_count, recent_chats_count,
               recent_meetings_count, open_tasks_count, last_interaction_at
        FROM spine.v_entity360
        WHERE tenant_id = ${tenantId} AND (canonical_id = ${id} OR id::text = ${id})
        LIMIT 1
      `;

      if (rows.length === 0) {
        return c.json({ error: "entity360_not_found", id }, 404);
      }

      return c.json({ data: rows[0], tenant_id: tenantId });
    } catch (error) {
      const response = serviceError(error);
      return c.json(response.body, response.status);
    }
  });

  /**
   * Account attention DTO — the full Business Context → KPI → Signal → Work
   * chain for one Account in a single projection payload.
   *
   * The Workbench renders: what condition exists, why, what evidence supports
   * it, how current/complete the evidence is, the signal lifecycle, the linked
   * Work (owner, status, next action), and verification state. A bare score is
   * never projected — every signal carries its evidence and coverage facts.
   */
  app.get("/api/v1/spine/accounts/:id/attention", async (c) => {
    try {
      const tenantId = requireTenant(c.req.raw);
      const sql = database(c.env as NeonWorkbenchBindings);
      const id = c.req.param("id");

      const accountRows = await sql`
        SELECT canonical_id, entity_type, name, domain, status, health_score, arr_usd,
               open_deals_count, open_deals_pipeline_usd, pending_invoices_count,
               pending_invoices_due_usd, open_tasks_count, last_interaction_at
        FROM spine.v_entity360
        WHERE tenant_id = ${tenantId} AND (canonical_id = ${id} OR id::text = ${id})
        LIMIT 1
      `;

      // Canonical KPI signals for this account, joined through the chain to
      // their linked Work. signal_records.metadata carries explanation,
      // coverage, quality, confidence and freshness from the evaluator.
      const signalRows = await sql`
        SELECT s.signal_id, s.signal_type, s.severity, s.priority, s.status,
               s.current_value, s.baseline_value, s.delta, s.delta_percent,
               s.evidence, s.recommended_work, s.source_kpi_id,
               s.resolution, s.resolved_at, s.resolved_by,
               s.first_seen_at, s.last_seen_at, s.updated_at, s.metadata,
               l.chain_state, l.work_id AS linked_work_id,
               w.title AS work_title, w.status AS work_status,
               w.priority AS work_priority, w.owner_id AS work_owner_id,
               w.next_action AS work_next_action, w.due_at AS work_due_at,
               w.verification_state AS work_verification_state,
               w.reconciliation_state AS work_reconciliation_state
        FROM spine.signal_records s
        LEFT JOIN spine.kpi_signal_links l
          ON l.signal_id = s.signal_id AND l.tenant_id = s.tenant_id
        LEFT JOIN spine.work_records w
          ON w.work_id = l.work_id AND w.tenant_id = s.tenant_id
        WHERE s.tenant_id = ${tenantId}
          AND (s.entity_id = ${id} OR s.entity_id = ${accountRows[0]?.canonical_id ?? id})
        ORDER BY s.last_seen_at DESC NULLS LAST
        LIMIT 50
      `;

      const signals = signalRows.map((s: Record<string, unknown>) => {
        const meta = (s.metadata ?? {}) as Record<string, unknown>;
        return {
          signal_id: s.signal_id,
          kpi_id: s.source_kpi_id,
          kpi_definition_version: meta.kpi_definition_version ?? null,
          condition: s.signal_type,
          severity: s.severity,
          lifecycle: s.status,
          observed_value: s.current_value,
          baseline_value: s.baseline_value,
          delta: s.delta,
          delta_percent: s.delta_percent,
          explanation: meta.explanation ?? null,
          confidence: meta.confidence ?? null,
          coverage: meta.coverage ?? null,
          quality: meta.quality ?? null,
          source_freshness: meta.source_freshness ?? null,
          valid_until: meta.valid_until ?? null,
          dedupe_key: meta.dedupe_key ?? s.signal_id,
          evidence: s.evidence ?? [],
          recommended_work: s.recommended_work ?? null,
          first_seen_at: s.first_seen_at,
          last_seen_at: s.last_seen_at,
          resolved_at: s.resolved_at,
          resolution: s.resolution,
          work: s.linked_work_id
            ? {
                work_id: s.linked_work_id,
                chain_state: s.chain_state,
                title: s.work_title,
                status: s.work_status,
                priority: s.work_priority,
                owner_id: s.work_owner_id,
                next_action: s.work_next_action,
                due_at: s.work_due_at,
                verification_state: s.work_verification_state,
                reconciliation_state: s.work_reconciliation_state,
              }
            : null,
        };
      });

      return c.json({
        tenant_id: tenantId,
        account: accountRows[0] ?? null,
        account_found: accountRows.length > 0,
        signals,
        generated_at: new Date().toISOString(),
      });
    } catch (error) {
      const response = serviceError(error);
      return c.json(response.body, response.status);
    }
  });

  /**
   * Canonical KPI signals for a set of entities — the Projection Engine's
   * read path for the Signal → Work chain. Same join as the Account
   * attention DTO, generalized: each signal carries its metadata
   * (explanation, coverage, quality, confidence, freshness) and its linked
   * Work state inline, so the composed SharedWorkbench can project the full
   * evidence-to-action chain without a second query.
   *
   * Tenant-scoped; internal service boundary only (called by the Gateway /
   * Projection Engine via service binding, never the browser directly).
   */
  app.post("/api/v1/spine/signals", async (c) => {
    try {
      const tenantId = requireTenant(c.req.raw);
      const sql = database(c.env as NeonWorkbenchBindings);
      const body = (await c.req.json().catch(() => ({}))) as {
        entity_ids?: string[];
        limit?: number;
      };
      const entityIds = (body.entity_ids ?? []).filter(Boolean).slice(0, 50);
      if (entityIds.length === 0) return c.json({ signals: [] });
      const limit = Math.min(body.limit ?? 100, 200);

      const signalRows = await sql`
        SELECT s.signal_id, s.entity_id, s.entity_type, s.signal_type, s.severity,
               s.priority, s.status, s.current_value, s.baseline_value, s.delta,
               s.delta_percent, s.evidence, s.recommended_work, s.source_kpi_id,
               s.resolution, s.resolved_at, s.resolved_by,
               s.first_seen_at, s.last_seen_at, s.updated_at, s.metadata,
               l.chain_state, l.work_id AS linked_work_id,
               w.title AS work_title, w.status AS work_status,
               w.priority AS work_priority, w.owner_id AS work_owner_id,
               w.next_action AS work_next_action, w.due_at AS work_due_at,
               w.verification_state AS work_verification_state,
               w.reconciliation_state AS work_reconciliation_state
        FROM spine.signal_records s
        LEFT JOIN spine.kpi_signal_links l
          ON l.signal_id = s.signal_id AND l.tenant_id = s.tenant_id
        LEFT JOIN spine.work_records w
          ON w.work_id = l.work_id AND w.tenant_id = s.tenant_id
        WHERE s.tenant_id = ${tenantId}
          AND s.entity_id = ANY(${entityIds})
        ORDER BY s.last_seen_at DESC NULLS LAST
        LIMIT ${limit}
      `;

      const signals = signalRows.map((s: Record<string, unknown>) => {
        const meta = (s.metadata ?? {}) as Record<string, unknown>;
        return {
          signal_id: s.signal_id,
          entity_id: s.entity_id,
          entity_type: s.entity_type,
          kpi_id: s.source_kpi_id,
          condition: s.signal_type,
          severity: s.severity,
          lifecycle: s.status,
          observed_value: s.current_value,
          baseline_value: s.baseline_value,
          delta: s.delta,
          delta_percent: s.delta_percent,
          explanation: meta.explanation ?? null,
          confidence: meta.confidence ?? null,
          coverage: meta.coverage ?? null,
          quality: meta.quality ?? null,
          source_freshness: meta.source_freshness ?? null,
          valid_until: meta.valid_until ?? null,
          evidence: s.evidence ?? [],
          recommended_work: s.recommended_work ?? null,
          first_seen_at: s.first_seen_at,
          last_seen_at: s.last_seen_at,
          resolved_at: s.resolved_at,
          resolution: s.resolution,
          work: s.linked_work_id
            ? {
                work_id: s.linked_work_id,
                chain_state: s.chain_state,
                title: s.work_title,
                status: s.work_status,
                priority: s.work_priority,
                owner_id: s.work_owner_id,
                next_action: s.work_next_action,
                due_at: s.work_due_at,
                verification_state: s.work_verification_state,
                reconciliation_state: s.work_reconciliation_state,
              }
            : null,
        };
      });

      return c.json({ signals });
    } catch (error) {
      const response = serviceError(error);
      return c.json(response.body, response.status);
    }
  });

  app.get("/api/v1/spine/knowledge", async (c) => {
    try {
      const tenantId = requireTenant(c.req.raw);
      const sql = database(c.env as NeonWorkbenchBindings);
      const rows =
        await sql`SELECT id, canonical_id, title, document_type, source_provider, source_reference,
                                    storage_provider, storage_key, mime_type, metadata, updated_at
                             FROM knowledge.documents
                             WHERE tenant_id = ${tenantId} AND status = 'active'
                             ORDER BY updated_at DESC LIMIT ${boundedLimit(c.req.query("limit"), 20)}`;
      return c.json({ data: rows });
    } catch (error) {
      const response = serviceError(error);
      return c.json(response.body, response.status);
    }
  });

  app.get("/api/v1/spine/memories", async (c) => {
    try {
      const tenantId = requireTenant(c.req.raw);
      const sql = database(c.env as NeonWorkbenchBindings);
      const rows =
        await sql`SELECT id, canonical_id, memory_type, scope, lifecycle, content, confidence,
                                    relevance, related_canonical_ids, evidence_ids, metadata, updated_at
                             FROM continuity.memories
                             WHERE tenant_id = ${tenantId} AND lifecycle IN ('triaged', 'promoted')
                             ORDER BY relevance DESC, updated_at DESC LIMIT ${boundedLimit(c.req.query("limit"), 20)}`;
      return c.json({ data: rows });
    } catch (error) {
      const response = serviceError(error);
      return c.json(response.body, response.status);
    }
  });

  app.get("/api/v1/spine/discovery", async (c) => {
    try {
      const tenantId = requireTenant(c.req.raw);
      const actorId = c.req.raw.headers.get("x-user-id")?.trim() || "system";
      const sql = database(c.env as NeonWorkbenchBindings);

      const [
        overview,
        _activities,
        _entities,
        _knowledge,
        memories,
        connectors,
        marketplaceInstalls,
      ] = await Promise.all([
        sql`SELECT * FROM product.workbench_overview WHERE tenant_id = ${tenantId} LIMIT 1`,
        sql`SELECT id FROM spine.activities WHERE tenant_id = ${tenantId} LIMIT 1`,
        sql`SELECT canonical_id FROM spine.current_entities WHERE tenant_id = ${tenantId} LIMIT 1`,
        sql`SELECT id FROM knowledge.documents WHERE tenant_id = ${tenantId} LIMIT 1`,
        sql`SELECT id, updated_at FROM continuity.memories WHERE tenant_id = ${tenantId} ORDER BY updated_at DESC LIMIT 1`,
        sql`SELECT connector_id FROM spine_connectors WHERE tenant_id = ${tenantId} AND status = 'active'`,
        sql`SELECT installation_id, package_key, package_type, state, created_at
            FROM marketplace_installations
            WHERE tenant_id = ${tenantId}`,
      ]);

      let availableConnectors = 0;
      let connectedConnectors = 0;
      let degradedConnectors = 0;

      if (connectors.length > 0) {
        const connectorIds = connectors.map((row) => row.connector_id as string);
        const installationRows = await sql`
          SELECT connector_id, state
          FROM spine_connector_installations
          WHERE tenant_id = ${tenantId} AND connector_id = ${connectorIds}
        `;
        const installed = new Set(
          installationRows
            .filter((row) => row.state && row.state !== "pending")
            .map((row) => row.connector_id as string)
        );
        connectedConnectors = installationRows.filter(
          (row) => row.state === "connected" || row.state === "active"
        ).length;
        degradedConnectors = installationRows.filter(
          (row) => row.state === "degraded" || row.state === "error"
        ).length;
        availableConnectors = connectors.length - installed.size;
      }

      const pendingApprovals = await sql`
        SELECT COUNT(*)::text AS count
        FROM governance_proposals
        WHERE tenant_id = ${tenantId} AND status = 'pending'
      `;

      const body: WorkspaceDiscoveryResponse = {
        contractVersion: "2026-07-29.1",
        traceId: c.req.raw.headers.get("x-trace-id") || `spine-discovery-${Date.now()}`,
        generatedAt: new Date().toISOString(),
        state:
          overview.length === 1 && overview[0].completed_steps === overview[0].total_steps
            ? "ready"
            : overview.length === 1
              ? "partial"
              : "pending",
        principal: {
          userId: actorId,
          displayName: actorId,
          roles: [],
          permissions: [],
        },
        workspace: overview[0]
          ? {
              tenantId: overview[0].tenant_id as string,
              workspaceId: overview[0].workspace_id as string,
              spineNetworkId: overview[0].spine_network_id as string,
              name: overview[0].name as string,
              environment: normalizeWorkspaceEnvironment(overview[0].environment),
            }
          : {
              tenantId,
              workspaceId: tenantId,
              spineNetworkId: tenantId,
              name: "Default Workspace",
              environment: "development",
            },
        navigation: [
          {
            id: "operational",
            label: "Operational",
            items: [
              {
                id: "activities",
                label: "Activities",
                route: "/api/v1/spine/activities",
                projectionId: "spine.activities",
                visibility: "visible",
                access: "read",
              },
              {
                id: "entities",
                label: "Entities",
                route: "/api/v1/spine/entities",
                projectionId: "spine.current_entities",
                visibility: "visible",
                access: "read",
              },
              {
                id: "knowledge",
                label: "Knowledge",
                route: "/api/v1/spine/knowledge",
                projectionId: "knowledge.documents",
                visibility: "visible",
                access: "read",
              },
              {
                id: "memories",
                label: "Continuity",
                route: "/api/v1/spine/memories",
                projectionId: "continuity.memories",
                visibility: "visible",
                access: "read",
              },
            ],
          },
        ],
        connectors: {
          available: availableConnectors,
          connected: connectedConnectors,
          degraded: degradedConnectors,
          syncRunning: 0,
        },
        capabilities: [],
        approvals: {
          pending: Number((pendingApprovals[0] as { count?: string | number })?.count || 0),
          urgent: 0,
        },
        continuity: {
          freshness: memories[0]?.updated_at
            ? new Date(memories[0].updated_at as string).toISOString()
            : new Date().toISOString(),
          lastHydratedAt: memories[0]?.updated_at || undefined,
          contextAvailable: memories.length > 0,
        },
        activation: {
          complete:
            overview.length === 1 && overview[0].completed_steps === overview[0].total_steps,
          blockers: [],
        },
        health: {
          gateway: "healthy",
          spine: "healthy",
          integrations: connectedConnectors > 0 ? "healthy" : "degraded",
        },
        marketplaceInstallations: marketplaceInstalls.map((installation) => ({
          installationId: String(installation.installation_id),
          packageKey: String(installation.package_key),
          packageType: String(installation.package_type),
          status: String(installation.state),
          installedAt: installation.created_at
            ? new Date(String(installation.created_at)).toISOString()
            : undefined,
        })),
      };

      return c.json(body);
    } catch (error) {
      const response = serviceError(error);
      return c.json(response.body, response.status);
    }
  });
}
