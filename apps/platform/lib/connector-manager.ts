/**
 * Connector-aware configuration manager.
 * Handles connector selection, filtering, and profile-based access control.
 */

import { getConfig, getConnectorConfig, isConnectorEnabled, type ConnectorConfig } from "./env";

export type ConnectorOrigin =
  | "crm"
  | "engineering"
  | "communication"
  | "knowledge"
  | "storage"
  | "payments"
  | "analytics";
export type ConnectorAuthType = "oauth" | "api-key" | "basic" | "none";
export type ConnectorState = "enabled" | "disabled" | "paused";

export interface ConnectorAccessControl {
  connectorId: string;
  allowedProfiles: string[];
  allowedOrigins: ConnectorOrigin[];
  requiresApproval: boolean;
}

export interface ConnectorFilterOptions {
  origins?: ConnectorOrigin[];
  authTypes?: ConnectorAuthType[];
  enabledOnly?: boolean;
  allowedProfiles?: string[];
}

/**
 * Filter connectors based on configuration and access control.
 */
export function filterConnectors(
  connectorIds: string[],
  options: ConnectorFilterOptions = {}
): ConnectorConfig[] {
  const { origins, authTypes, enabledOnly = true, allowedProfiles = [] } = options;

  const config = getConfig();
  const result: ConnectorConfig[] = [];

  for (const id of connectorIds) {
    const connector = getConnectorConfig(id);
    if (!connector) continue;

    // Check if enabled
    if (enabledOnly && !isConnectorEnabled(id)) continue;

    // Filter by origin
    if (origins && !origins.includes(connector.origin as ConnectorOrigin)) continue;

    // Filter by auth type
    if (authTypes && !authTypes.includes(connector.authType as ConnectorAuthType)) continue;

    result.push(connector);
  }

  return result;
}

/**
 * Get all available connectors for a user profile.
 */
export function getConnectorsForProfile(userProfile: string): ConnectorConfig[] {
  const config = getConfig();
  return filterConnectors(config.connectors.enabledConnectors, {
    enabledOnly: true,
    allowedProfiles: [userProfile],
  });
}

/**
 * Group connectors by origin for display.
 */
export function groupConnectorsByOrigin(
  connectors: ConnectorConfig[]
): Record<ConnectorOrigin, ConnectorConfig[]> {
  const grouped: Record<ConnectorOrigin, ConnectorConfig[]> = {
    crm: [],
    engineering: [],
    communication: [],
    knowledge: [],
    storage: [],
    payments: [],
    analytics: [],
  };

  for (const connector of connectors) {
    const origin = connector.origin as ConnectorOrigin;
    if (grouped[origin]) {
      grouped[origin].push(connector);
    }
  }

  return grouped;
}

/**
 * Get connector display label with origin badge.
 */
export function getConnectorDisplayLabel(connector: ConnectorConfig): string {
  const originLabel = connector.origin.replace(/_/g, " ");
  return `${connector.name} (${originLabel})`;
}

/**
 * Check if user can configure a specific connector.
 */
export function canConfigureConnector(
  connectorId: string,
  userProfile: string,
  accessControl?: ConnectorAccessControl
): boolean {
  const config = getConfig();

  // Check if connector exists and is enabled
  const connector = getConnectorConfig(connectorId);
  if (!connector || !isConnectorEnabled(connectorId)) {
    return false;
  }

  // Check profile permissions
  if (accessControl?.allowedProfiles) {
    if (!accessControl.allowedProfiles.includes(userProfile)) {
      return false;
    }
  }

  // Only operators and admins can configure connectors
  const configurableProfiles = ["operator", "integrator", "admin"];
  if (!configurableProfiles.includes(userProfile)) {
    return false;
  }

  return true;
}

/**
 * Get connector features available to a user profile.
 */
export function getConnectorFeatures(connectorId: string, userProfile: string): string[] {
  const connector = getConnectorConfig(connectorId);
  if (!connector) return [];

  // Base features
  let features = [...connector.features];

  // Add/restrict features based on profile
  if (userProfile === "analyst") {
    // Analysts have read-only access
    features = features.filter((f) => !["delete", "write", "execute"].some((op) => f.includes(op)));
  }

  if (userProfile === "guest") {
    // Guests have minimal access
    features = features.filter((f) => f.includes("read") || f.includes("view"));
  }

  return features;
}

/**
 * Connector configuration session manager.
 * Tracks which connectors have been configured in the current session.
 */
export class ConnectorConfigurationManager {
  private configuredConnectors: Set<string> = new Set();
  private connectorErrors: Map<string, string> = new Map();
  private userProfile: string;

  constructor(userProfile: string) {
    this.userProfile = userProfile;
  }

  /**
   * Mark a connector as configured.
   */
  markConfigured(connectorId: string): void {
    if (canConfigureConnector(connectorId, this.userProfile)) {
      this.configuredConnectors.add(connectorId);
      this.connectorErrors.delete(connectorId);
    }
  }

  /**
   * Mark a connector as having an error.
   */
  setError(connectorId: string, error: string): void {
    this.connectorErrors.set(connectorId, error);
  }

  /**
   * Get error for a connector (if any).
   */
  getError(connectorId: string): string | undefined {
    return this.connectorErrors.get(connectorId);
  }

  /**
   * Check if a connector is configured.
   */
  isConfigured(connectorId: string): boolean {
    return this.configuredConnectors.has(connectorId);
  }

  /**
   * Get all configured connectors.
   */
  getConfiguredConnectors(): string[] {
    return Array.from(this.configuredConnectors);
  }

  /**
   * Clear configuration for a connector.
   */
  clearConfiguration(connectorId: string): void {
    this.configuredConnectors.delete(connectorId);
    this.connectorErrors.delete(connectorId);
  }

  /**
   * Clear all configurations.
   */
  clearAll(): void {
    this.configuredConnectors.clear();
    this.connectorErrors.clear();
  }

  /**
   * Get configuration status summary.
   */
  getStatus(): {
    configured: string[];
    errors: Map<string, string>;
    total: number;
  } {
    return {
      configured: this.getConfiguredConnectors(),
      errors: new Map(this.connectorErrors),
      total: this.getConfiguredConnectors().length,
    };
  }
}

/**
 * Get OAuth scopes for a connector (defines what the user is authorizing).
 */
export function getConnectorOAuthScopes(connectorId: string): string[] {
  const scopeMap: Record<string, string[]> = {
    salesforce: ["api", "refresh_token", "offline_access"],
    hubspot: ["crm.objects.contacts.read", "crm.objects.deals.read"],
    github: ["repo", "user", "gist", "notifications"],
    linear: ["team:read", "issue:read", "project:read"],
    slack: ["channels:read", "users:read", "chat:write"],
    notion: ["read", "write"],
    "google-drive": ["drive", "drive.readonly"],
    stripe: ["read_write"],
  };

  return scopeMap[connectorId] || [];
}

/**
 * Get authentication flow for a connector.
 */
export function getConnectorAuthFlow(connectorId: string): "oauth" | "api-key" | "manual" {
  const connector = getConnectorConfig(connectorId);
  if (!connector) return "manual";

  switch (connector.authType) {
    case "oauth":
      return "oauth";
    case "api-key":
      return "api-key";
    default:
      return "manual";
  }
}

/**
 * Validate connector configuration before saving.
 */
export function validateConnectorConfig(
  connectorId: string,
  config: Record<string, unknown>
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  const connector = getConnectorConfig(connectorId);
  if (!connector) {
    errors.push(`Connector ${connectorId} not found`);
  }

  if (!config || typeof config !== "object") {
    errors.push("Configuration must be an object");
  }

  // Validate based on auth type
  if (connector?.authType === "api-key" && !config.apiKey) {
    errors.push("API key is required");
  }

  if (connector?.authType === "oauth" && !config.oauthToken) {
    errors.push("OAuth token is required");
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
