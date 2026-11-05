import { pathSegment, requireValue, type GovernedTransport } from "../transport.js";

export interface WorkspaceEntitiesOptions {
  type?: string;
  limit?: number;
}

export interface RegisterConnectorInput {
  connector: string;
  entityTypes?: string[];
}

export interface KnowledgeSearchOptions {
  q: string;
  limit?: number;
}

/**
 * Spine projections and the tenant's workspace connector view.
 *
 * These read Spine truth through the Gateway. A workbench never reaches a
 * projection store or a connector registry directly.
 */
export function createWorkspaceApi(transport: GovernedTransport) {
  return {
    /** A role-appropriate Workbench projection for one department. */
    projection: (department: string) =>
      transport.request<Record<string, unknown>>(
        `/api/v1/workspace/projection/${pathSegment(department, "department")}`
      ),

    /** Canonical entities available to the authenticated tenant. */
    entities: (options: WorkspaceEntitiesOptions = {}) =>
      transport.request<Record<string, unknown>>("/api/v1/workspace/entities", {
        query: { type: options.type, limit: options.limit },
      }),

    /** Connectors activated for the authenticated tenant. */
    connectors: () =>
      transport.request<Record<string, unknown>>("/api/v1/workspace/connectors"),

    /** Register a connector through the Gateway-managed flow. */
    registerConnector: (input: RegisterConnectorInput) =>
      transport.request<Record<string, unknown>>("/api/v1/workspace/register-connector", {
        method: "POST",
        body: {
          connector: requireValue(input.connector, "connector"),
          ...(input.entityTypes ? { entityTypes: input.entityTypes } : {}),
        },
      }),
  };
}

/** Tenant knowledge and evidence search. */
export function createKnowledgeApi(transport: GovernedTransport) {
  return {
    search: (options: KnowledgeSearchOptions) =>
      transport.request<Record<string, unknown>>("/api/v1/knowledge/search", {
        query: { q: requireValue(options.q, "q"), limit: options.limit },
      }),
  };
}

/**
 * The semantic continuity interface.
 *
 * The Gateway validates the operation name before forwarding, so a caller
 * cannot reach a storage tool by inventing a path.
 */
export function createSpineNetworkApi(transport: GovernedTransport) {
  return {
    call: (operation: string, args: Record<string, unknown> = {}) =>
      transport.request<Record<string, unknown>>(
        `/api/v1/spine-network/${pathSegment(operation, "operation")}`,
        { method: "POST", body: { arguments: args } }
      ),
  };
}
