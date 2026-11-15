/**
 * Descope MCP OAuth — authorization and token refresh.
 *
 * The Descope MCP at mcp.descope.com uses OAuth2 with PKCE.
 * Tokens are persisted in Infisical for cross-session reuse.
 *
 * Flow:
 *   1. Generate authorization URL with PKCE challenge
 *   2. User authorizes in browser
 *   3. Callback receives authorization code
 *   4. Exchange code for tokens
 *   5. Persist tokens to Infisical
 *   6. All subsequent requests use persisted tokens
 */

const DESCOPE_MCP_DISCOVERY = "https://mcp.descope.com/.well-known/oauth-authorization-server";

interface OAuthConfig {
  issuer: string;
  authorizationEndpoint: string;
  tokenEndpoint: string;
  registrationEndpoint: string;
  scopes: string[];
  clientId: string;
}

/**
 * Discover Descope MCP OAuth configuration.
 */
export async function discoverDescopeOAuth(): Promise<OAuthConfig | null> {
  try {
    const res = await fetch(DESCOPE_MCP_DISCOVERY);
    if (!res.ok) return null;
    const data = (await res.json()) as Record<string, unknown>;
    return {
      issuer: String(data.issuer ?? ""),
      authorizationEndpoint: String(data.authorization_endpoint ?? ""),
      tokenEndpoint: String(data.token_endpoint ?? ""),
      registrationEndpoint: String(data.registration_endpoint ?? ""),
      scopes: (data.scopes_supported as string[]) ?? [],
      clientId: process.env.DESCOPE_MCP_CLIENT_ID ?? "",
    };
  } catch {
    return null;
  }
}

/**
 * Generate PKCE code verifier and challenge.
 */
export async function generatePKCE(): Promise<{ verifier: string; challenge: string }> {
  const verifier = generateRandomString(128);
  const challenge = await base64url(await sha256(verifier));
  return { verifier, challenge };
}

/**
 * Build the authorization URL.
 */
export function buildAuthorizationUrl(
  config: OAuthConfig,
  challenge: string,
  redirectUri: string,
  state: string
): string {
  const params = new URLSearchParams({
    response_type: "code",
    client_id: config.clientId,
    redirect_uri: redirectUri,
    scope: config.scopes.join(" "),
    code_challenge: challenge,
    code_challenge_method: "S256",
    state,
  });
  return `${config.authorizationEndpoint}?${params.toString()}`;
}

/**
 * Exchange authorization code for tokens.
 */
export async function exchangeCodeForTokens(
  config: OAuthConfig,
  code: string,
  redirectUri: string,
  verifier: string
): Promise<{
  accessToken: string;
  refreshToken?: string;
  expiresIn: number;
  scopes: string[];
} | null> {
  try {
    const res = await fetch(config.tokenEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code,
        redirect_uri: redirectUri,
        client_id: config.clientId,
        code_verifier: verifier,
      }).toString(),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as Record<string, unknown>;
    return {
      accessToken: String(data.access_token ?? ""),
      refreshToken: data.refresh_token ? String(data.refresh_token) : undefined,
      expiresIn: Number(data.expires_in ?? 3600),
      scopes: String(data.scope ?? "").split(" "),
    };
  } catch {
    return null;
  }
}

/**
 * Refresh an expired token.
 */
export async function refreshTokens(
  config: OAuthConfig,
  refreshToken: string
): Promise<{
  accessToken: string;
  refreshToken?: string;
  expiresIn: number;
} | null> {
  try {
    const res = await fetch(config.tokenEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "refresh_token",
        refresh_token: refreshToken,
        client_id: config.clientId,
      }).toString(),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as Record<string, unknown>;
    return {
      accessToken: String(data.access_token ?? ""),
      refreshToken: data.refresh_token ? String(data.refresh_token) : undefined,
      expiresIn: Number(data.expires_in ?? 3600),
    };
  } catch {
    return null;
  }
}

// ─── Helpers ────────────────────────────────────────────────────────────────

function generateRandomString(length: number): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~";
  let result = "";
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

async function sha256(plain: string): Promise<ArrayBuffer> {
  const encoder = new TextEncoder();
  return crypto.subtle.digest("SHA-256", encoder.encode(plain));
}

function base64url(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
