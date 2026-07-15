export type InboundSurface = "integratewise-web" | "integratewise-api" | "iw-mcp";

export interface VerifiedPrincipal {
  userId: string;
  email?: string;
  name?: string;
  roles: readonly string[];
  tenantId: string;
  organizationId?: string;
  surface: InboundSurface;
  isAgent?: boolean;
  agentId?: string;
  delegationRef?: string;
  issuedAt?: number;
  expiresAt?: number;
}

export type ConnectionBindingStatus =
  | "discovered"
  | "connected"
  | "wired"
  | "activated"
  | "degraded"
  | "revoked";

export interface TenantConnectionBinding {
  connectionId: string;
  tenantId: string;
  provider: string;
  authorizationRef: string;
  contributionProfile: string;
  departments: readonly string[];
  roles: readonly string[];
  capabilityPolicyRef?: string;
  status: ConnectionBindingStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface TenantIdentityPolicy {
  tenantId: string;
  allowedDomains?: string[];
  requireMfa?: boolean;
  stepUpPolicyRef?: string;
  sessionPolicyRef?: string;
  enterpriseFederationRef?: string;
}

export const CUSTOMER_ZERO = {
  tenantId: "iw-customer-zero",
  organizationId: "integratewise",
  surfaces: {
    web: { id: "nirmal", email: "nirmal@integratewise.ai", roles: ["founder", "owner"] },
    api: { id: "integratewise-api-client", roles: ["service"] },
    mcp: { id: "hermes-iw-customer-zero", roles: ["agent", "delegated"] },
  },
} as const;

export type CustomerZeroTenantId = typeof CUSTOMER_ZERO.tenantId;
export type CustomerZeroSurface = keyof typeof CUSTOMER_ZERO.surfaces;
