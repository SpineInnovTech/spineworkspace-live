/**
 * Adaptive Schema Manager & Extension Registry
 *
 * Implements Canon 6.1 §5 and 05-SPINE-SCHEMA-BUSINESS-CONTEXT-STANDARD:
 * - Fixed Base Schema Invariance
 * - Dynamic, namespace-isolated domain extensions for connectors and tools
 * - Collision prevention & provenance tracking
 */

import {
  BaseAccount,
  DomainExtension,
  SchemaInvarianceViolationError,
  validateBaseAccountInvariants,
} from "./account-base-schema.js";

/**
 * Reserved base field names that can never be overwritten by extensions.
 */
export const INVARIANT_BASE_FIELDS = new Set([
  "id",
  "tenant_id",
  "name",
  "domain",
  "lifecycle_stage",
  "owner_id",
  "csm_id",
  "executive_sponsor_id",
  "external_ids",
  "kpis",
  "relations",
  "extensions",
  "created_at",
  "updated_at",
]);

export interface ExtensionRegistrationParams {
  namespace: string;
  connector_source: string;
  schema_version: string;
  attributes: Record<string, unknown>;
  provenance?: {
    raw_payload_id?: string;
    confidence_score?: number;
  };
}

export class AdaptiveSchemaManager {
  /**
   * Attaches an adaptive domain/connector extension to an Account while verifying base invariance.
   */
  public static attachExtension(
    account: BaseAccount,
    params: ExtensionRegistrationParams
  ): BaseAccount {
    // 1. Invariance check on account itself
    const validation = validateBaseAccountInvariants(account);
    if (!validation.valid) {
      throw new SchemaInvarianceViolationError(
        `Cannot attach extension to invalid BaseAccount: ${validation.errors.join(", ")}`
      );
    }

    // 2. Namespace validation
    const ns = params.namespace.trim().toLowerCase();
    if (!ns || ns.length === 0) {
      throw new SchemaInvarianceViolationError("Extension namespace cannot be empty");
    }

    // 3. Collision check against invariant base fields
    if (INVARIANT_BASE_FIELDS.has(ns)) {
      throw new SchemaInvarianceViolationError(
        `Extension namespace "${ns}" collides with protected BaseAccount invariant field`
      );
    }

    // 4. Construct typed extension object
    const extension: DomainExtension = {
      connector_source: params.connector_source,
      schema_version: params.schema_version,
      last_updated_at: new Date().toISOString(),
      attributes: { ...params.attributes },
      provenance: params.provenance,
    };

    // 5. Return updated BaseAccount with updated extensions bag
    return {
      ...account,
      extensions: {
        ...account.extensions,
        [ns]: extension,
      },
      updated_at: new Date().toISOString(),
    };
  }

  /**
   * Retrieves an extension by namespace, returning undefined if not found.
   */
  public static getExtension(
    account: BaseAccount,
    namespace: string
  ): DomainExtension | undefined {
    return account.extensions[namespace.toLowerCase().trim()];
  }

  /**
   * Extracts a specific attribute from an extension.
   */
  public static getExtensionAttribute<T = unknown>(
    account: BaseAccount,
    namespace: string,
    attributeKey: string
  ): T | undefined {
    const ext = this.getExtension(account, namespace);
    if (!ext || !ext.attributes) return undefined;
    return ext.attributes[attributeKey] as T | undefined;
  }

  /**
   * Updates an external ID for an originating SaaS tool.
   */
  public static bindExternalId(
    account: BaseAccount,
    connectorKey: string,
    externalId: string
  ): BaseAccount {
    return {
      ...account,
      external_ids: {
        ...account.external_ids,
        [connectorKey]: externalId,
      },
      updated_at: new Date().toISOString(),
    };
  }
}
