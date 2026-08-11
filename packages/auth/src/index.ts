/**
 * @integratewise/auth — canonical identity contracts
 *
 * These types define the authoritative identity boundary between the browser,
 * the platform shell, and the Gateway. No surface may define these locally.
 *
 * Authority: IMPLEMENTATION_CONTRACT_v1.1.md §3, v2-identity-ingress.md §3.2
 *
 * Identity contract:
 *   Clerk is the browser identity authority.
 *   Gateway validates the Clerk session and resolves tenant membership.
 *   The iw_session cookie carries the platform-signed session derived from
 *   the Gateway-verified Clerk JWT — the browser never supplies authoritative
 *   userId, tenantId, profile, or role values.
 */

// ---------------------------------------------------------------------------
// Gateway JWT
// Issued by the tenants service after OAuth callback / Clerk verification.
// Signed RS256. Private key in Cloudflare Secrets, public key in KV.
// ---------------------------------------------------------------------------

export type GatewayRole = "owner" | "admin" | "member" | "viewer" | "api";
export type GatewayScope = "read" | "write" | "admin" | "webhook" | "mcp";
export type GatewayTier = "free" | "pro" | "enterprise" | "customer_zero";

/**
 * Gateway-issued JWT claims (canonical — do not extend without architecture review).
 */
export interface GatewayJwtPayload {
  /** JWT ID — unique per token, used for revocation tracking. */
  jti: string;
  /** Issuer — always "gateway". */
  iss: "gateway";
  /** Subject — user UUID. */
  sub: string;
  /** Audience — tenant slug or "integratewise" for platform admin. */
  aud: string;
  /** Issued at (epoch seconds). */
  iat: number;
  /** Expiration (epoch seconds) — default 24 h, refresh tokens 30 d. */
  exp: number;
  /** Tenant context — the hard isolation boundary. */
  tenant_id: string;
  /** Organization ID within tenant (for multi-org tenants). */
  org_id: string;
  /** User role — resolved from RBAC at issue time. */
  role: GatewayRole;
  /** Capability scope — what this token can do. */
  scope: GatewayScope[];
  /** Session ID — links to KV session store. */
  sid: string;
  /** Correlation ID — propagated across all service bindings. */
  cid: string;
  /** Plan tier — used for rate-limit bucket selection. */
  tier: GatewayTier;
}

/**
 * JWT verification result. Never returns partial success.
 * Fail-loud: any validation failure → 403 with an explicit reason.
 */
export interface JwtVerificationResult {
  valid: boolean;
  payload?: GatewayJwtPayload;
  error?:
    | "missing"
    | "malformed"
    | "expired"
    | "invalid_signature"
    | "invalid_issuer"
    | "invalid_audience"
    | "revoked"
    | "tenant_suspended";
}

// ---------------------------------------------------------------------------
// Credential exchange shape
// Used by POST /api/v1/auth/session in the platform shell.
// The browser submits a provider-issued credential; the platform validates it
// server-side and derives authoritative identity — the client never chooses.
// ---------------------------------------------------------------------------

export interface SessionCredentialRequest {
  /**
   * A Clerk session token (from `useAuth().getToken()`) or a one-time
   * authorization code issued by the Gateway OAuth authorization server.
   * The platform validates this server-side before creating iw_session.
   */
  credential: string;
  /**
   * Optional same-origin path to redirect to after session creation.
   * Validated server-side; any external URL is replaced with '/'.
   */
  returnTo?: string;
}

export interface SessionCredentialResponse {
  authenticated: true;
  userId: string;
  tenantId: string;
  profile: string;
  expiresAt: string;
  returnTo: string;
}

// ---------------------------------------------------------------------------
// API key metadata (stored in D1, hashed — never plaintext)
// ---------------------------------------------------------------------------

export interface ApiKeyRecord {
  id: string;
  tenant_id: string;
  org_id: string;
  name: string;
  key_hash: string;
  scope: GatewayScope[];
  created_at: string;
  expires_at: string | null;
  last_used_at: string | null;
  revoked_at: string | null;
  created_by: string;
  rate_limit_bucket: "default" | "elevated" | "unlimited";
}
