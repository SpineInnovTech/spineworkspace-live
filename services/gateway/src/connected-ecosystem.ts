/**
 * Connected Ecosystem evidence facade.
 *
 * This is a read-only, frontend-safe view of the activated runtime. It is not
 * a provider catalog: all routes originate from the Configuration -> Wiring
 * Resolver -> Activation manifest boundary, and the response deliberately
 * excludes connection identifiers, remote endpoints, credentials, and raw
 * provider metadata.
 */

import { getActivatedWorkbenchRuntimeEvidence } from "./workbench-capabilities";

export interface ConnectedEcosystemActor {
  tenantId: string;
  userId: string;
}

export interface ConnectedEcosystemEnv {
  DB?: D1Database;
}

export interface ConnectedEcosystemRouteEvidence {
  /** Stable product capability contract, not a provider endpoint. */
  capabilityId: string;
  provider: string;
  contribution: string;
  capabilities: readonly string[];
  /** Human-readable governed path; no URLs, connection IDs, or credentials. */
  path: readonly string[];
  health: {
    state: "active" | "connected";
    source: "tenant_integration_registry";
  };
}

export interface ConnectedEcosystemIntegrationEvidence {
  provider: string;
  activatedCapabilityIds: readonly string[];
  health: "active" | "connected";
}

export type ConnectedEcosystemWorkContext =
  | {
      state: "active";
      contextId: string;
      route: string;
      viewId: string;
      entity?: { id: string; type: string };
    }
  | { state: "none" }
  | { state: "unavailable" };

export interface ConnectedEcosystemRelationshipSummary {
  verification: "verified";
  entity: { id: string; type: string };
  relationshipCount: number;
  byType: ReadonlyArray<{ type: string; count: number }>;
}

/**
 * Frontend-safe response type for GET /api/v1/workbench/connected-ecosystem.
 * It intentionally omits activated manifest IDs because their internal
 * fingerprint can include connection identifiers used only by the Gateway.
 */
export interface ConnectedEcosystemResponse {
  version: "connected-ecosystem-evidence.v1";
  generatedAt: string;
  activation: {
    source: "bootstrap" | "tenant_spine_config";
    configVersion: string;
    routeCount: number;
  };
  routes: readonly ConnectedEcosystemRouteEvidence[];
  integrations: readonly ConnectedEcosystemIntegrationEvidence[];
  activeWorkContext: ConnectedEcosystemWorkContext;
  /** Present only when the focused entity is verified in the tenant Spine. */
  verifiedRelationshipSummary?: ConnectedEcosystemRelationshipSummary;
}

const CAPABILITY_EVIDENCE: Record<
  string,
  { contribution: string; capabilities: readonly string[] }
> = {
  "salesforce.account.update": {
    contribution: "Keeps the focused Salesforce-backed account current after human review.",
    capabilities: ["Review and update focused account fields"],
  },
  "slack.message.send": {
    contribution: "Delivers a reviewed operational message into the connected Slack workspace.",
    capabilities: ["Send a reviewed channel or thread message"],
  },
  "gmail.message.send": {
    contribution: "Delivers a reviewed plain-text email through the connected Gmail account.",
    capabilities: ["Send a reviewed email message"],
  },
  "google-calendar.event.create": {
    contribution: "Creates a reviewed event in the connected primary calendar.",
    capabilities: ["Create a reviewed calendar event"],
  },
  "jira.issue.create": {
    contribution: "Turns reviewed work into a tracked Jira issue.",
    capabilities: ["Create a reviewed task, bug, or story"],
  },
  "repo.read": {
    contribution: "Reads the connected GitHub organization and repositories through the host plane.",
    capabilities: ["Read repository and organization state"],
  },
  "repo.pr.read": {
    contribution: "Reads pull requests in the connected GitHub organization through the host plane.",
    capabilities: ["Read pull requests"],
  },
  "infrastructure.inspect": {
    contribution: "Inspects connected deployment teams, projects, and repository links through the host plane.",
    capabilities: ["Inspect deployment infrastructure"],
  },
  "db.branch.manage": {
    contribution: "Reaches the connected database organization and its branches through the host plane.",
    capabilities: ["Inspect and manage database branches"],
  },
  "identity.user.manage": {
    contribution: "Reaches the connected identity project and its user records through the host plane.",
    capabilities: ["Inspect and manage project identities"],
  },
  "connector.discover": {
    contribution: "Discovers the connectors already connected inside the reporting host plane.",
    capabilities: ["Discover connected estate"],
  },
  "action.execute": {
    contribution: "Executes governed work through the connected host runtime.",
    capabilities: ["Execute governed work"],
  },
};

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function healthState(value: string): "active" | "connected" {
  return value.trim().toLowerCase() === "active" ? "active" : "connected";
}

function capabilityEvidence(capabilityId: string): {
  contribution: string;
  capabilities: readonly string[];
} {
  return (
    CAPABILITY_EVIDENCE[capabilityId] || {
      contribution:
        "Makes an explicitly activated, governed capability available in the Workbench.",
      capabilities: [capabilityId],
    }
  );
}

function runtimeErrorResponse(error: unknown): Response {
  const status =
    error &&
    typeof error === "object" &&
    "status" in error &&
    typeof (error as { status?: unknown }).status === "number"
      ? (error as { status: number }).status
      : 503;
  const code =
    error &&
    typeof error === "object" &&
    "code" in error &&
    typeof (error as { code?: unknown }).code === "string"
      ? (error as { code: string }).code
      : "connected_ecosystem_unavailable";
  return json(
    {
      error: code,
      message: "The activated connected ecosystem evidence is temporarily unavailable.",
    },
    status >= 400 && status < 600 ? status : 503
  );
}

async function readActiveWorkContext(
  db: D1Database,
  actor: ConnectedEcosystemActor
): Promise<ConnectedEcosystemWorkContext> {
  try {
    const row = await db
      .prepare(
        `SELECT context_id, route, view_id, entity_type, entity_id
           FROM active_work_context
          WHERE tenant_id = ? AND user_id = ? AND expires_at > ?
          LIMIT 1`
      )
      .bind(actor.tenantId, actor.userId, new Date().toISOString())
      .first<{
        context_id?: string | null;
        route?: string | null;
        view_id?: string | null;
        entity_type?: string | null;
        entity_id?: string | null;
      }>();
    if (!row) return { state: "none" };
    return {
      state: "active",
      contextId: row.context_id || "",
      route: row.route || "/",
      viewId: row.view_id || "workspace",
      ...(row.entity_id && row.entity_type
        ? { entity: { id: row.entity_id, type: row.entity_type } }
        : {}),
    };
  } catch {
    // Evidence remains useful without an active-context migration, and the
    // caller should not learn database internals from this optional surface.
    return { state: "unavailable" };
  }
}

async function readVerifiedRelationshipSummary(
  db: D1Database,
  tenantId: string,
  context: ConnectedEcosystemWorkContext
): Promise<ConnectedEcosystemRelationshipSummary | undefined> {
  if (context.state !== "active" || !context.entity) return undefined;

  try {
    const entity = await db
      .prepare(
        `SELECT id, entity_type
           FROM spine_entities
          WHERE tenant_id = ? AND id = ? AND entity_type = ? AND status = 'active'
          LIMIT 1`
      )
      .bind(tenantId, context.entity.id, context.entity.type)
      .first<{ id?: string | null; entity_type?: string | null }>();
    if (!entity?.id || !entity.entity_type) return undefined;

    const result = await db
      .prepare(
        `SELECT relationship_type, COUNT(*) AS relationship_count
           FROM spine_entity_links
          WHERE tenant_id = ? AND (from_entity_id = ? OR to_entity_id = ?)
          GROUP BY relationship_type
          ORDER BY relationship_count DESC, relationship_type ASC
          LIMIT 12`
      )
      .bind(tenantId, entity.id, entity.id)
      .all<{ relationship_type?: string | null; relationship_count?: number | null }>();
    const byType = (result.results || [])
      .filter(
        (row) =>
          Boolean(row.relationship_type) && Number.isFinite(Number(row.relationship_count || 0))
      )
      .map((row) => ({
        type: row.relationship_type || "relationship",
        count: Number(row.relationship_count || 0),
      }));
    return {
      verification: "verified",
      entity: { id: entity.id, type: entity.entity_type },
      relationshipCount: byType.reduce((total, relationship) => total + relationship.count, 0),
      byType,
    };
  } catch {
    // The relationship projection is optional and is absent from some shared
    // D1 migrations. Never replace a safe ecosystem response with a schema
    // diagnostic, and never infer relationships from arbitrary entity JSON.
    return undefined;
  }
}

export async function resolveConnectedEcosystemEvidence(
  env: ConnectedEcosystemEnv,
  actor: ConnectedEcosystemActor
): Promise<ConnectedEcosystemResponse> {
  const db = env.DB;
  if (!db) throw new Error("connected_ecosystem_unavailable");

  const [runtime, activeWorkContext] = await Promise.all([
    getActivatedWorkbenchRuntimeEvidence(db, actor.tenantId),
    readActiveWorkContext(db, actor),
  ]);
  const healthByProviderKey = new Map(
    runtime.integrations.map((integration) => [
      integration.providerConfigKey.trim().toLowerCase(),
      healthState(integration.status),
    ])
  );
  const routes = runtime.manifest.bindings.map((route) => {
    const descriptor = capabilityEvidence(route.capabilityId);
    const health =
      healthByProviderKey.get(route.providerConfigKey.trim().toLowerCase()) || "connected";
    return {
      capabilityId: route.capabilityId,
      provider: route.provider,
      contribution: descriptor.contribution,
      capabilities: [...descriptor.capabilities],
      path: [
        "Workbench",
        "Capability Fabric",
        "Governance approval",
        "Hermes",
        route.adapter === "nango" ? "Activated Nango adapter" : "Host-managed connection",
        `Provider: ${route.provider}`,
      ],
      health: { state: health, source: "tenant_integration_registry" as const },
    } satisfies ConnectedEcosystemRouteEvidence;
  });

  const integrations = [
    ...new Map(
      routes.map((route) => [
        route.provider,
        {
          provider: route.provider,
          activatedCapabilityIds: routes
            .filter((candidate) => candidate.provider === route.provider)
            .map((candidate) => candidate.capabilityId),
          health: route.health.state,
        } satisfies ConnectedEcosystemIntegrationEvidence,
      ])
    ).values(),
  ];

  const verifiedRelationshipSummary = await readVerifiedRelationshipSummary(
    db,
    actor.tenantId,
    activeWorkContext
  );
  return {
    version: "connected-ecosystem-evidence.v1",
    generatedAt: new Date().toISOString(),
    activation: {
      source: runtime.manifest.source,
      configVersion: runtime.manifest.configVersion,
      routeCount: routes.length,
    },
    routes,
    integrations,
    activeWorkContext,
    ...(verifiedRelationshipSummary ? { verifiedRelationshipSummary } : {}),
  };
}

export async function routeConnectedEcosystemRequest(
  request: Request,
  env: ConnectedEcosystemEnv,
  actor: ConnectedEcosystemActor
): Promise<Response | null> {
  const path = new URL(request.url).pathname;
  if (path !== "/api/v1/workbench/connected-ecosystem") return null;
  if (request.method !== "GET") return json({ error: "method_not_allowed" }, 405);
  if (!env.DB) return json({ error: "connected_ecosystem_unavailable" }, 503);

  try {
    return json(await resolveConnectedEcosystemEvidence(env, actor));
  } catch (error) {
    return runtimeErrorResponse(error);
  }
}

export const __test__ = {
  CAPABILITY_EVIDENCE,
};
