/**
 * Descope OAuth Callback Handler
 *
 * Handles OAuth callbacks from Descope Outbound Apps (Salesforce, GitHub, etc.).
 * Exchanges authorization code for connection reference, stored in Descope backend.
 *
 * Canonical principle: No tokens stored in IntegrateWise.
 * Only authorizationRef stored in Spine (e.g., "descope:salesforce:iw").
 * Descope manages all credentials, tokens, and refresh logic.
 */

import { json } from "@cloudflare/workers-types";
import type { ContextEnvelope } from "./types";
import { mapDescopePrincipal, validateJWT } from "./descope-auth";

interface DescopeCallbackRequest {
  provider: string;
  code: string;
  state: string;
  redirectUri?: string;
}

interface DescopeCallbackResponse {
  success: boolean;
  authorizationRef: string;
  provider: string;
  connectedAt: string;
  expiresAt?: string;
}

/**
 * Exchange OAuth code from Descope Outbound App callback.
 * 
 * Flow:
 * 1. Frontend receives ?code=X&state=Y from Descope OAuth
 * 2. Frontend calls POST /api/v1/descope/callback with code, state, provider
 * 3. Gateway validates state (CSRF protection)
 * 4. Gateway calls Descope Management API to exchange code
 * 5. Descope returns authorizationRef and stores credentials backend
 * 6. Gateway returns authorizationRef to frontend
 * 7. Frontend stores authorizationRef in Spine as IntegrationConnection
 */
export async function descopeCallback(
  req: Request,
  context: ContextEnvelope,
): Promise<Response> {
  try {
    // Validate JWT (must be authenticated)
    const authHeader = req.headers.get("Authorization") || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
    if (!token) {
      return json({ error: "Unauthorized" }, 401);
    }

    const principal = await validateJWT(token, context);
    if (!principal) {
      return json({ error: "Invalid token" }, 401);
    }

    const body = (await req.json()) as DescopeCallbackRequest;
    const { provider, code, state } = body;

    if (!provider || !code || !state) {
      return json({ error: "Missing provider, code, or state" }, 400);
    }

    // Validate CSRF state
    const storedState = await context.kv.get(`oauth_state_${state}`);
    if (!storedState) {
      return json({ error: "Invalid state — possible CSRF attack" }, 400);
    }

    // Clean up state token
    await context.kv.delete(`oauth_state_${state}`);

    // Exchange code with Descope Management API
    // The Descope Management API handles the OAuth code exchange and
    // stores credentials in Descope backend. We only get back the authorizationRef.
    const descopeProjectId = context.env.DESCOPE_PROJECT_ID;
    const descopeManagementKey = context.env.DESCOPE_MANAGEMENT_KEY;

    if (!descopeProjectId || !descopeManagementKey) {
      return json(
        { error: "Descope configuration missing" },
        500,
      );
    }

    // Call Descope Management API to authorize outbound connection
    // Maps provider to Descope outbound app ID
    const outboundAppMap: Record<string, string> = {
      salesforce: "salesforce_outbound_app",
      github: "github_outbound_app",
      google: "google_outbound_app",
      hubspot: "hubspot_outbound_app",
      slack: "slack_outbound_app",
      stripe: "stripe_outbound_app",
      linear: "linear_outbound_app",
      airtable: "airtable_outbound_app",
      notion: "notion_outbound_app",
      zapier: "zapier_outbound_app",
    };

    const outboundAppId = outboundAppMap[provider];
    if (!outboundAppId) {
      return json({ error: `Unknown provider: ${provider}` }, 400);
    }

    // Exchange OAuth code via Descope Management API
    const exchangeResponse = await fetch(
      "https://api.descope.com/v1/auth/outbound/authorize",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${descopeManagementKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          projectId: descopeProjectId,
          outboundAppId,
          authorizationCode: code,
          state,
          // Redirect URI must match what was registered in Descope
          redirectUri: `${context.env.GATEWAY_URL}/api/v1/descope/callback`,
        }),
      },
    );

    if (!exchangeResponse.ok) {
      const errorData = await exchangeResponse.json().catch(() => ({}));
      console.error("[descope-callback] Exchange failed:", errorData);
      return json(
        { error: "Failed to exchange code with Descope" },
        500,
      );
    }

    const exchangeData = await exchangeResponse.json();

    // Descope returns:
    // - authorizationRef: unique reference (e.g., "descope:salesforce:iw")
    // - connectionId: Descope-side identifier
    // - provider: normalized provider name
    // - createdAt: timestamp
    // - expiresAt: token expiry (if applicable)

    const authorizationRef = exchangeData.authorizationRef || 
      `descope:${provider}:${principal.user_id.substring(0, 8)}`;

    const response: DescopeCallbackResponse = {
      success: true,
      authorizationRef,
      provider,
      connectedAt: new Date().toISOString(),
      expiresAt: exchangeData.expiresAt,
    };

    return json(response);
  } catch (error) {
    console.error("[descope-callback] Error:", error);
    return json({ error: "Internal server error" }, 500);
  }
}

/**
 * Health check endpoint to verify Descope outbound app connectivity.
 */
export async function descopeCallbackHealth(
  context: ContextEnvelope,
): Promise<Response> {
  try {
    const descopeProjectId = context.env.DESCOPE_PROJECT_ID;
    const descopeManagementKey = context.env.DESCOPE_MANAGEMENT_KEY;

    if (!descopeProjectId || !descopeManagementKey) {
      return json({ error: "Descope not configured" }, 500);
    }

    // Simple health check: verify management key is valid
    const healthResponse = await fetch(
      "https://api.descope.com/v1/mgmt/tenant",
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${descopeManagementKey}`,
        },
      },
    );

    if (!healthResponse.ok) {
      return json(
        { error: "Descope management API unreachable" },
        500,
      );
    }

    return json({
      status: "ok",
      descope: "connected",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("[descope-callback-health] Error:", error);
    return json({ error: "Health check failed" }, 500);
  }
}
