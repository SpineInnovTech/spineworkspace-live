import type {
  CapabilityMetadataLookup,
  CapabilityRouteDescriptor,
  CapabilityRouteLookup,
  CapabilitySourceKind,
  ConnectionBinding,
  ConnectionBindingLookup,
  JSONSchema,
  SemanticCapability,
  ToolCapability,
} from "@spineworkspace/capability";

export type NeonSqlFunction = (
  strings: TemplateStringsArray,
  ...values: unknown[]
) => PromiseLike<Record<string, unknown>[]>;

export interface CapabilityToolRegistration {
  sourceKind: CapabilitySourceKind;
  registrationOrigin: "canonical_seed" | "discovered" | "manual";
  reviewStatus: "pending" | "approved" | "rejected";
}

/** Host Connected Environment inventory record — discovery plane.
 *  Records that a host asset exists and the capability envelope it advertises
 *  (capability classes, not tool schemas). Eligibility for governed routes is
 *  established separately by spine.connection_binding. */
export interface HostEnvironmentAsset {
  readonly id: string;
  readonly host: string;
  readonly assetKind:
    | "agent" | "model" | "skill" | "workflow" | "automation" | "schedule"
    | "task" | "mcp_server" | "plugin" | "native_tool" | "connected_app"
    | "runtime" | "sandbox" | "browser" | "memory" | "resource";
  readonly assetId: string;
  readonly provider?: string;
  readonly transport?: "mcp" | "host_api" | "native_oauth" | "local" | "a2a";
  readonly capabilityClasses: readonly string[];
  readonly lifecycleState: "discovered" | "attached" | "retired";
  readonly authorizationState:
    | "unknown" | "authenticated" | "unauthorized" | "expired" | "revoked";
  readonly healthState: "unknown" | "healthy" | "degraded" | "unavailable";
  readonly observedAt?: string;
  readonly inventoryEpoch?: number;
  readonly evidence?: Record<string, unknown>;
}

interface SemanticRow extends Record<string, unknown> {
  id: string;
  domain: string;
  name: string;
  description: string;
  input_schema: unknown;
  output_schema: unknown;
  semantic_intent: string | null;
  evidence_requirements: unknown;
  policy_refs: unknown;
}

interface ToolRow extends Record<string, unknown> {
  id: string;
  capability_id: string;
  provider: string;
  version: string;
  connection_type: string;
  operation: string;
  input_schema: unknown;
  output_schema: unknown;
  risk_class: ToolCapability["riskClass"];
  reversibility: ToolCapability["reversibility"];
  effect_signature: unknown;
  scopes: unknown;
  enabled: boolean;
  route: ToolCapability["route"] | null;
  transport: ToolCapability["transport"] | null;
  source_kind: CapabilitySourceKind;
}

interface RouteRow extends Record<string, unknown> {
  route_id: string;
  capability_id: string;
  connection_binding_id: string;
  tool_or_action_name: string;
  transport: CapabilityRouteDescriptor["transport"];
  risk_class: CapabilityRouteDescriptor["riskClass"];
  requires_approval: boolean;
  allowed_roles: unknown;
  allowed_task_types: unknown;
  estimated_cost: string | null;
  latency_class: CapabilityRouteDescriptor["latencyClass"] | null;
}

interface BindingRow extends Record<string, unknown> {
  id: string;
  tenant_id: string;
  workspace_id: string;
  host: string;
  provider: string | null;
  transport: ConnectionBinding["transport"];
  authorization_status: ConnectionBinding["authorizationStatus"];
  granted_scopes: unknown;
  discovered_at: string;
  expires_at: string | null;
  capability_version: string;
  health: ConnectionBinding["health"];
  policy_refs: unknown;
}

interface HostAssetRow extends Record<string, unknown> {
  id: string;
  tenant_id: string;
  workspace_id: string;
  host: string;
  asset_kind: HostEnvironmentAsset["assetKind"];
  asset_id: string;
  provider: string | null;
  transport: HostEnvironmentAsset["transport"] | null;
  capability_classes: unknown;
  lifecycle_state: HostEnvironmentAsset["lifecycleState"];
  authorization_state: HostEnvironmentAsset["authorizationState"];
  health_state: HostEnvironmentAsset["healthState"];
  observed_at: string;
  inventory_epoch: number;
  evidence: unknown;
}

/**
 * Durable Neon-backed Capability Fabric registry owned by Integration Management.
 *
 * This repository stores control-plane metadata only. Provider credentials,
 * OAuth tokens and session secrets are deliberately outside this boundary.
 */
export class NeonCapabilityRegistryStore
  implements CapabilityMetadataLookup, CapabilityRouteLookup, ConnectionBindingLookup
{
  constructor(private readonly sql: NeonSqlFunction) {}

  async listBindings(query: {
    tenantId: string;
    workspaceId: string;
    capabilityId?: string;
  }): Promise<readonly ConnectionBinding[]> {
    const rows = query.capabilityId
      ? ((await this.sql`
          SELECT DISTINCT b.id, b.tenant_id, b.workspace_id, b.host, b.provider,
            b.transport, b.authorization_status, b.granted_scopes, b.discovered_at,
            b.expires_at, b.capability_version, b.health, b.policy_refs
          FROM spine.connection_binding b
          JOIN platform.capability_routes r
            ON r.connection_binding_id = b.id
          WHERE b.tenant_id = ${query.tenantId}
            AND b.workspace_id = ${query.workspaceId}
            AND r.capability_id = ${query.capabilityId}
            AND r.enabled = TRUE
          ORDER BY b.id
        `) as BindingRow[])
      : ((await this.sql`
          SELECT id, tenant_id, workspace_id, host, provider, transport,
            authorization_status, granted_scopes, discovered_at, expires_at,
            capability_version, health, policy_refs
          FROM spine.connection_binding
          WHERE tenant_id = ${query.tenantId}
            AND workspace_id = ${query.workspaceId}
          ORDER BY id
        `) as BindingRow[]);
    return rows.map(toBinding);
  }

  async getSemantic(capabilityId: string): Promise<SemanticCapability | undefined> {
    const rows = (await this.sql`
      SELECT id, domain, name, description,
             input_schema, output_schema, semantic_intent,
             evidence_requirements, policy_refs
        FROM platform.semantic_capabilities
       WHERE id = ${capabilityId}
         AND status = 'active'
       LIMIT 1
    `) as SemanticRow[];
    return rows[0] ? toSemantic(rows[0]) : undefined;
  }

  async listTools(capabilityId?: string): Promise<readonly ToolCapability[]> {
    const rows = capabilityId
      ? ((await this.sql`
          SELECT id, capability_id, provider, version, connection_type, operation,
                 input_schema, output_schema, risk_class, reversibility,
                 effect_signature, scopes, enabled, route, transport, source_kind
            FROM platform.tool_capabilities
           WHERE capability_id = ${capabilityId}
           ORDER BY id
        `) as ToolRow[])
      : ((await this.sql`
          SELECT id, capability_id, provider, version, connection_type, operation,
                 input_schema, output_schema, risk_class, reversibility,
                 effect_signature, scopes, enabled, route, transport, source_kind
            FROM platform.tool_capabilities
           ORDER BY capability_id, id
        `) as ToolRow[]);
    return rows.map(toTool);
  }

  async listSemantics(): Promise<readonly SemanticCapability[]> {
    const rows = (await this.sql`
      SELECT id, domain, name, description,
             input_schema, output_schema, semantic_intent,
             evidence_requirements, policy_refs
        FROM platform.semantic_capabilities
       WHERE status = 'active'
       ORDER BY id
    `) as SemanticRow[];
    return rows.map(toSemantic);
  }

  async listRoutes(query: {
    tenantId: string;
    workspaceId: string;
    capabilityId?: string;
  }): Promise<readonly CapabilityRouteDescriptor[]> {
    const rows = query.capabilityId
      ? ((await this.sql`
          SELECT route_id, capability_id, connection_binding_id, tool_or_action_name,
                 transport, risk_class, requires_approval, allowed_roles,
                 allowed_task_types, estimated_cost, latency_class
            FROM platform.capability_routes
           WHERE tenant_id = ${query.tenantId}
             AND workspace_id = ${query.workspaceId}
             AND capability_id = ${query.capabilityId}
             AND enabled = TRUE
           ORDER BY route_id
        `) as RouteRow[])
      : ((await this.sql`
          SELECT route_id, capability_id, connection_binding_id, tool_or_action_name,
                 transport, risk_class, requires_approval, allowed_roles,
                 allowed_task_types, estimated_cost, latency_class
            FROM platform.capability_routes
           WHERE tenant_id = ${query.tenantId}
             AND workspace_id = ${query.workspaceId}
             AND enabled = TRUE
           ORDER BY route_id
        `) as RouteRow[]);
    return rows.map(toRoute);
  }

  async upsertSemantic(capability: SemanticCapability, version = "1"): Promise<void> {
    await this.sql`
      INSERT INTO platform.semantic_capabilities (
        id, domain, name, description, input_schema, output_schema,
        semantic_intent, evidence_requirements, policy_refs,
        version, status, created_at, updated_at
      ) VALUES (
        ${capability.id}, ${capability.domain}, ${capability.name}, ${capability.description},
        ${JSON.stringify(capability.inputSchema)}::jsonb,
        ${capability.outputSchema ? JSON.stringify(capability.outputSchema) : null}::jsonb,
        ${capability.semanticIntent ?? null},
        ${[...(capability.evidenceRequirements ?? [])]},
        ${[...(capability.policyRefs ?? [])]},
        ${version}, 'active', now(), now()
      )
      ON CONFLICT (id) DO UPDATE SET
        domain = EXCLUDED.domain,
        name = EXCLUDED.name,
        description = EXCLUDED.description,
        input_schema = EXCLUDED.input_schema,
        output_schema = EXCLUDED.output_schema,
        semantic_intent = EXCLUDED.semantic_intent,
        evidence_requirements = EXCLUDED.evidence_requirements,
        policy_refs = EXCLUDED.policy_refs,
        version = EXCLUDED.version,
        status = EXCLUDED.status,
        updated_at = now()
    `;
  }

  async upsertTool(tool: ToolCapability, registration: CapabilityToolRegistration): Promise<void> {
    if (tool.sourceKind && tool.sourceKind !== registration.sourceKind) {
      throw new Error(
        `Tool ${tool.id} sourceKind ${tool.sourceKind} does not match registration ${registration.sourceKind}`
      );
    }

    // Discovery != execution. A discovered mutating tool is disabled until its
    // review is explicitly approved even if the caller supplied enabled:true.
    const enabled =
      tool.enabled &&
      (registration.registrationOrigin !== "discovered" ||
        tool.riskClass === "read" ||
        registration.reviewStatus === "approved");

    await this.sql`
      INSERT INTO platform.tool_capabilities (
        id, capability_id, provider, version, connection_type, operation,
        input_schema, output_schema, risk_class, reversibility, effect_signature,
        scopes, enabled, route, transport, source_kind,
        registration_origin, review_status, created_at, updated_at
      ) VALUES (
        ${tool.id}, ${tool.capabilityId}, ${tool.provider}, ${tool.version},
        ${tool.connectionType}, ${tool.operation},
        ${JSON.stringify(tool.inputSchema)}::jsonb,
        ${tool.outputSchema ? JSON.stringify(tool.outputSchema) : null}::jsonb,
        ${tool.riskClass}, ${tool.reversibility},
        ${JSON.stringify(tool.effectSignature)}::jsonb,
        ${[...tool.scopes]}, ${enabled}, ${tool.route ?? null}, ${tool.transport ?? null},
        ${registration.sourceKind}, ${registration.registrationOrigin},
        ${registration.reviewStatus}, now(), now()
      )
      ON CONFLICT (id) DO UPDATE SET
        capability_id = EXCLUDED.capability_id,
        provider = EXCLUDED.provider,
        version = EXCLUDED.version,
        connection_type = EXCLUDED.connection_type,
        operation = EXCLUDED.operation,
        input_schema = EXCLUDED.input_schema,
        output_schema = EXCLUDED.output_schema,
        risk_class = EXCLUDED.risk_class,
        reversibility = EXCLUDED.reversibility,
        effect_signature = EXCLUDED.effect_signature,
        scopes = EXCLUDED.scopes,
        enabled = EXCLUDED.enabled,
        route = EXCLUDED.route,
        transport = EXCLUDED.transport,
        source_kind = EXCLUDED.source_kind,
        registration_origin = EXCLUDED.registration_origin,
        review_status = EXCLUDED.review_status,
        updated_at = now()
    `;
  }

  async upsertRoute(
    route: CapabilityRouteDescriptor,
    tenantId: string,
    workspaceId: string
  ): Promise<void> {
    await this.sql`
      INSERT INTO platform.capability_routes (
        route_id, tenant_id, workspace_id, capability_id, connection_binding_id,
        tool_or_action_name, transport, risk_class, requires_approval,
        allowed_roles, allowed_task_types, estimated_cost, latency_class,
        enabled, created_at, updated_at
      ) VALUES (
        ${route.routeId}, ${tenantId}, ${workspaceId}, ${route.capabilityId},
        ${route.connectionBindingId}, ${route.toolOrActionName}, ${route.transport},
        ${route.riskClass}, ${route.requiresApproval}, ${[...route.allowedRoles]},
        ${[...route.allowedTaskTypes]}, ${route.estimatedCost ?? null},
        ${route.latencyClass ?? null}, TRUE, now(), now()
      )
      ON CONFLICT (route_id) DO UPDATE SET
        tenant_id = EXCLUDED.tenant_id,
        workspace_id = EXCLUDED.workspace_id,
        capability_id = EXCLUDED.capability_id,
        connection_binding_id = EXCLUDED.connection_binding_id,
        tool_or_action_name = EXCLUDED.tool_or_action_name,
        transport = EXCLUDED.transport,
        risk_class = EXCLUDED.risk_class,
        requires_approval = EXCLUDED.requires_approval,
        allowed_roles = EXCLUDED.allowed_roles,
        allowed_task_types = EXCLUDED.allowed_task_types,
        estimated_cost = EXCLUDED.estimated_cost,
        latency_class = EXCLUDED.latency_class,
        enabled = TRUE,
        updated_at = now()
    `;
  }

  // ── Host Connected Environment inventory (discovery plane) ──────────────

  async upsertHostAsset(
    asset: HostEnvironmentAsset,
    tenantId: string,
    workspaceId: string
  ): Promise<void> {
    await this.sql`
      INSERT INTO platform.host_environment_inventory (
        id, tenant_id, workspace_id, host, asset_kind, asset_id,
        provider, transport, capability_classes,
        lifecycle_state, authorization_state, health_state,
        observed_at, inventory_epoch, evidence, created_at, updated_at
      ) VALUES (
        ${asset.id}, ${tenantId}, ${workspaceId}, ${asset.host},
        ${asset.assetKind}, ${asset.assetId},
        ${asset.provider ?? null}, ${asset.transport ?? null},
        ${[...asset.capabilityClasses]},
        ${asset.lifecycleState}, ${asset.authorizationState}, ${asset.healthState},
        COALESCE(${asset.observedAt ?? null}::timestamptz, now()),
        ${asset.inventoryEpoch ?? 1},
        ${JSON.stringify(asset.evidence ?? {})}::jsonb, now(), now()
      )
      ON CONFLICT (tenant_id, workspace_id, host, asset_kind, asset_id)
      DO UPDATE SET
        provider = EXCLUDED.provider,
        transport = EXCLUDED.transport,
        capability_classes = EXCLUDED.capability_classes,
        lifecycle_state = EXCLUDED.lifecycle_state,
        authorization_state = EXCLUDED.authorization_state,
        health_state = EXCLUDED.health_state,
        observed_at = EXCLUDED.observed_at,
        inventory_epoch = EXCLUDED.inventory_epoch,
        evidence = EXCLUDED.evidence,
        updated_at = now()
    `;
  }

  async listHostAssets(query: {
    tenantId: string;
    workspaceId: string;
    host?: string;
    assetKind?: string;
  }): Promise<readonly HostEnvironmentAsset[]> {
    const rows = (await this.sql`
      SELECT id, tenant_id, workspace_id, host, asset_kind, asset_id,
             provider, transport, capability_classes,
             lifecycle_state, authorization_state, health_state,
             observed_at, inventory_epoch, evidence
        FROM platform.host_environment_inventory
       WHERE tenant_id = ${query.tenantId}
         AND workspace_id = ${query.workspaceId}
         AND (${query.host ?? null}::text IS NULL OR host = ${query.host ?? null})
         AND (${query.assetKind ?? null}::text IS NULL OR asset_kind = ${query.assetKind ?? null})
       ORDER BY asset_kind, asset_id
    `) as HostAssetRow[];
    return rows.map(toHostAsset);
  }
}

function toSemantic(row: SemanticRow): SemanticCapability {
  return Object.freeze({
    id: row.id,
    domain: row.domain,
    name: row.name,
    description: row.description,
    inputSchema: asJsonSchema(row.input_schema),
    outputSchema: row.output_schema == null ? undefined : asJsonSchema(row.output_schema),
    semanticIntent: row.semantic_intent ?? undefined,
    evidenceRequirements: Object.freeze(asStringArray(row.evidence_requirements)),
    policyRefs: Object.freeze(asStringArray(row.policy_refs)),
  });
}

function toTool(row: ToolRow): ToolCapability {
  const signature = asObject(row.effect_signature);
  return Object.freeze({
    id: row.id,
    capabilityId: row.capability_id,
    provider: row.provider,
    version: row.version,
    connectionType: row.connection_type,
    operation: row.operation,
    inputSchema: asJsonSchema(row.input_schema),
    outputSchema: row.output_schema == null ? undefined : asJsonSchema(row.output_schema),
    riskClass: row.risk_class,
    reversibility: row.reversibility,
    effectSignature: {
      kind: String(signature.kind ?? ""),
      operation: String(
        signature.operation ?? "read"
      ) as ToolCapability["effectSignature"]["operation"],
      targetType: String(signature.targetType ?? ""),
    },
    scopes: Object.freeze(asStringArray(row.scopes)),
    enabled: Boolean(row.enabled),
    sourceKind: row.source_kind,
    route: row.route ?? undefined,
    transport: row.transport ?? undefined,
  });
}

function toRoute(row: RouteRow): CapabilityRouteDescriptor {
  return Object.freeze({
    capabilityId: row.capability_id,
    connectionBindingId: row.connection_binding_id,
    routeId: row.route_id,
    toolOrActionName: row.tool_or_action_name,
    transport: row.transport,
    riskClass: row.risk_class,
    requiresApproval: Boolean(row.requires_approval),
    allowedRoles: Object.freeze(asStringArray(row.allowed_roles)),
    allowedTaskTypes: Object.freeze(asStringArray(row.allowed_task_types)),
    estimatedCost: row.estimated_cost ?? undefined,
    latencyClass: row.latency_class ?? undefined,
  });
}

function asJsonSchema(value: unknown): JSONSchema {
  return asObject(value) as JSONSchema;
}

function asObject(value: unknown): Record<string, unknown> {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  if (typeof value === "string") {
    try {
      const parsed: unknown = JSON.parse(value);
      return parsed && typeof parsed === "object" && !Array.isArray(parsed)
        ? (parsed as Record<string, unknown>)
        : {};
    } catch {
      return {};
    }
  }
  return {};
}

function asStringArray(value: unknown): string[] {
  if (Array.isArray(value)) return value.filter((item): item is string => typeof item === "string");
  if (typeof value === "string") {
    try {
      const parsed: unknown = JSON.parse(value);
      if (Array.isArray(parsed)) {
        return parsed.filter((item): item is string => typeof item === "string");
      }
    } catch {
      return [];
    }
  }
  return [];
}

function toHostAsset(row: HostAssetRow): HostEnvironmentAsset {
  return Object.freeze({
    id: row.id,
    host: row.host,
    assetKind: row.asset_kind,
    assetId: row.asset_id,
    provider: row.provider ?? undefined,
    transport: row.transport ?? undefined,
    capabilityClasses: Object.freeze(asStringArray(row.capability_classes)),
    lifecycleState: row.lifecycle_state,
    authorizationState: row.authorization_state,
    healthState: row.health_state,
    observedAt: row.observed_at,
    inventoryEpoch: row.inventory_epoch,
    evidence: asObject(row.evidence),
  });
}

function toBinding(row: BindingRow): ConnectionBinding {
  return Object.freeze({
    id: row.id,
    tenantId: row.tenant_id,
    workspaceId: row.workspace_id,
    host: row.host,
    provider: row.provider ?? undefined,
    transport: row.transport,
    authorizationStatus: row.authorization_status,
    grantedScopes: Object.freeze(asStringArray(row.granted_scopes)),
    discoveredAt: row.discovered_at,
    expiresAt: row.expires_at ?? undefined,
    capabilityVersion: row.capability_version,
    health: row.health,
    policyRefs: Object.freeze(asStringArray(row.policy_refs)),
  });
}
