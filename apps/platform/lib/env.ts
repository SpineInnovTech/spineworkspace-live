/**
 * Shared environment configuration for SpineWorkspace Platform.
 * Supports profile-aware routing, connector configuration, and user preferences.
 *
 * Team-shared NEXT_PUBLIC_* values (workspace, tenant, gateway, spine) are
 * sourced from `@spineworkspace/config` — the single source of truth linked
 * across every repo/app that communicates with the platform. Platform-specific
 * concerns (profiles, routing, connectors, feature flags) are layered on top.
 */

import { getClientEnv } from "@spineworkspace/config";

import { GATEWAY_ORIGIN } from "./runtime-url-bindings";

/* ============================================================================
 * Profile Types & Routing
 * ========================================================================== */

export type UserProfile =
  | "operator"
  | "integrator"
  | "admin"
  | "analyst"
  | "guest"
  | "member";

export interface ProfileConfig {
  profile: UserProfile;
  workspaceId: string;
  tenantId: string;
  spineNetworkId: string;
  role: string;
  permissions: string[];
}

export interface ConnectorConfig {
  id: string;
  name: string;
  state: "enabled" | "disabled" | "paused";
  origin: string;
  apiEndpoint?: string;
  authType: "oauth" | "api-key" | "basic" | "none";
  features: string[];
}

export interface RouteConfig {
  enabled: boolean;
  requiresAuth: boolean;
  requiresProfile: UserProfile[];
  requiresConnectors: string[];
}

/* ============================================================================
 * Environment Variables Schema
 * ========================================================================== */

export interface EnvironmentConfig {
  // Application
  app: {
    name: string;
    version: string;
    environment: "development" | "preview" | "production";
    debug: boolean;
  };

  // API & Gateway
  api: {
    baseUrl: string;
    gateway: {
      endpoint: string;
      timeout: number;
      retries: number;
      apiKey?: string;
    };
    spine: {
      endpoint: string;
      provider: "gateway-proxy" | "direct";
    };
  };

  // Authentication & Profiles
  auth: {
    provider: "clerk" | "auth0" | "supabase";
    publishableKey: string;
    callbackUrl: string;
    sessionTimeout: number;
    // Profile routing configuration
    profiles: Record<UserProfile, ProfileConfig>;
    defaultProfile: UserProfile;
  };

  // Connectors & Integrations
  connectors: {
    // Nango credential provider
    nango: {
      host: string;
      publicKey: string;
    };
    // Default connector configurations
    defaults: Record<string, ConnectorConfig>;
    // Feature flags by connector
    enabledConnectors: string[];
  };

  // Routing & Navigation
  routing: {
    // Profile-aware route access
    routes: Record<string, RouteConfig>;
    // Redirect rules
    redirects: Record<string, string>;
    // Default landing pages per profile
    defaultRoutes: Record<UserProfile, string>;
  };

  // Feature Flags
  features: {
    workbench: boolean;
    marketplace: boolean;
    governance: boolean;
    twinAgent: boolean;
    mcp: boolean;
  };

  // Observability
  observability: {
    debug: boolean;
    logLevel: "debug" | "info" | "warn" | "error";
    errorTracking?: {
      provider: "sentry" | "none";
      dsn?: string;
    };
  };
}

/* ============================================================================
 * Configuration Loading
 * ========================================================================== */

function parseEnvBoolean(value: string | undefined, defaultValue: boolean): boolean {
  if (!value) return defaultValue;
  return ["true", "1", "yes", "on"].includes(value.toLowerCase());
}

function parseEnvNumber(value: string | undefined, defaultValue: number): number {
  if (!value) return defaultValue;
  const num = parseInt(value, 10);
  return isNaN(num) ? defaultValue : num;
}

export function loadEnvironmentConfig(): EnvironmentConfig {
  // Team-shared values from the linked config package (single source of truth)
  const shared = getClientEnv();

  // Determine environment
  const nodeEnv = process.env.NODE_ENV || "development";
  const deploymentEnv: "development" | "preview" | "production" =
    nodeEnv === "development"
      ? "development"
      : process.env.IW_DEPLOYMENT_ENV === "production" || nodeEnv === "production"
        ? "production"
        : "preview";

  // API base URL from shared config (falls back to local gateway in dev)
  const apiBaseUrl =
    shared.NEXT_PUBLIC_API_BASE_URL ||
    (deploymentEnv === "production" ? GATEWAY_ORIGIN : "http://localhost:8786");

  // Shared identity values reused across every profile
  const workspaceId = shared.NEXT_PUBLIC_WORKSPACE_ID;
  const tenantId = ["iw-customer-zero", "tenant-demo", "tenant_demo", "tenant-a"].includes(
    shared.NEXT_PUBLIC_TENANT_ID
  )
    ? ""
    : shared.NEXT_PUBLIC_TENANT_ID;
  const spineNetworkId = shared.NEXT_PUBLIC_SPINE_NETWORK_ID;

  // Profile configuration
  const profiles: Record<UserProfile, ProfileConfig> = {
    operator: {
      profile: "operator",
      workspaceId,
      tenantId,
      spineNetworkId,
      role: "Operator",
      permissions: ["work.read", "work.operate", "governance.decide", "admin.read"],
    },
    integrator: {
      profile: "integrator",
      workspaceId,
      tenantId,
      spineNetworkId,
      role: "Integrator",
      permissions: ["work.read", "capability.manage", "connector.configure"],
    },
    admin: {
      profile: "admin",
      workspaceId,
      tenantId,
      spineNetworkId,
      role: "Administrator",
      permissions: ["*"],
    },
    analyst: {
      profile: "analyst",
      workspaceId,
      tenantId,
      spineNetworkId,
      role: "Analyst",
      permissions: ["work.read", "reporting.view", "insights.view"],
    },
    guest: {
      profile: "guest",
      workspaceId,
      tenantId,
      spineNetworkId,
      role: "Guest",
      permissions: ["work.read"],
    },
    member: {
      profile: "member",
      workspaceId,
      tenantId,
      spineNetworkId,
      role: "Member",
      permissions: ["work.read"],
    },
  };

  // Connector defaults
  const enabledConnectors = (
    process.env.NEXT_PUBLIC_ENABLED_CONNECTORS ||
    "salesforce,hubspot,github,linear,slack,notion,google-drive,stripe"
  )
    .split(",")
    .map((s) => s.trim());

  const connectorDefaults: Record<string, ConnectorConfig> = {
    salesforce: {
      id: "salesforce",
      name: "Salesforce",
      state: "enabled",
      origin: "crm",
      authType: "oauth",
      features: ["contacts", "opportunities", "accounts", "activities"],
    },
    hubspot: {
      id: "hubspot",
      name: "HubSpot",
      state: "enabled",
      origin: "crm",
      authType: "oauth",
      features: ["contacts", "deals", "tickets", "workflows"],
    },
    github: {
      id: "github",
      name: "GitHub",
      state: "enabled",
      origin: "engineering",
      authType: "oauth",
      features: ["repos", "issues", "prs", "actions"],
    },
    linear: {
      id: "linear",
      name: "Linear",
      state: "enabled",
      origin: "engineering",
      authType: "oauth",
      features: ["issues", "projects", "cycles", "teams"],
    },
    slack: {
      id: "slack",
      name: "Slack",
      state: "enabled",
      origin: "communication",
      authType: "oauth",
      features: ["messages", "channels", "users", "workflows"],
    },
    notion: {
      id: "notion",
      name: "Notion",
      state: "enabled",
      origin: "knowledge",
      authType: "oauth",
      features: ["databases", "pages", "blocks", "users"],
    },
    "google-drive": {
      id: "google-drive",
      name: "Google Drive",
      state: "enabled",
      origin: "storage",
      authType: "oauth",
      features: ["files", "folders", "sharing", "comments"],
    },
    stripe: {
      id: "stripe",
      name: "Stripe",
      state: "enabled",
      origin: "payments",
      authType: "api-key",
      features: ["charges", "customers", "subscriptions", "invoices"],
    },
  };

  // Profile-based route access
  const routeConfig: Record<string, RouteConfig> = {
    "/": {
      enabled: true,
      requiresAuth: true,
      requiresProfile: ["operator", "integrator", "admin", "analyst", "guest"],
      requiresConnectors: [],
    },
    "/my-work": {
      enabled: true,
      requiresAuth: true,
      requiresProfile: ["operator", "integrator", "admin"],
      requiresConnectors: [],
    },
    "/workbench": {
      enabled: parseEnvBoolean(process.env.NEXT_PUBLIC_FEATURE_WORKBENCH, true),
      requiresAuth: true,
      requiresProfile: ["operator", "integrator", "admin"],
      requiresConnectors: [],
    },
    "/network": {
      enabled: parseEnvBoolean(process.env.NEXT_PUBLIC_FEATURE_MARKETPLACE, true),
      requiresAuth: true,
      requiresProfile: ["operator", "integrator", "admin"],
      requiresConnectors: [],
    },
    "/marketplace": {
      enabled: parseEnvBoolean(process.env.NEXT_PUBLIC_FEATURE_MARKETPLACE, true),
      requiresAuth: true,
      requiresProfile: ["operator", "integrator", "admin", "analyst", "guest"],
      requiresConnectors: [],
    },
    "/governance": {
      enabled: parseEnvBoolean(process.env.NEXT_PUBLIC_FEATURE_GOVERNANCE, true),
      requiresAuth: true,
      requiresProfile: ["operator", "admin"],
      requiresConnectors: [],
    },
    "/admin": {
      enabled: true,
      requiresAuth: true,
      requiresProfile: ["admin"],
      requiresConnectors: [],
    },
  };

  const config: EnvironmentConfig = {
    app: {
      name: "SpineWorkspace Platform",
      version: shared.NEXT_PUBLIC_APP_VERSION,
      environment: deploymentEnv,
      debug: parseEnvBoolean(process.env.NEXT_PUBLIC_DEBUG, nodeEnv === "development"),
    },

    api: {
      baseUrl: apiBaseUrl,
      gateway: {
        endpoint: shared.NEXT_PUBLIC_GATEWAY_ENDPOINT || `${apiBaseUrl}/api/v1`,
        timeout: shared.NEXT_PUBLIC_GATEWAY_TIMEOUT,
        retries: shared.NEXT_PUBLIC_GATEWAY_RETRIES,
        apiKey: process.env.AI_GATEWAY_API_KEY,
      },
      spine: {
        endpoint: shared.NEXT_PUBLIC_SPINE_ENDPOINT || `${apiBaseUrl}/api/v1/spine`,
        provider: shared.NEXT_PUBLIC_SPINE_PROVIDER,
      },
    },

    auth: {
      provider:
        (process.env.NEXT_PUBLIC_AUTH_PROVIDER as "clerk" | "auth0" | "supabase") || "clerk",
      publishableKey: process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || "",
      callbackUrl:
        process.env.NEXT_PUBLIC_AUTH_CALLBACK_URL ||
        `${process.env.NEXT_PUBLIC_PLATFORM_URL ?? "http://localhost:3002"}/api/auth/callback`,
      sessionTimeout: shared.NEXT_PUBLIC_SESSION_TIMEOUT,
      profiles,
      defaultProfile: shared.NEXT_PUBLIC_DEFAULT_PROFILE,
    },

    connectors: {
      nango: {
        host: process.env.NEXT_PUBLIC_NANGO_HOST || "https://api.nango.dev",
        publicKey: process.env.NEXT_PUBLIC_NANGO_PUBLIC_KEY || "",
      },
      defaults: connectorDefaults,
      enabledConnectors,
    },

    routing: {
      routes: routeConfig,
      redirects: {
        "/approvals": "/governance",
        "/connectors": "/network",
        "/agents": "/workbench",
        "/communications": "/communications",
      },
      defaultRoutes: {
        operator: "/my-work",
        integrator: "/network",
        admin: "/admin",
        analyst: "/marketplace",
        guest: "/",
        member: "/my-work",
      },
    },

    features: {
      workbench: parseEnvBoolean(process.env.NEXT_PUBLIC_FEATURE_WORKBENCH, true),
      marketplace: parseEnvBoolean(process.env.NEXT_PUBLIC_FEATURE_MARKETPLACE, true),
      governance: parseEnvBoolean(process.env.NEXT_PUBLIC_FEATURE_GOVERNANCE, true),
      twinAgent: parseEnvBoolean(process.env.NEXT_PUBLIC_FEATURE_TWIN_AGENT, true),
      mcp: parseEnvBoolean(process.env.NEXT_PUBLIC_FEATURE_MCP, true),
    },

    observability: {
      debug: parseEnvBoolean(process.env.NEXT_PUBLIC_DEBUG, nodeEnv === "development"),
      logLevel:
        (process.env.NEXT_PUBLIC_LOG_LEVEL as "debug" | "info" | "warn" | "error") || "info",
      errorTracking: process.env.NEXT_PUBLIC_SENTRY_DSN
        ? {
            provider: "sentry",
            dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
          }
        : undefined,
    },
  };

  return config;
}

/* ============================================================================
 * Singleton instance
 * ========================================================================== */

let cachedConfig: EnvironmentConfig | null = null;

export function getConfig(): EnvironmentConfig {
  if (!cachedConfig) {
    cachedConfig = loadEnvironmentConfig();
  }
  return cachedConfig;
}

// Re-export common helpers
export function getDefaultRoute(profile: UserProfile): string {
  return getConfig().routing.defaultRoutes[profile];
}

export function isRouteEnabled(route: string, userProfile?: UserProfile): boolean {
  const routeConfig = getConfig().routing.routes[route];
  if (!routeConfig?.enabled) return false;
  if (userProfile && routeConfig.requiresProfile.length > 0) {
    return routeConfig.requiresProfile.includes(userProfile);
  }
  return true;
}

export function getConnectorConfig(connectorId: string): ConnectorConfig | undefined {
  return getConfig().connectors.defaults[connectorId];
}

export function isConnectorEnabled(connectorId: string): boolean {
  return getConfig().connectors.enabledConnectors.includes(connectorId);
}
