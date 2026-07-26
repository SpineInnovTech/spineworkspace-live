/**
 * Capability Contract — Capability Matrix
 * 
 * Version: 1.0.0
 */

export interface CapabilityContract {
  /** Capability identifier */
  capabilityId: string;
  
  /** Capability schema version */
  capabilityVersion: string;
  
  /** Human-readable name */
  name: string;
  
  /** Description */
  description?: string;
  
  /** Capability category */
  category: CapabilityCategory;
  
  /** Required authority level */
  requiredAuthority: "user" | "manager" | "admin" | "human_approval";
  
  /** Whether governance approval is required */
  governanceRequired: boolean;
  
  /** Input schema (JSON Schema) */
  inputSchema?: Record<string, unknown>;
  
  /** Output schema (JSON Schema) */
  outputSchema?: Record<string, unknown>;
  
  /** Idempotency support */
  idempotent: boolean;
  
  /** Execution mode */
  executionMode: "synchronous" | "asynchronous" | "streaming";
  
  /** Expected duration hint */
  estimatedDurationMs?: number;
  
  /** Supported capabilities this composes */
  composedCapabilities?: string[];
}

export type CapabilityCategory =
  | "integration"
  | "activation"
  | "discovery"
  | "sync"
  | "governance"
  | "automation"
  | "pipeline"
  | "mcp"
  | "ai"
  | "knowledge"
  | "memory"
  | "continuity"
  | "projection"
  | "security"
  | "admin";

export interface CapabilityBinding {
  capabilityId: string;
  capabilityVersion: string;
  implementationId: string;
  provider: string;
  config?: Record<string, unknown>;
  enabled: boolean;
}

export interface CapabilityRequirement {
  capabilityId: string;
  requiredVersion?: string;
  minVersion?: string;
  maxVersion?: string;
}

export interface CapabilityRoleMatrix {
  roleId: string;
  capabilityId: string;
  allowed: boolean;
  conditions?: Record<string, unknown>;
}

export interface CapabilityConnectorMatrix {
  connectorId: string;
  capabilityId: string;
  supported: boolean;
  config?: Record<string, unknown>;
}

export interface CapabilityPolicyMatrix {
  policyId: string;
  capabilityId: string;
  effect: "allow" | "deny" | "require_approval";
  conditions?: Record<string, unknown>;
}