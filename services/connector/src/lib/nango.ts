/**
 * Nango API Client
 *
 * Thin CF-Workers-compatible wrapper around the Nango REST API.
 * No npm SDK — avoids Node.js incompatibilities in the CF runtime.
 *
 * Nango handles:
 *  - OAuth initiation + callback for 200+ providers
 *  - Token storage (encrypted at rest)
 *  - Automatic token refresh before expiry
 *  - Webhook notifications on connection events
 *
 * We call Nango to:
 *  1. Get a session token (before showing Connect UI to user)
 *  2. Get a valid access token (before calling any provider API)
 *  3. Delete a connection (when user disconnects)
 */

const NANGO_BASE_URL = "https://api.nango.dev";

export interface NangoEnv {
  NANGO_SECRET_KEY: string;
}

// ─── Connect Session ─────────────────────────────────────────────────────────

interface ConnectSessionParams {
  /** Nango integration ID — e.g. "slack", "jira", "notion" */
  integrationId: string;
  /** Our tenant ID — used as Nango's connectionId */
  connectionId: string;
  /** Optional: prefill metadata stored on the Nango connection */
  metadata?: Record<string, string>;
}

interface ConnectSessionResponse {
  token: string;
  expires_at: string;
}

/**
 * Create a short-lived Nango Connect session token.
 * Call this from the backend — return the token to the frontend.
 * Frontend uses it to open Nango Connect UI.
 */
export async function createConnectSession(
  env: NangoEnv,
  params: ConnectSessionParams
): Promise<ConnectSessionResponse> {
  const res = await fetch(`${NANGO_BASE_URL}/connect/sessions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.NANGO_SECRET_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      end_user: {
        id: params.connectionId,
      },
      allowed_integrations: [params.integrationId],
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "unknown");
    throw new Error(`[Nango] createConnectSession failed ${res.status}: ${body}`);
  }

  const data = (await res.json()) as { data: ConnectSessionResponse };
  return data.data;
}

// ─── Get Connection Token ─────────────────────────────────────────────────────

interface NangoConnection {
  id: string;
  provider_config_key: string;
  connection_id: string;
  credentials: {
    type: string;
    access_token: string;
    refresh_token?: string;
    expires_at?: string;
  };
  metadata?: Record<string, unknown>;
}

/**
 * Get a valid (auto-refreshed) access token for a connection.
 * Nango refreshes the token if it's expired before returning.
 * This replaces getValidAccessToken() entirely.
 *
 * @param integrationId - Nango integration key (e.g. "slack")
 * @param connectionId  - Our tenant ID (used as Nango's connectionId)
 */
export async function getConnectionToken(
  env: NangoEnv,
  integrationId: string,
  connectionId: string
): Promise<string> {
  const res = await fetch(
    `${NANGO_BASE_URL}/connection/${connectionId}?provider_config_key=${integrationId}`,
    {
      headers: {
        Authorization: `Bearer ${env.NANGO_SECRET_KEY}`,
      },
    }
  );

  if (!res.ok) {
    const body = await res.text().catch(() => "unknown");
    throw new Error(
      `[Nango] getConnection failed ${res.status} for ${integrationId}/${connectionId}: ${body}`
    );
  }

  const data = (await res.json()) as NangoConnection;

  if (!data.credentials?.access_token) {
    throw new Error(
      `[Nango] No access_token in connection ${integrationId}/${connectionId}`
    );
  }

  return data.credentials.access_token;
}

// ─── Delete Connection ────────────────────────────────────────────────────────

/**
 * Delete a Nango connection — call when user disconnects a tool.
 */
export async function deleteNangoConnection(
  env: NangoEnv,
  integrationId: string,
  connectionId: string
): Promise<void> {
  const res = await fetch(
    `${NANGO_BASE_URL}/connection/${connectionId}?provider_config_key=${integrationId}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${env.NANGO_SECRET_KEY}`,
      },
    }
  );

  if (!res.ok && res.status !== 404) {
    const body = await res.text().catch(() => "unknown");
    console.error(
      `[Nango] deleteConnection failed ${res.status} for ${integrationId}/${connectionId}: ${body}`
    );
  }
}

// ─── Webhook Signature Verification ──────────────────────────────────────────

/**
 * Verify the HMAC-SHA256 signature Nango sends on every webhook.
 * Nango sends the signature in the `X-Nango-Signature` header.
 */
export async function verifyNangoWebhook(
  secret: string,
  rawBody: string,
  signature: string
): Promise<boolean> {
  try {
    const encoder = new TextEncoder();
    const keyData = encoder.encode(secret);
    const msgData = encoder.encode(rawBody);

    const cryptoKey = await crypto.subtle.importKey(
      "raw",
      keyData,
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );

    const signatureBuffer = await crypto.subtle.sign("HMAC", cryptoKey, msgData);
    const computed = Array.from(new Uint8Array(signatureBuffer))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");

    return computed === signature.replace("sha256=", "");
  } catch {
    return false;
  }
}

// ─── Nango Integration ID Map ─────────────────────────────────────────────────
// Maps our internal provider names → Nango integration IDs
// Add more as you enable them in the Nango dashboard

export const NANGO_INTEGRATION_MAP: Record<string, string> = {
  // CRM
  hubspot: "hubspot",
  salesforce: "salesforce",
  pipedrive: "pipedrive",
  "zoho-crm": "zoho-crm",

  // Project Management
  jira: "jira",
  asana: "asana",
  linear: "linear",
  monday: "monday",
  clickup: "clickup",
  notion: "notion",

  // Communication
  slack: "slack",
  discord: "discord",
  teams: "microsoft-teams",

  // Productivity
  gmail: "google-mail",
  outlook: "outlook",
  "google-calendar": "google-calendar",
  "google-drive": "google-drive",
  "one-drive": "one-drive",
  dropbox: "dropbox",

  // Engineering
  github: "github",
  gitlab: "gitlab",
  bitbucket: "bitbucket",

  // Support
  zendesk: "zendesk",
  intercom: "intercom",
  freshdesk: "freshdesk",
  helpscout: "help-scout",

  // Finance / Billing
  stripe: "stripe",
  quickbooks: "quickbooks",
  xero: "xero",

  // Marketing
  mailchimp: "mailchimp",
  klaviyo: "klaviyo",

  // Analytics
  "google-analytics": "google-analytics",

  // Design
  figma: "figma",

  // Storage / Docs
  airtable: "airtable",
};

/**
 * Resolve our internal provider name to a Nango integration ID.
 * Falls back to the provider name itself (works for most).
 */
export function toNangoIntegrationId(provider: string): string {
  return NANGO_INTEGRATION_MAP[provider] ?? provider;
}
