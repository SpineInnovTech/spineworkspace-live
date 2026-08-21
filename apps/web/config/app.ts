/**
 * Application Configuration for Spine Workspace Runtime
 * 
 * This file contains the core application configuration that defines
 * how the authenticated Spine Workspace application operates.
 */

/**
 * Application modes.
 */
export type AppMode = "production" | "development" | "staging" | "preview";

/**
 * Application configuration.
 */
export interface AppConfig {
  /** Application mode */
  mode: AppMode;
  /** Application name */
  name: string;
  /** Application version */
  version: string;
  /** Gateway URL */
  gatewayUrl: string;
  /** API timeout in milliseconds */
  apiTimeout: number;
  /** Maximum retry attempts */
  maxRetries: number;
  /** Enable debug logging */
  debug: boolean;
  /** Enable feature flags */
  featureFlags: Record<string, boolean>;
  /** Session configuration */
  session: {
    /** Session timeout in minutes */
    timeoutMinutes: number;
    /** Session cookie name */
    cookieName: string;
    /** Session storage key prefix */
    storagePrefix: string;
  };
  /** Cache configuration */
  cache: {
    /** Default cache TTL in seconds */
    defaultTtl: number;
    /** Maximum cache entries */
    maxEntries: number;
    /** Cache namespace */
    namespace: string;
  };
  /** Telemetry configuration */
  telemetry: {
    /** Enable telemetry */
    enabled: boolean;
    /** Telemetry endpoint */
    endpoint: string;
    /** Sample rate (0-1) */
    sampleRate: number;
  };
}

/**
 * Default application configuration.
 */
export const defaultAppConfig: AppConfig = {
  mode: process.env.NODE_ENV as AppMode || "development",
  name: "Spine Workspace",
  version: process.env.APP_VERSION || "1.0.0",
  gatewayUrl: process.env.GATEWAY_URL || "http://localhost:8787",
  apiTimeout: parseInt(process.env.API_TIMEOUT || "30000"),
  maxRetries: parseInt(process.env.MAX_RETRIES || "3"),
  debug: process.env.DEBUG === "true",
  featureFlags: {
    // Enable experimental features
    experimentalCanvas: process.env.FF_EXPERIMENTAL_CANVAS === "true",
    experimentalTwin: process.env.FF_EXPERIMENTAL_TWIN === "true",
    experimentalGovernance: process.env.FF_EXPERIMENTAL_GOVERNANCE === "true",
    experimentalSearch: process.env.FF_EXPERIMENTAL_SEARCH === "true",
    // Enable new UI
    newNavigation: process.env.FF_NEW_NAVIGATION === "true",
    newDashboard: process.env.FF_NEW_DASHBOARD === "true",
  },
  session: {
    timeoutMinutes: parseInt(process.env.SESSION_TIMEOUT_MINUTES || "480"), // 8 hours
    cookieName: process.env.SESSION_COOKIE_NAME || "spine-session",
    storagePrefix: process.env.SESSION_STORAGE_PREFIX || "spine",
  },
  cache: {
    defaultTtl: parseInt(process.env.CACHE_DEFAULT_TTL || "300"), // 5 minutes
    maxEntries: parseInt(process.env.CACHE_MAX_ENTRIES || "1000"),
    namespace: process.env.CACHE_NAMESPACE || "spine-web",
  },
  telemetry: {
    enabled: process.env.TELEMETRY_ENABLED !== "false",
    endpoint: process.env.TELEMETRY_ENDPOINT || "/api/telemetry",
    sampleRate: parseFloat(process.env.TELEMETRY_SAMPLE_RATE || "0.1"),
  },
};

/**
 * Get the application configuration.
 */
export function getAppConfig(): AppConfig {
  return defaultAppConfig;
}

/**
 * Check if a feature flag is enabled.
 */
export function isFeatureEnabled(flag: string): boolean {
  return defaultAppConfig.featureFlags[flag] || false;
}

/**
 * Get the gateway URL.
 */
export function getGatewayUrl(): string {
  return defaultAppConfig.gatewayUrl;
}

/**
 * Application singleton.
 */
let appConfigInstance: AppConfig | null = null;

/**
 * Initialize the application configuration.
 */
export function initializeAppConfig(config: Partial<AppConfig>): AppConfig {
  appConfigInstance = {
    ...defaultAppConfig,
    ...config,
    featureFlags: {
      ...defaultAppConfig.featureFlags,
      ...config.featureFlags,
    },
  };
  return appConfigInstance;
}

/**
 * Get the initialized application configuration.
 */
export function getInitializedAppConfig(): AppConfig {
  if (!appConfigInstance) {
    return getAppConfig();
  }
  return appConfigInstance;
}
