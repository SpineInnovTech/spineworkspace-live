/**
 * Canonical Capability Fabric contracts.
 *
 * The conceptual hierarchy this file encodes:
 *
 *   USER INTENT → Semantic Capability → Tool Capability → Connection
 *               → Governance → Authorized Execution Command
 *
 * Provider identity lives on ToolCapability and below. It must not leak upward
 * into SemanticCapability or into Workbench semantics.
 */

/** Minimal structural JSON Schema. Deliberately not a provider-specific type. */
export interface JSONSchema {
  readonly type?: "object" | "array" | "string" | "number" | "integer" | "boolean" | "null";
  readonly properties?: Readonly<Record<string, JSONSchema>>;
  readonly items?: JSONSchema;
  readonly required?: readonly string[];
  readonly enum?: readonly (string | number | boolean | null)[];
  readonly format?: string;
  readonly description?: string;
  readonly additionalProperties?: boolean | JSONSchema;
  readonly minLength?: number;
  readonly maxLength?: number;
  readonly minimum?: number;
  readonly maximum?: number;
}

export type EffectOperation = "create" | "update" | "delete" | "send" | "transition" | "read";

/**
 * What one invocation of a tool capability changes in provider reality.
 *
 * The execution plan stamps its expected effects from this signature and the
 * connector reports observed effects from the same signature, so reconciliation
 * compares like with like instead of two independently invented shapes.
 */
export interface EffectSignature {
  readonly kind: string;
  readonly operation: EffectOperation;
  readonly targetType: string;
}

export type RiskClass = "read" | "low" | "medium" | "high" | "critical";
export type Reversibility = "reversible" | "compensatable" | "irreversible";

export const RISK_CLASSES: readonly RiskClass[] = [
  "read",
  "low",
  "medium",
  "high",
  "critical",
] as const;

export const REVERSIBILITIES: readonly Reversibility[] = [
  "reversible",
  "compensatable",
  "irreversible",
] as const;

/**
 * A semantic capability is what a human or Twin means, expressed without any
 * provider. `email.send`, `crm.account.update`, `finance.refund.issue`.
 */
export interface SemanticCapability {
  readonly id: string;
  readonly domain: string;
  readonly name: string;
  readonly description: string;
  readonly inputSchema: JSONSchema;
  readonly outputSchema?: JSONSchema;
}

/**
 * A tool capability is a versioned provider binding of a semantic capability.
 * `gmail.email.send@2`, `salesforce.account.update@3`.
 */
/**
 * Governing execution route for a tool capability. `connector` dispatches
 * through the Connector service (provider credentials live there);
 * `mcp_pool` dispatches through the MCP Pool governed invocation surface.
 * Default is `connector`. The resolved route is stamped into the immutable
 * execution plan, so the approved planHash binds the route choice.
 */
export type CapabilityRoute = "connector" | "mcp_pool";

export interface ToolCapability {
  readonly id: string;
  readonly capabilityId: string;

  readonly provider: string;
  readonly version: string;

  readonly connectionType: string;
  readonly operation: string;

  readonly inputSchema: JSONSchema;
  readonly outputSchema?: JSONSchema;

  readonly riskClass: RiskClass;
  readonly reversibility: Reversibility;

  readonly effectSignature: EffectSignature;

  readonly scopes: readonly string[];
  readonly enabled: boolean;

  /** Governing execution route. Omitted = "connector". */
  readonly route?: CapabilityRoute;
}

/** Tenant-owned, credentialled instance of a connector definition. */
export type ConnectionStatus = "healthy" | "degraded" | "expired" | "revoked" | "unavailable";

export interface Connection {
  readonly id: string;
  readonly tenantId: string;
  readonly workspaceId: string;
  readonly connectorId: string;
  readonly connectionType: string;
  readonly provider: string;
  readonly grantedScopes: readonly string[];
  readonly status: ConnectionStatus;
  readonly ownerActorId?: string;
  readonly lastCheckedAt?: string;
}

/**
 * The fully bound triple that governance and execution operate on. Nothing
 * downstream of resolution is allowed to re-pick a provider or a connection.
 */
export interface ResolvedCapability {
  readonly semanticCapability: SemanticCapability;
  readonly toolCapability: ToolCapability;
  readonly connectionId: string;
  readonly tenantId: string;
  readonly workspaceId: string;
}

/** Actor/authority context resolved by One Auth, never supplied by a browser. */
export interface ActorContext {
  readonly actorId: string;
  readonly actorType: "human" | "twin" | "agent" | "service";
  readonly tenantId: string;
  readonly workspaceId: string;
  readonly roles: readonly string[];
  readonly permissions: readonly string[];
}

/** Where an intent originated. Used for evidence and for Twin non-authority. */
export interface ExecutionContext {
  readonly correlationId: string;
  readonly origin: "workbench" | "twin" | "mcp" | "automation";
  readonly workId?: string;
  readonly entityId?: string;
  readonly entityType?: string;
  /** Explicit demo mode. Fixture data may only be served when this is true. */
  readonly demoMode?: boolean;
}

/** A user or Twin intent, before any provider is chosen. */
export interface CapabilityIntent {
  readonly capabilityId: string;
  readonly input: Readonly<Record<string, unknown>>;
  readonly preferredProvider?: string;
  readonly connectionId?: string;
}
