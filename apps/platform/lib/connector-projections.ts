/**
 * Connector Projections — Transform host connector definitions into platform views
 *
 * The platform DOES NOT OWN connectors. Connectors are defined and managed by the HOST system.
 * The platform PROJECTS host connectors into its own address space for use in:
 * - Discovery: understanding available connectors and their capabilities
 * - Configuration: displaying connector options for user configuration
 * - Network: visualizing connector relationships and state
 *
 * All connector data flows FROM the host via:
 * - GET /api/v1/connectors (host connector catalog)
 * - GET /api/v1/connectors/{id} (host connector details)
 * - GET /api/v1/connectors/{id}/state (host connector state/health)
 *
 * The platform is a PURE VIEW LAYER — it fetches, projects, and displays host connectors.
 */

import type { Connector, ConnectorCategory, ConnectorOrigin, ConnectorType } from "./data";

/**
 * Connector Projection - pure mapping from host to platform view
 */
export interface ConnectorProjection {
  /** Host connector ID (authoritative) */
  hostId: string;

  /** Platform projection of the connector */
  projection: Connector;

  /** Last sync time from host */
  syncedAt: Date;

  /** Whether this is a live projection (true) or cached (false) */
  isLive: boolean;
}

/**
 * Fetch connector projections from the host system
 * The host is the system of record for all connector definitions
 */
export async function fetchConnectorProjections(): Promise<ConnectorProjection[]> {
  try {
    // In development, return empty (components fall back to static data)
    // In production, this hits the host discovery API
    if (process.env.NODE_ENV === "development") {
      return [];
    }

    const response = await fetch("/api/v1/connectors", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      // Include credentials if this is same-origin
      credentials: "include",
    });

    if (!response.ok) {
      console.error("[ConnectorProjection] Failed to fetch host connectors:", response.status);
      return [];
    }

    const data = await response.json();

    // Transform host connectors into platform projections
    return Array.isArray(data) ? data.map(projectConnector) : [];
  } catch (error) {
    console.error("[ConnectorProjection] Error fetching host connectors:", error);
    return [];
  }
}

/**
 * Project a host connector into platform view
 */
function projectConnector(hostConnector: any): ConnectorProjection {
  // Map host connector shape to platform Connector shape
  const projection: Connector = {
    id: hostConnector.id || hostConnector.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    name: hostConnector.name,
    category: (hostConnector.category || "other") as ConnectorCategory,
    type: (hostConnector.type || "api") as ConnectorType,
    state: hostConnector.state || "idle",
    origin: (hostConnector.origin || "external") as ConnectorOrigin,
    mcp: hostConnector.mcp === true,
  };

  return {
    hostId: hostConnector.id,
    projection,
    syncedAt: new Date(),
    isLive: true,
  };
}

/**
 * Fetch a single connector's state from the host
 * Used to get real-time health, connections, and statistics
 */
export async function fetchConnectorState(connectorId: string) {
  try {
    const response = await fetch(`/api/v1/connectors/${connectorId}/state`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
    });

    if (!response.ok) return null;
    return await response.json();
  } catch (error) {
    console.error(`[ConnectorProjection] Error fetching state for ${connectorId}:`, error);
    return null;
  }
}

/**
 * Fetch connector capabilities from the host
 * Includes supported operations, schemas, transformations
 */
export async function fetchConnectorCapabilities(connectorId: string) {
  try {
    const response = await fetch(`/api/v1/connectors/${connectorId}/capabilities`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
    });

    if (!response.ok) return null;
    return await response.json();
  } catch (error) {
    console.error(`[ConnectorProjection] Error fetching capabilities for ${connectorId}:`, error);
    return null;
  }
}

/**
 * Server action to authorize a connector projection
 * Delegates authorization to the host system
 */
export async function authorizeConnectorProjection(
  connectorId: string,
  credentials: Record<string, any>
) {
  try {
    const response = await fetch(`/api/v1/connectors/${connectorId}/authorize`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(credentials),
    });

    if (!response.ok) {
      throw new Error(`Authorization failed: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error(`[ConnectorProjection] Authorization failed for ${connectorId}:`, error);
    throw error;
  }
}
