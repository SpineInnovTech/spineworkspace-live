"use client";

import { useState, useMemo } from "react";
import { getConfig, type UserProfile } from "@/lib/env";
import { getConnectorLogo } from "@/lib/connector-logos";
import {
  filterConnectors,
  groupConnectorsByOrigin,
  canConfigureConnector,
  ConnectorConfigurationManager,
} from "@/lib/connector-manager";

interface ConfigManagerPanelProps {
  userProfile: UserProfile;
  onConnectorSelect?: (connectorId: string) => void;
}

/**
 * Configuration Manager Panel
 * Displays profile-aware and connector-aware configuration options.
 */
export function ConfigManagerPanel({ userProfile, onConnectorSelect }: ConfigManagerPanelProps) {
  const config = getConfig();
  const [configManager] = useState(() => new ConnectorConfigurationManager(userProfile));

  // Get available connectors for this profile
  const availableConnectors = useMemo(
    () =>
      filterConnectors(config.connectors.enabledConnectors, {
        enabledOnly: true,
        allowedProfiles: [userProfile],
      }),
    [userProfile, config]
  );

  // Group by origin for display
  const groupedConnectors = useMemo(
    () => groupConnectorsByOrigin(availableConnectors),
    [availableConnectors]
  );

  // Get profile configuration
  const profileConfig = config.auth.profiles[userProfile];
  const userPermissions = profileConfig.permissions;

  const handleConnectorSelect = (connectorId: string) => {
    if (canConfigureConnector(connectorId, userProfile)) {
      onConnectorSelect?.(connectorId);
    }
  };

  return (
    <div className="space-y-6">
      {/* Profile Information */}
      <div className="rounded-lg border border-border bg-card p-4">
        <h3 className="text-sm font-medium">Your Profile</h3>
        <div className="mt-3 space-y-2 text-xs text-muted-foreground">
          <div>
            <span className="font-medium">Role:</span> {profileConfig.role}
          </div>
          <div>
            <span className="font-medium">Workspace:</span> {profileConfig.workspaceId}
          </div>
          <div>
            <span className="font-medium">Permissions:</span> {userPermissions.length}
          </div>
        </div>
      </div>

      {/* Connector Configuration */}
      <div className="space-y-3">
        <h3 className="text-sm font-medium">Available Connectors</h3>

        {Object.entries(groupedConnectors).map(([origin, connectors]) => {
          if (connectors.length === 0) return null;

          return (
            <div key={origin} className="space-y-2">
              <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {origin.replace(/_/g, " ")}
              </div>

              <div className="grid gap-2">
                {connectors.map((connector) => {
                  const isAccessible = canConfigureConnector(connector.id, userProfile);
                  const isConfigured = configManager.isConfigured(connector.id);
                  const hasError = !!configManager.getError(connector.id);

                  return (
                    <button
                      key={connector.id}
                      onClick={() => handleConnectorSelect(connector.id)}
                      disabled={!isAccessible}
                      className={`rounded-lg border p-3 text-left text-xs transition-colors ${
                        isAccessible
                          ? "cursor-pointer border-border bg-card hover:bg-secondary"
                          : "border-border/50 bg-muted/50 cursor-not-allowed"
                      } ${isConfigured ? "border-primary/50 bg-primary/5" : ""} ${
                        hasError ? "border-destructive/50 bg-destructive/5" : ""
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="font-medium flex items-center gap-2">
                            {getConnectorLogo(connector.name) && (
                              <img
                                src={getConnectorLogo(connector.name)!}
                                alt=""
                                className="h-4 w-4 object-contain rounded"
                                loading="lazy"
                                crossOrigin="anonymous"
                              />
                            )}
                            {connector.name}
                          </div>
                          <div className="mt-1 text-xs text-muted-foreground">
                            Auth: {connector.authType}
                          </div>
                        </div>
                        <div className="text-right">
                          {isConfigured && (
                            <div className="text-xs font-medium text-primary">✓ Configured</div>
                          )}
                          {hasError && (
                            <div className="text-xs font-medium text-destructive">⚠ Error</div>
                          )}
                          {!isAccessible && (
                            <div className="text-xs text-muted-foreground">Restricted</div>
                          )}
                        </div>
                      </div>
                      {connector.features.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {connector.features.slice(0, 3).map((feature) => (
                            <span
                              key={feature}
                              className="rounded bg-secondary px-2 py-0.5 text-xs text-secondary-foreground"
                            >
                              {feature}
                            </span>
                          ))}
                          {connector.features.length > 3 && (
                            <span className="text-xs text-muted-foreground">
                              +{connector.features.length - 3} more
                            </span>
                          )}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Feature Flags */}
      <div className="rounded-lg border border-border bg-card p-4">
        <h3 className="text-sm font-medium">Available Features</h3>
        <div className="mt-3 space-y-2 text-xs">
          {Object.entries(config.features).map(([feature, enabled]) => (
            <div key={feature} className="flex items-center justify-between">
              <span className="capitalize text-muted-foreground">{feature.replace(/_/g, " ")}</span>
              <span className={enabled ? "text-primary" : "text-muted-foreground"}>
                {enabled ? "✓" : "○"}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Route Access Information */}
      <div className="rounded-lg border border-border bg-card p-4">
        <h3 className="text-sm font-medium">Accessible Routes</h3>
        <div className="mt-3 space-y-1 text-xs">
          {Object.entries(config.routing.routes).map(([route, routeConfig]) => {
            const isAccessible = routeConfig.requiresProfile.includes(userProfile);
            return (
              isAccessible && (
                <div key={route} className="flex items-center gap-2 text-muted-foreground">
                  <span className="text-primary">✓</span>
                  <code className="text-xs">{route}</code>
                </div>
              )
            );
          })}
        </div>
      </div>

      {/* Environment Info (Debug Mode) */}
      {config.observability.debug && (
        <div className="rounded-lg border border-border/50 bg-muted/50 p-4">
          <h3 className="text-xs font-medium text-muted-foreground">Environment Info</h3>
          <div className="mt-2 space-y-1 font-mono text-xs text-muted-foreground">
            <div>Environment: {config.app.environment}</div>
            <div>Profile: {userProfile}</div>
            <div>Connectors Enabled: {config.connectors.enabledConnectors.length}</div>
            <div>Features: {Object.values(config.features).filter(Boolean).length}/5</div>
          </div>
        </div>
      )}
    </div>
  );
}
