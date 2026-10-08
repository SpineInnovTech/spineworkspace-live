import {
  membershipTenantIdsFromClaims,
  resolveActiveTenantFromMembership,
} from "@spineworkspace/types";

/**
 * Descope auth adapter — Gateway backend validation only.
 *
 * Deny-by-default: authentication does NOT manufacture tenant membership,
 * workspace authority, or role. A valid token without a trusted tenant
 * binding returns empty tenantId — never a fabricated tenant from email.
 *
 * Customer Zero is granted only when the Descope `tenants` claim includes it.
 */

export type Surface = "spineworkspace-web" | "spineworkspace-api" | "iw-mcp";

export interface VerifiedPrincipal {
  userId: string;
  email?: string;
  name?: string;
  roles: readonly string[];
  tenantId: string;
  membershipTenantIds: readonly string[];
  needsTenantSelection: boolean;
  organizationId?: string;
  surface: Surface;
  /** Immutable adapter identity minted into the access key (customClaims).
   *  Present only for host-class principals; never request-derived. */
  hostAdapter?: string;
  isAgent?: boolean;
  agentId?: string;
  delegationRef?: string;
  issuedAt?: number;
  expiresAt?: number;
}

export interface DescopePrincipal {
  userId: string;
  email?: string;
  name?: string;
  roles?: string[];
  tenants?: unknown;
  /** Selected tenant (Descope `dct` / tenant_id). Must be in `tenants`. */
  selectedTenantId?: string;
  /** Access-key custom claim binding the credential to one host adapter. */
  hostAdapter?: string;
}

export interface MapDescopePrincipalOptions {
  surface: Surface;
  now?: number;
  /** Kept for call-site compatibility. Email domain is not a tenant grant. */
  customerZeroDomain?: string;
}

export interface ValidateDescopeOptions {
  surface: Surface;
}

export function mapDescopePrincipal(
  input: DescopePrincipal,
  options: MapDescopePrincipalOptions = { surface: "spineworkspace-web" }
): VerifiedPrincipal {
  const now = Math.floor((options.now ?? Date.now()) / 1000);
  const email = input.email?.toLowerCase();
  let roles = input.roles?.filter(Boolean) ?? [];
  const membershipTenantIds = membershipTenantIdsFromClaims({ tenants: input.tenants });
  const active = resolveActiveTenantFromMembership({
    membershipTenantIds,
    selectedTenantId: input.selectedTenantId,
  });
  const tenantId = active.tenantId ?? "";
  const organizationId = tenantId === "iw-customer-zero" ? "spineworkspace" : undefined;

  // Host identity class (canon 26): a principal with no email carrying a
  // tenant binding is a Descope access key — a runtime, not a human.
  if (!email && tenantId && !roles.length) roles = ["host"];

  return {
    userId: input.userId || `user-${email?.split("@")[0] ?? "unknown"}`,
    email,
    name: input.name,
    roles,
    tenantId,
    membershipTenantIds,
    needsTenantSelection: active.needsTenantSelection,
    organizationId,
    hostAdapter: input.hostAdapter,
    surface: options.surface,
    issuedAt: now,
    expiresAt: now + 86400,
  };
}

export function classifyTenantFromDescope(_email?: string, _customerZeroDomain?: string): {
  tenantId: string;
  organizationId?: string;
  roles: string[];
} {
  // Email domain is not a tenant. Membership is the Descope tenants claim.
  return { tenantId: "", roles: [] };
}

export interface DescopeSessionEnv {
  DESCOPE_PROJECT_ID?: string;
  DESCOPE_MANAGEMENT_KEY?: string | { get(): Promise<string> };
  CUSTOMER_ZERO_DOMAIN?: string;
}

/**
 * Resolve a Descope-validated principal from a bearer session token.
 * Returns null if Descope is not configured or validation fails.
 *
 * Shared by the gateway auth boundary and `/api/v1/auth/me` so Descope
 * sessions are accepted wherever the deployment has Descope configured.
 */
export async function resolveDescopePrincipal(
  bearerToken: string,
  env: DescopeSessionEnv
): Promise<VerifiedPrincipal | null> {
  const projectId = env.DESCOPE_PROJECT_ID;
  if (!projectId) return null;
  const managementKey =
    typeof env.DESCOPE_MANAGEMENT_KEY === "object" && env.DESCOPE_MANAGEMENT_KEY?.get
      ? await env.DESCOPE_MANAGEMENT_KEY.get()
      : typeof env.DESCOPE_MANAGEMENT_KEY === "string"
        ? env.DESCOPE_MANAGEMENT_KEY
        : undefined;
  if (!managementKey) return null;

  try {
    // Dynamic import to avoid hard dependency in environments where node-sdk is unavailable.
    const { default: createDescopeClient } = await import("@descope/node-sdk");
    const client = createDescopeClient({ projectId, managementKey });

    try {
      const result = await client.validateSession(bearerToken);
      if (result && result.token) {
        const token = result.token;

        // Descope session JWTs carry `tenants` as an object map:
        // { "<tenantId>": { roles: [...], permissions: [...] } }. Normalize to
        // the tenant-id list the mapper contract expects.
        const rawTenants = (token as unknown as Record<string, unknown>).tenants;
        const tenants = Array.isArray(rawTenants)
          ? rawTenants
          : rawTenants && typeof rawTenants === "object"
            ? Object.keys(rawTenants)
            : [];

        const tokenRecord = token as unknown as Record<string, unknown>;
        const principal: DescopePrincipal = {
          userId: token.sub || "",
          email: (token as any).email || "",
          name: (token as any).name || (token as any).nickname || "",
          roles: Array.isArray((token as any).roles) ? (token as any).roles : [],
          tenants,
          selectedTenantId:
            (typeof tokenRecord.dct === "string" && tokenRecord.dct) ||
            (typeof tokenRecord.tenant_id === "string" && tokenRecord.tenant_id) ||
            undefined,
        };
        return mapDescopePrincipal(principal, {
          surface: "spineworkspace-web",
          customerZeroDomain: env.CUSTOMER_ZERO_DOMAIN,
        });
      }
    } catch {
      // Not a user session — fall through to the host access-key path.
    }

    // Host Identity Federation (canon 26): an opaque non-JWT token may be a
    // Descope access key (iw-host-<host>). Exchange it for a session JWT;
    // the key id becomes the machine principal, dct carries the tenant, and
    // the principal is tagged "host" so RBAC grants report-only writes.
    if (!bearerToken.includes(".")) {
      // node-sdk returns { jwt, token } — token is the already-decoded claims.
      const exchanged = await (client as any).exchangeAccessKey?.(bearerToken);
      const claims = exchanged?.token;
      if (claims) {
        const principal: DescopePrincipal = {
          userId: claims.sub || "",
          name: claims.name || "host",
          roles: ["host"],
          tenants: Array.isArray(claims.tenants)
            ? claims.tenants
            : claims.tenants && typeof claims.tenants === "object"
              ? Object.keys(claims.tenants)
              : claims.dct
                ? [{ id: claims.dct }]
                : [],
          selectedTenantId: typeof claims.dct === "string" ? claims.dct : undefined,
          hostAdapter: claims.host_adapter || undefined,
        };
        return mapDescopePrincipal(principal, {
          surface: "spineworkspace-web",
          customerZeroDomain: env.CUSTOMER_ZERO_DOMAIN,
        });
      }
    }
    return null;
  } catch (err) {
    console.error("[Gateway] Descope session validation failed:", err);
    return null;
  }
}
