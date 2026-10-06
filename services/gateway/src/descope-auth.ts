/**
 * Descope auth adapter — Gateway backend validation only.
 *
 * Deny-by-default: authentication does NOT manufacture tenant membership,
 * workspace authority, or role. A valid token without a trusted tenant
 * binding returns empty tenantId — never a fabricated tenant from email.
 *
 * Customer Zero gets tenantId = "iw-customer-zero" but role is only
 * assigned when the Descope principal carries explicit roles.
 */

import { isCustomerZeroEmail } from "@spineworkspace/types";

export type Surface = "spineworkspace-web" | "spineworkspace-api" | "iw-mcp";

export interface VerifiedPrincipal {
  userId: string;
  email?: string;
  name?: string;
  roles: readonly string[];
  tenantId: string;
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
  tenants?: readonly (string | { id?: string })[];
  /** Access-key custom claim binding the credential to one host adapter. */
  hostAdapter?: string;
}

export interface MapDescopePrincipalOptions {
  surface: Surface;
  now?: number;
  /** Deployment's Customer Zero domain — defaults to the canonical
   *  spineworkspace.com; other deployments pass their own (env-driven). */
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
  const domain = email?.split("@")[1]?.toLowerCase();
  const isCustomerZero = isCustomerZeroEmail(email, { domain: options.customerZeroDomain });

  let tenantId = "";
  let organizationId: string | undefined;
  let roles = input.roles?.filter(Boolean) ?? [];

  if (isCustomerZero) {
    tenantId = "iw-customer-zero";
    organizationId = "spineworkspace";
    // Do NOT auto-assign owner — only use roles the principal actually carries.
    // If Descope provides no roles, the principal gets no privileges.
  } else if (input.tenants?.length) {
    // The Descope `tenants` claim is the trusted membership binding — it is
    // server-issued, not email-derived. This covers host access keys (canon 26:
    // `dct`/tenants on the exchanged token, no email present) and federated
    // users alike.
    const matched = input.tenants.find((rawTenant) => {
      if (!rawTenant) return false;
      const tenantIdCandidate = typeof rawTenant === "string" ? rawTenant : rawTenant.id;
      return Boolean(tenantIdCandidate);
    });
    tenantId =
      typeof matched === "string"
        ? matched
        : matched?.id && matched.id.length > 0
          ? matched.id
          : "";
    if (tenantId === "iw-customer-zero") organizationId = "spineworkspace";
    // Host identity class (canon 26): a principal with no email carrying a
    // tenant binding is a Descope access key — a runtime, not a human.
    // "host" is an identity class, not a privilege: it is narrower than
    // member on human surfaces and only gates host-scoped capabilities
    // (e.g. fetch_secret_refs, whose adapter/package/tenant gates still run).
    if (!email && tenantId && !roles.length) roles = ["host"];
    // No email-based tenant fabrication. If no trusted tenant binding exists,
    // tenantId stays empty — the AuthorityResolver will deny.
  }
  // Non-Customer Zero without tenant bindings: tenantId stays "".
  // Authentication != tenant membership.

  return {
    userId: input.userId || `user-${email?.split("@")[0] ?? "unknown"}`,
    email,
    name: input.name,
    roles,
    tenantId,
    organizationId,
    hostAdapter: input.hostAdapter,
    surface: options.surface,
    issuedAt: now,
    expiresAt: now + 86400,
  };
}

export function classifyTenantFromDescope(email?: string, customerZeroDomain?: string): {
  tenantId: string;
  organizationId?: string;
  roles: string[];
} {
  if (!email) return { tenantId: "", roles: [] };
  if (isCustomerZeroEmail(email, { domain: customerZeroDomain })) {
    // Customer Zero: known tenant, but no auto-role from email alone.
    return { tenantId: "iw-customer-zero", organizationId: "spineworkspace", roles: [] };
  }
  // Non-Customer Zero: no email-based tenant fabrication.
  // Tenant must come from a trusted Descope tenant binding, not from email.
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

        const principal: DescopePrincipal = {
          userId: token.sub || "",
          email: (token as any).email || "",
          name: (token as any).name || (token as any).nickname || "",
          roles: Array.isArray((token as any).roles) ? (token as any).roles : [],
          tenants,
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
          // Exchanged access-key JWTs carry `tenants` as an object map
          // ({ "<tenantId>": {...} }) and no `dct` unless a tenant is selected —
          // normalize like the user-session path, else hosts resolve tenantless.
          tenants: claims.dct
            ? [{ id: claims.dct }]
            : Array.isArray(claims.tenants)
              ? claims.tenants
              : claims.tenants && typeof claims.tenants === "object"
                ? Object.keys(claims.tenants)
                : [],
          // Minted at key creation (customClaims) — the immutable adapter
          // identity the credential may act as. Absent claim = no adapter.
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

