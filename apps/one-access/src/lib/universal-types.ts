/**
 * One Access — Client-Facing Identity Layer
 *
 * Simplified identity layer for the one-access client surface.
 * Full universal layer is under the Gateway and one-access-console.
 */

export interface HostDefinition {
  id: string;
  tenantId?: string;
  type: "spineworkspace-web" | "spineworkspace-platform";
  name: string;
  clientId: string;
  allowedScopes: string[];
  redirectUris?: string[];
  status: "active" | "disabled";
}

export interface TenantConnection {
  id: string;
  tenantId: string;
  providerId: string;
  credentialRef: string;
  grantedScopes: string[];
  status: "connected" | "expired" | "revoked";
  authorizedHosts: string[];
}

/**
 * One Access Universal Routes (client-facing only)
 */

export const UNIVERSAL_ROUTES = {
  auth: {
    login: "/sign-in",
    signup: "/sign-up",
    session: "/api/v1/auth/session",
  },
  marketplace: {
    connectors: "/marketplace",
  },
} as const;

export default UNIVERSAL_ROUTES;
