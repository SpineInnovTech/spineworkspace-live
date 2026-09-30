/**
 * Auth + Connectors Microfrontend Types
 * Separate invokable surface for authentication and connector management
 */

import type React from "react";
export type {
  ConnectedTool,
  ConnectedToolsSnapshot,
  WorkspaceDiscoveryLoader,
  WorkspaceDiscoveryState,
} from "../lib/workspace-discovery";

export type ConnectorAvailability = "healthy" | "degraded" | "unhealthy" | "unknown";

export interface ConnectorCatalogEntry {
  id: string;
  name: string;
  domain: string;
  category: string;
  authType: "oauth" | "api_key";
  class: new (config: Record<string, unknown>) => unknown;
  departments?: string[];
  industries?: string[];
  supportedEntities?: string[];
  icon?: string;
  scopes?: string[];
  webhookSupport?: boolean;
  syncMode?: string;
  mcpTools?: string[];
}

// Auth Types
export interface AuthState {
  user: User | null;
  session: Session | null;
  loading: boolean;
  error: string | null;
}

export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  tenantId: string;
  role: string;
  permissions: string[];
  metadata: UserMetadata;
}

export interface UserMetadata {
  onboardingComplete: boolean;
  domain?: string;
  department?: string;
  useCase?: "personal" | "work" | "business";
  connectors?: Record<string, string>;
  userName?: string;
  userRole?: string;
}

export interface Session {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  user: User;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignUpCredentials {
  name: string;
  email: string;
  password: string;
}

export interface OAuthProvider {
  id: "google" | "github" | "microsoft" | "slack";
  label: string;
  icon: React.ReactNode;
}

// Connector Types (extended for UI from contracts and connectors packages)
export interface ConnectorUI extends ConnectorCatalogEntry {
  // UI-specific fields
  description?: string;
  logoUrl?: string;
  availability: ConnectorAvailability;
  installationStatus: "not_installed" | "installing" | "installed" | "error";
  lastSync?: string;
  syncStatus: "idle" | "syncing" | "success" | "error";
  configSchema?: ConnectorConfigSchema;
}

export interface ConnectorConfigSchema {
  fields: ConfigField[];
  requiredFields: string[];
}

export interface ConfigField {
  key: string;
  label: string;
  type: "text" | "password" | "select" | "multiselect" | "url" | "textarea" | "boolean";
  placeholder?: string;
  options?: { value: string; label: string }[];
  required: boolean;
  helpText?: string;
  validation?: {
    pattern?: string;
    minLength?: number;
    maxLength?: number;
  };
}

export interface ConnectorInstallation {
  connectorId: string;
  status: "pending" | "authorizing" | "configuring" | "complete" | "failed";
  config?: Record<string, unknown>;
  error?: string;
  startedAt: string;
  completedAt?: string;
}

export interface ConnectorsState {
  available: ConnectorUI[];
  installed: ConnectorUI[];
  installations: Record<string, ConnectorInstallation>;
  loading: boolean;
  error: string | null;
  selectedCategory: string | "all";
  searchQuery: string;
}

// Onboarding Types (shared with auth-onboarding-mfe)
export interface OnboardingStep {
  id: string;
  label: string;
  description: string;
  component: React.ComponentType<OnboardingStepProps>;
  validation?: (data: OnboardingData) => boolean;
}

export interface OnboardingStepProps {
  data: OnboardingData;
  onUpdate: (data: Partial<OnboardingData>) => void;
  onNext: () => void;
  onBack: () => void;
  isFirst: boolean;
  isLast: boolean;
  disabled: boolean;
}

export interface OnboardingData {
  // Step 1: Welcome / Use Case
  useCase?: "personal" | "work" | "business";

  // Step 2: Role / Department
  domain?: string;
  department?: string;
  userRole?: string;

  // Step 3: Connectors
  connectors: Record<string, string>;

  // Step 4: Profile
  userName: string;

  // Step 5: Preferences
  workspacePreference: "WORK" | "PERSONAL" | "BOTH";
  notifications: boolean;

  // Step 6: Complete
  onboardingComplete: boolean;
}

// Host/Environment types for platform integration
export interface HostEnvironment {
  id: string;
  label: string;
  description: string;
  icon: React.ReactNode;
  capabilities: string[];
}

export const HOST_ENVIRONMENTS: HostEnvironment[] = [
  {
    id: "spineworkspace-web",
    label: "SpineWorkspace Web",
    description: "Full browser workbench experience",
    icon: null as any,
    capabilities: ["workbench", "context", "agents", "marketplace"],
  },
  {
    id: "spineworkspace-platform",
    label: "SpineWorkspace Platform",
    description: "Platform Control Board (privileged)",
    icon: null as any,
    capabilities: ["governance", "spine-admin", "agent-mgmt", "observability"],
  },
  {
    id: "chatgpt",
    label: "ChatGPT",
    description: "OpenAI ChatGPT integration",
    icon: null as any,
    capabilities: ["chat", "tools", "memory"],
  },
  {
    id: "claude",
    label: "Claude",
    description: "Anthropic Claude integration",
    icon: null as any,
    capabilities: ["chat", "tools", "artifacts"],
  },
  {
    id: "mcp-client",
    label: "MCP Client",
    description: "Generic MCP client connection",
    icon: null as any,
    capabilities: ["mcp-tools", "resources", "prompts"],
  },
  {
    id: "agent-runtime",
    label: "Agent Runtime",
    description: "Self-hosted agent runtime",
    icon: null as any,
    capabilities: ["agents", "orchestration", "tools"],
  },
  {
    id: "external-app",
    label: "External Application",
    description: "Custom external application",
    icon: null as any,
    capabilities: ["api", "webhooks", "custom"],
  },
];

// Auth Provider interface for microfrontend composition
export interface AuthProviderInterface {
  // Core auth
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  signInWithOAuth: (provider: "google" | "github") => Promise<void>;
  resetPassword: (email: string) => Promise<boolean>;
  refreshSession: () => Promise<Session | null>;

  // State
  user: User | null;
  session: Session | null;
  loading: boolean;
  error: string | null;
  clearError: () => void;

  // Onboarding
  completeOnboarding: (data: OnboardingData) => Promise<void>;
  getOnboardingStatus: () => Promise<{ complete: boolean; data?: OnboardingData }>;
}

// Connector Provider interface
export interface ConnectorProviderInterface {
  // Discovery
  fetchAvailableConnectors: () => Promise<ConnectorUI[]>;
  fetchInstalledConnectors: () => Promise<ConnectorUI[]>;
  searchConnectors: (query: string, category?: string) => Promise<ConnectorUI[]>;

  // Installation
  installConnector: (
    connectorId: string,
    config: Record<string, unknown>
  ) => Promise<ConnectorInstallation>;
  uninstallConnector: (connectorId: string) => Promise<void>;
  reconfigureConnector: (connectorId: string, config: Record<string, unknown>) => Promise<void>;

  // State
  installations: Record<string, ConnectorInstallation>;
  loading: boolean;
  error: string | null;
}

// Composed provider for the full Auth + Connectors surface
export interface AuthConnectorsProviderInterface
  extends AuthProviderInterface, ConnectorProviderInterface {
  // Connector state (added for direct access)
  availableConnectors: ConnectorUI[];
  installedConnectors: ConnectorUI[];
  selectedCategory: string | "all";
  searchQuery: string;

  // Host/Environment selection
  setHostEnvironment: (host: HostEnvironment) => void;
  hostEnvironment: HostEnvironment | null;
  availableHosts: HostEnvironment[];
}
