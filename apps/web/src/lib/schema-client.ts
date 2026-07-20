/**
 * Schema Client — Helpers for resolving and working with SpineSchema
 *
 * Provides utility functions for:
 * - Fetching schema from gateway
 * - Checking if an entity type is available for this user
 * - Checking if a connector is prioritized
 * - Checking governance defaults
 */

import type { SpineSchema } from "@/contexts/spine-schema-context";

/**
 * Resolve schema from gateway endpoint.
 * Gateway extracts identity from JWT and computes the schema.
 */
export async function resolveSpineSchema(): Promise<SpineSchema> {
  const response = await fetch("/api/v1/schema/resolve", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(
      `Schema resolution failed: ${response.status} ${text.slice(0, 100)}`
    );
  }

  return response.json() as Promise<SpineSchema>;
}

/**
 * Check if an entity type is available in this schema.
 * Used to filter entity views shown in the workbench.
 */
export function isEntityTypeAvailable(
  schema: SpineSchema | null,
  entityType: string
): boolean {
  if (!schema) return true; // Graceful degradation if schema missing
  return schema.entityTypes.includes(entityType);
}

/**
 * Get connector priority order from schema.
 * Used to reorder connectors in the Connect panel.
 */
export function getConnectorPriority(
  schema: SpineSchema | null,
  connectorId: string
): number {
  if (!schema) return 999; // Low priority if schema missing
  const index = schema.connectorPriorities.indexOf(connectorId);
  return index === -1 ? 999 : index;
}

/**
 * Check if a signal type is available in this schema.
 * Used to filter signals shown in entity detail.
 */
export function isSignalTypeAvailable(
  schema: SpineSchema | null,
  signalType: string
): boolean {
  if (!schema) return true; // Graceful degradation
  return schema.signalTypes.includes(signalType);
}

/**
 * Check if a memory category requires approval before promotion.
 * Used in governance gates and memory management UI.
 */
export function requiresApprovalForMemory(
  schema: SpineSchema | null,
  memoryCategory: string
): boolean {
  if (!schema) return false; // No special requirements if schema missing
  return schema.governanceDefaults.requiresApproval.includes(memoryCategory);
}

/**
 * Get Twin activation thresholds for this user.
 * Used to gate Twin UI visibility and behavior.
 */
export function getTwinActivationThresholds(schema: SpineSchema | null) {
  if (!schema) {
    // Sensible defaults if schema missing
    return {
      minMemories: 3,
      minSignals: 1,
      requireCreamy: false,
    };
  }
  return schema.twinContext.activationThresholds;
}

/**
 * Check if Twin should be activated based on current memory/signal counts.
 */
export function shouldActivateTwin(
  schema: SpineSchema | null,
  memoryCount: number,
  signalCount: number
): boolean {
  const thresholds = getTwinActivationThresholds(schema);
  return memoryCount >= thresholds.minMemories && signalCount >= thresholds.minSignals;
}

/**
 * Get identity info from schema (for audit logging, display).
 */
export function getIdentityFromSchema(schema: SpineSchema | null) {
  if (!schema) {
    return {
      role: "unknown",
      department: "unknown",
      industry: "unknown",
      identityComplete: false,
    };
  }

  return {
    role: schema.twinContext.role,
    department: schema.twinContext.department,
    industry: schema.twinContext.industry,
    identityComplete: schema.identityComplete,
  };
}
