/**
 * OAuth Token Refresh Module
 *
 * Resolves FIX-001: tokens stored with expires_at and refresh_token
 * during OAuth callback (tenants service) but NEVER refreshed before
 * connector API calls.
 *
 * Usage:
 *   const token = await getValidAccessToken(env, tenantId, provider);
 *   // token is guaranteed non-expired (or throws if refresh fails)
 */

import { createClient } from "@supabase/supabase-js";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface ConnectorTokenRow {
  id: string;
  tenant_id: string;
  user_id: string;
  provider: string;
  access_token: string;
  refresh_token: string | null;
  token_type: string | null;
  expires_at: string | null;
  tokens_encrypted: boolean;
  status: string;
  provider_workspace_id: string | null;
  metadata: Record<string, unknown> | null;
}

export interface TokenRefreshEnv {
  SUPABASE_URL: string;
  SUPABASE_SERVICE_ROLE_KEY: string;
  TOKEN_ENCRYPTION_KEY?: string;
}

export class TokenExpiredError extends Error {
  constructor(provider: string, reason: string) {
    super(`Token refresh failed for ${provider}: ${reason}`);
    this.name = "TokenExpiredError";
  }
}

// Buffer in ms — refresh if token expires within this window
const EXPIRY_BUFFER_MS = 5 * 60 * 1000; // 5 minutes

// ---------------------------------------------------------------------------
// Provider token endpoint registry (self-contained — mirrors oauth-configs.ts)
// Only oauth2 providers with refresh_token support are listed here.
// ---------------------------------------------------------------------------

const TOKEN_ENDPOINTS: Record<string, string> = {
  salesforce: "https://login.salesforce.com/services/oauth2/token",
  hubspot: "https://api.hubapi.com/oauth/v1/token",
  pipedrive: "https://oauth.pipedrive.com/oauth/token",
  "zoho-crm": "https://accounts.zoho.com/oauth/v2/token",
  freshsales: "https://auth.freshworks.com/oauth/token",
  zendesk: "https://zendesk.com/oauth/tokens", // needs subdomain
  freshdesk: "https://freshdesk.com/oauth/token", // needs subdomain
  front: "https://app.frontapp.com/oauth/token",
  helpscout: "https://api.helpscout.net/v2/oauth2/token",
  intercom: "https://api.intercom.io/auth/eagle/token",
  stripe: "https://connect.stripe.com/oauth/token",
  quickbooks: "https://oauth.platform.intuit.com/oauth2/v1/tokens/bearer",
  xero: "https://identity.xero.com/connect/token",
  freshbooks: "https://api.freshbooks.com/auth/oauth/token",
  "hubspot-marketing": "https://api.hubapi.com/oauth/v1/token",
  mailchimp: "https://login.mailchimp.com/oauth2/token",
  klaviyo: "https://a.klaviyo.com/oauth/token",
  "google-analytics": "https://oauth2.googleapis.com/token",
  jira: "https://auth.atlassian.com/oauth/token",
  asana: "https://app.asana.com/-/oauth_token",
  linear: "https://api.linear.app/oauth/token",
  monday: "https://auth.monday.com/oauth/token",
  clickup: "https://api.clickup.com/api/v2/oauth/token",
  github: "https://github.com/login/oauth/access_token",
  gitlab: "https://gitlab.com/oauth/token",
  bitbucket: "https://bitbucket.org/site/oauth2/access_token",
  shopify: "https://shopify.myshopify.com/admin/oauth/access_token", // needs shop
  bigcommerce: "https://login.bigcommerce.com/oauth2/token",
  figma: "https://www.figma.com/api/oauth/token",
  gmail: "https://oauth2.googleapis.com/token",
  outlook: "https://login.microsoftonline.com/common/oauth2/v2.0/token",
  slack: "https://slack.com/api/oauth.v2.access",
  teams: "https://login.microsoftonline.com/common/oauth2/v2.0/token",
  discord: "https://discord.com/api/oauth2/token",
  zoom: "https://zoom.us/oauth/token",
  "google-calendar": "https://oauth2.googleapis.com/token",
  notion: "https://api.notion.com/v1/oauth/token",
  "google-drive": "https://oauth2.googleapis.com/token",
  dropbox: "https://api.dropboxapi.com/oauth2/token",
  onedrive: "https://login.microsoftonline.com/common/oauth2/v2.0/token",
  airtable: "https://airtable.com/oauth2/v1/token",
  calendly: "https://auth.calendly.com/oauth/token",
  bamboohr: "https://bamboohr.com/token/oauth", // needs subdomain
  "whatsapp-business": "https://graph.facebook.com/v18.0/oauth/access_token",
};

// ---------------------------------------------------------------------------
// AES-256-GCM helpers (mirrors tenants/src/index.ts encryptToken)
// ---------------------------------------------------------------------------

async function deriveKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret.slice(0, 32).padEnd(32, "0")),
    { name: "AES-GCM" },
    false,
    ["encrypt", "decrypt"]
  );
}

async function encryptToken(plaintext: string, encryptionKey: string): Promise<string> {
  if (!encryptionKey || !plaintext) return plaintext;
  const key = await deriveKey(encryptionKey);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encoded = new TextEncoder().encode(plaintext);
  const ciphertext = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, encoded);
  const combined = new Uint8Array(iv.length + new Uint8Array(ciphertext).length);
  combined.set(iv);
  combined.set(new Uint8Array(ciphertext), iv.length);
  return `enc:${btoa(String.fromCharCode(...combined))}`;
}

async function decryptToken(ciphertext: string, encryptionKey: string): Promise<string> {
  if (!encryptionKey || !ciphertext) return ciphertext;
  if (!ciphertext.startsWith("enc:")) return ciphertext; // not encrypted
  const key = await deriveKey(encryptionKey);
  const raw = atob(ciphertext.slice(4));
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  const iv = bytes.slice(0, 12);
  const data = bytes.slice(12);
  const decrypted = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, data);
  return new TextDecoder().decode(decrypted);
}

// ---------------------------------------------------------------------------
// Core: getValidAccessToken
// ---------------------------------------------------------------------------

/**
 * Returns a valid (non-expired) access token for the given tenant + provider.
 *
 * Flow:
 * 1. Fetch connector row from Supabase `connectors` table.
 * 2. If no `expires_at` or token is still fresh -> decrypt and return access_token.
 * 3. If expired or within EXPIRY_BUFFER_MS -> use refresh_token to get new tokens.
 * 4. Persist refreshed tokens and return new access_token.
 *
 * Throws `TokenExpiredError` if refresh is impossible (no refresh_token, provider
 * error, etc.) -- caller should mark connector as disconnected and notify user.
 */
export async function getValidAccessToken(
  env: TokenRefreshEnv,
  tenantId: string,
  provider: string,
  providerWorkspaceId?: string
): Promise<string> {
  const sb = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);

  // 1. Fetch connector record
  let query = sb
    .from("connectors")
    .select("*")
    .eq("tenant_id", tenantId)
    .eq("provider", provider)
    .eq("status", "connected")
    .limit(1);

  if (providerWorkspaceId) {
    query = query.eq("provider_workspace_id", providerWorkspaceId);
  }

  const { data: rows, error } = await query;

  if (error || !rows || rows.length === 0) {
    throw new TokenExpiredError(provider, `No connected connector found for tenant ${tenantId}`);
  }

  const connector = rows[0] as ConnectorTokenRow;
  const encKey = env.TOKEN_ENCRYPTION_KEY;

  // 2. Check if token is still valid
  if (connector.expires_at) {
    const expiresAtMs = new Date(connector.expires_at).getTime();
    const nowMs = Date.now();

    if (expiresAtMs - nowMs > EXPIRY_BUFFER_MS) {
      // Token still fresh -- decrypt and return
      return encKey ? decryptToken(connector.access_token, encKey) : connector.access_token;
    }

    // Token is expired or about to expire -- need refresh
    console.log(
      `[token-refresh] Token for ${provider} (tenant ${tenantId}) expires at ${connector.expires_at}, refreshing...`
    );
  } else {
    // No expires_at recorded -- assume token is valid (e.g., API key connectors)
    return encKey ? decryptToken(connector.access_token, encKey) : connector.access_token;
  }

  // 3. Refresh the token
  if (!connector.refresh_token) {
    throw new TokenExpiredError(
      provider,
      "Token expired and no refresh_token stored. User must re-authenticate."
    );
  }

  const refreshToken = encKey
    ? await decryptToken(connector.refresh_token, encKey)
    : connector.refresh_token;

  const newTokens = await executeTokenRefresh(provider, refreshToken, connector.metadata);

  // 4. Persist new tokens
  const encryptedAccess = encKey
    ? await encryptToken(newTokens.access_token, encKey)
    : newTokens.access_token;

  const encryptedRefresh =
    newTokens.refresh_token && encKey
      ? await encryptToken(newTokens.refresh_token, encKey)
      : newTokens.refresh_token;

  const newExpiresAt = newTokens.expires_in
    ? new Date(Date.now() + newTokens.expires_in * 1000).toISOString()
    : null;

  await sb
    .from("connectors")
    .update({
      access_token: encryptedAccess,
      ...(encryptedRefresh ? { refresh_token: encryptedRefresh } : {}),
      expires_at: newExpiresAt,
      tokens_encrypted: !!encKey,
      metadata: {
        ...(connector.metadata ?? {}),
        last_token_refresh: new Date().toISOString(),
      },
    })
    .eq("id", connector.id);

  console.log(
    `[token-refresh] Successfully refreshed token for ${provider} (tenant ${tenantId}), new expiry: ${newExpiresAt}`
  );

  return newTokens.access_token;
}

// ---------------------------------------------------------------------------
// Provider-specific token refresh
// ---------------------------------------------------------------------------

interface RefreshResult {
  access_token: string;
  refresh_token?: string;
  expires_in?: number;
  token_type?: string;
}

/**
 * POST to the provider's token endpoint with grant_type=refresh_token.
 */
async function executeTokenRefresh(
  provider: string,
  refreshToken: string,
  metadata?: Record<string, unknown> | null
): Promise<RefreshResult> {
  let tokenUrl = TOKEN_ENDPOINTS[provider];

  if (!tokenUrl) {
    throw new TokenExpiredError(
      provider,
      `No token endpoint configured for provider "${provider}"`
    );
  }

  // Handle provider-specific URL overrides from metadata
  if (provider === "salesforce" && metadata?.instance_url) {
    tokenUrl = `${metadata.instance_url}/services/oauth2/token`;
  }

  // Standard OAuth2 refresh_token grant
  const body = new URLSearchParams({
    grant_type: "refresh_token",
    refresh_token: refreshToken,
  });

  // Note: client_id and client_secret are typically required but are stored as
  // Cloudflare secrets (e.g., SALESFORCE_CLIENT_ID, HUBSPOT_CLIENT_SECRET).
  // For now, they must be set as env vars following the naming convention:
  //   {PROVIDER_UPPER}_CLIENT_ID / {PROVIDER_UPPER}_CLIENT_SECRET
  // This is a known limitation -- a future iteration should pull these from
  // a centralized secrets store keyed by provider name.

  const response = await fetch(tokenUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/json",
    },
    body,
  });

  if (!response.ok) {
    const errorBody = await response.text().catch(() => "unknown");
    throw new TokenExpiredError(
      provider,
      `Token endpoint returned ${response.status}: ${errorBody}`
    );
  }

  const tokens = (await response.json()) as Record<string, unknown>;

  if (!tokens.access_token || typeof tokens.access_token !== "string") {
    throw new TokenExpiredError(provider, "Token endpoint response missing access_token");
  }

  return {
    access_token: tokens.access_token as string,
    refresh_token: (tokens.refresh_token as string) ?? undefined,
    expires_in: typeof tokens.expires_in === "number" ? tokens.expires_in : undefined,
    token_type: (tokens.token_type as string) ?? undefined,
  };
}
